import * as webpush from "web-push";
import User from "../models/user.models.js";
import { buildEmailTemplate, createMailOptions, sendEmail } from "../utils/mailer.js";
import { publishPingNotification } from "../utils/rabbitmq.js";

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

export async function deliverPingNotification({
  recipientEmail,
  recipientName,
  senderFullName,
  senderEmail,
  message,
}) {
  const sender = { fullName: senderFullName, email: senderEmail };

    const cleanMessage = message.trim();
    const cleanIdentifier = recipientEmail.trim();
    const recipientUser = cleanIdentifier.includes("@")
      ? await User.findOne({ email: cleanIdentifier.toLowerCase() })
      : await User.findOne({
          email: {
            $regex: new RegExp(
              `^${cleanIdentifier.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}@`,
              "i"
            ),
          },
        });
    const targetEmail = recipientUser?.email || cleanIdentifier;

    const subCount = recipientUser?.pushSubscriptions?.length || 0;
    const webPushReady = configureWebPush();
    console.log(`[Ping] From ${sender.email} -> ${recipientEmail} | userFound=${Boolean(recipientUser)} | pushSubs=${subCount} | webPushConfigured=${webPushReady}`);

    let pushSent = false;

      if (recipientUser && subCount > 0 && webPushReady) {
        const payload = JSON.stringify({
          title: `Ping from ${sender.fullName}`,
          body: cleanMessage,
          url: "/",
        });

        const validSubscriptions = [];
        for (const sub of recipientUser.pushSubscriptions) {
          try {
            await webpush.sendNotification(sub, payload, {
          TTL: 86400,
          topic: "ping-me",
        });
            console.log(`[Ping] Web push delivered to ${sub.endpoint?.slice(0, 45)}...`);
            validSubscriptions.push(sub);
            pushSent = true;
          } catch (err) {
            console.error(`[Ping] Web push failed (${err.statusCode || "no-status"}):`, err.message);
            // Drop expired/unsubscribed endpoints (404 / 410)
            if (err.statusCode !== 404 && err.statusCode !== 410) {
              validSubscriptions.push(sub);
            }
          }
        }

        if (validSubscriptions.length !== recipientUser.pushSubscriptions.length) {
          recipientUser.pushSubscriptions = validSubscriptions;
          await recipientUser.save();
          console.log(`[Ping] Cleaned up expired subscriptions. Remaining: ${validSubscriptions.length}`);
        }
      }

      let emailSent = false;
      if (!pushSent && targetEmail.includes("@")) {
        console.log(`[Ping] Falling back to email for ${targetEmail}`);
        const displayName = recipientName || recipientUser?.fullName || "there";
        const mailOptions = createMailOptions({
          to: targetEmail,
          subject: `${sender.fullName} pinged you on Ping Me`,
          text: `${sender.fullName} sent you a ping: "${cleanMessage}"`,
          html: buildEmailTemplate({
            title: `You got a Ping!`,
            greeting: `Hi ${displayName},`,
            message: `<strong>${sender.fullName}</strong> sent you a quick ping:<br/><br/><span style="display:inline-block;padding:12px 16px;background:#062e2f;border-left:3px solid #34d399;border-radius:6px;color:#ffffff;">${cleanMessage}</span>`,
            footerNote: "Sent via Ping Me.",
          }),
        });
        emailSent = await sendEmail(mailOptions);
      }

  if (pushSent || emailSent) {
    const now = new Date();
    await User.findOneAndUpdate(
      { email: senderEmail.toLowerCase() },
      {
        $push: {
          pingHistory: {
            $each: [
              {
                direction: "sent",
                peerEmail: targetEmail,
                peerName: recipientUser?.fullName || recipientName || "",
                message: cleanMessage,
                createdAt: now,
              },
            ],
            $position: 0,
            $slice: 10,
          },
        },
      }
    );

    if (recipientUser) {
      await User.findByIdAndUpdate(recipientUser._id, {
        $push: {
          pingHistory: {
            $each: [
              {
                direction: "received",
                peerEmail: senderEmail,
                peerName: senderFullName || "",
                message: cleanMessage,
                createdAt: now,
              },
            ],
            $position: 0,
            $slice: 10,
          },
        },
      });
    }
  }

  return { pushSent, emailSent };
}

export const sendPing = async (req, res) => {
  try {
    const { recipientEmail, recipientPingId, recipientName, message } = req.body;
    const recipient = (recipientPingId || recipientEmail || "").trim();
    const sender = req.user;

    if (!recipient || !message?.trim()) {
      return res.status(400).json({
        message: "Recipient Ping ID and message are required",
        success: false,
      });
    }

    const jobPayload = {
      recipientEmail: recipient,
      recipientName,
      senderFullName: sender.fullName,
      senderEmail: sender.email,
      message: message.trim(),
    };

    const queued = await publishPingNotification(jobPayload);
    if (queued) {
      return res.status(202).json({
        message: "Ping queued for delivery!",
        delivery: "queued",
        success: true,
      });
    }

    const { pushSent, emailSent } = await deliverPingNotification(jobPayload);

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

export const getPingHistory = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("pingHistory");
    res.status(200).json({
      history: user?.pingHistory || [],
      success: true,
    });
  } catch (error) {
    console.error("Error in getPingHistory:", error);
    res.status(500).json({ message: "Failed to fetch ping history", success: false });
  }
};

export const clearPingHistory = async (req, res) => {
  try {
    await User.findByIdAndUpdate(req.user._id, { $set: { pingHistory: [] } });
    res.status(200).json({
      message: "Ping history cleared",
      success: true,
    });
  } catch (error) {
    console.error("Error in clearPingHistory:", error);
    res.status(500).json({ message: "Failed to clear ping history", success: false });
  }
};
