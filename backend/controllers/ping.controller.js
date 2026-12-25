import * as webpush from "web-push";
import User from "../models/user.models.js";
import { buildEmailTemplate, createMailOptions, sendEmail } from "../utils/mailer.js";

const configureWebPush = () => {
  const publicKey = process.env.VAPID_PUBLIC_KEY;
  const privateKey = process.env.VAPID_PRIVATE_KEY;
  const subject = process.env.VAPID_SUBJECT || "mailto:admin@pingme.app";

  if (!publicKey || !privateKey) {
    return false;
  }

  webpush.setVapidDetails(subject, publicKey, privateKey);
  return true;
};

export const subscribePush = async (req, res) => {
  try {
    const { subscription } = req.body;
    if (!subscription?.endpoint || !subscription?.keys?.p256dh || !subscription?.keys?.auth) {
      return res.status(400).json({ message: "Valid push subscription is required", success: false });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: "User not found", success: false });
    }

    const exists = user.pushSubscriptions.some(
      (sub) => sub.endpoint === subscription.endpoint
    );

    if (!exists) {
      user.pushSubscriptions.push(subscription);
      await user.save();
    }

    res.status(200).json({ message: "Push notifications enabled", success: true });
  } catch (error) {
    console.error("Error in subscribePush:", error);
    res.status(500).json({ message: "Failed to save push subscription", success: false });
  }
};

export const sendPing = async (req, res) => {
  try {
    const { recipientEmail, recipientName, message } = req.body;
    const sender = req.user;

    if (!recipientEmail || !message?.trim()) {
      return res.status(400).json({
        message: "Recipient email and message are required",
        success: false,
      });
    }

    const cleanMessage = message.trim();
    const recipientUser = await User.findOne({ email: recipientEmail.trim().toLowerCase() });

    let pushSent = false;

    if (recipientUser && recipientUser.pushSubscriptions?.length > 0 && configureWebPush()) {
      const payload = JSON.stringify({
        title: `Ping from ${sender.fullName}`,
        body: cleanMessage,
        url: "/",
      });

      const validSubscriptions = [];
      for (const sub of recipientUser.pushSubscriptions) {
        try {
          await webpush.sendNotification(sub, payload);
          validSubscriptions.push(sub);
          pushSent = true;
        } catch (err) {
          // Drop expired/unsubscribed endpoints (404 / 410)
          if (err.statusCode !== 404 && err.statusCode !== 410) {
            validSubscriptions.push(sub);
          }
        }
      }

      if (validSubscriptions.length !== recipientUser.pushSubscriptions.length) {
        recipientUser.pushSubscriptions = validSubscriptions;
        await recipientUser.save();
      }
    }

    let emailSent = false;
    if (!pushSent) {
      const displayName = recipientName || recipientUser?.fullName || "there";
      const mailOptions = createMailOptions({
        to: recipientEmail.trim(),
        subject: `${sender.fullName} pinged you on Ping Me`,
        text: `${sender.fullName} sent you a ping: "${cleanMessage}"`,
        html: buildEmailTemplate({
          title: `You got a Ping!`,
          greeting: `Hi ${displayName},`,
          message: `<strong>${sender.fullName}</strong> sent you a quick ping:<br/><br/><span style="display:inline-block;padding:12px 16px;background:#0b132b;border-left:3px solid #38bdf8;border-radius:6px;color:#ffffff;">${cleanMessage}</span>`,
          footerNote: "Sent via Ping Me.",
        }),
      });
      emailSent = await sendEmail(mailOptions);
    }

    if (!pushSent && !emailSent) {
      return res.status(500).json({
        message: "Could not deliver ping via push or email",
        success: false,
      });
    }

    res.status(200).json({
      message: pushSent ? "Ping sent to their device!" : "Ping sent via email!",
      delivery: pushSent ? "push" : "email",
      success: true,
    });
  } catch (error) {
    console.error("Error in sendPing:", error);
    res.status(500).json({ message: "Failed to send ping", success: false });
  }
};

export const getGoogleContacts = async (req, res) => {
  try {
    const { accessToken } = req.body;
    if (!accessToken) {
      return res.status(400).json({
        message: "Google access token is required",
        success: false,
      });
    }

    const response = await fetch(
      "https://people.googleapis.com/v1/people/me/connections?personFields=names,emailAddresses,phoneNumbers,photos&pageSize=100",
      {
        headers: {
          Authorization: `Bearer ${accessToken}`,
        },
      }
    );

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Google People API error:", response.status, errorText);
      return res.status(response.status).json({
        message: "Failed to fetch Google Contacts. Ensure People API is enabled.",
        success: false,
      });
    }

    const data = await response.json();
    const connections = data.connections || [];

    const contactMap = new Map();
    for (const person of connections) {
      const email = person.emailAddresses?.[0]?.value?.trim().toLowerCase() || "";
      const phone = person.phoneNumbers?.[0]?.value?.trim() || "";
      if (!email && !phone) continue;

      const key = email || phone;
      if (contactMap.has(key)) continue;

      const name =
        person.names?.[0]?.displayName ||
        (email ? email.split("@")[0] : phone);
      const photo = person.photos?.[0]?.url || "";
      contactMap.set(key, { name, email, phone, photo });
    }

    const emails = Array.from(contactMap.values())
      .map((c) => c.email)
      .filter(Boolean);
    const registeredUsers = emails.length
      ? await User.find({ email: { $in: emails } }, { email: 1 }).lean()
      : [];
    const registeredSet = new Set(registeredUsers.map((u) => u.email.toLowerCase()));

    const contacts = Array.from(contactMap.values())
      .map((c) => ({
        ...c,
        isRegistered: Boolean(c.email && registeredSet.has(c.email)),
      }))
      .sort((a, b) => Number(b.isRegistered) - Number(a.isRegistered) || a.name.localeCompare(b.name));

    res.status(200).json({ contacts, success: true });
  } catch (error) {
    console.error("Error in getGoogleContacts:", error);
    res.status(500).json({ message: "Failed to sync Google Contacts", success: false });
  }
};
