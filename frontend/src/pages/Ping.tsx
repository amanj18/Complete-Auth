import React, { useContext, useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { FaBell, FaCheck, FaPaperPlane } from "react-icons/fa";
import { toast } from "react-toastify";
import { AppContent } from "../context/AppContext";
import FloatAnimation from "../components/FloatAnimation";
import Navbar from "../components/Navbar";
import { sendPingMessage, subscribeToPush } from "../api/ping";

const PRESET_MESSAGES = [
  "Hey, call me when you're free!",
  "Free to talk right now?",
  "Check your messages!",
  "On my way!",
];

function urlBase64ToUint8Array(base64String: string) {
  const padding = "=".repeat((4 - (base64String.length % 4)) % 4);
  const base64 = (base64String + padding).replace(/-/g, "+").replace(/_/g, "/");
  const rawData = window.atob(base64);
  const outputArray = new Uint8Array(rawData.length);
  for (let i = 0; i < rawData.length; ++i) {
    outputArray[i] = rawData.charCodeAt(i);
  }
  return outputArray;
}

const Ping = () => {
  const { backendUrl, isLoggedIn } = useContext(AppContent);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [recipientEmail, setRecipientEmail] = useState(
    () => searchParams.get("pingId") || ""
  );
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [enablingPush, setEnablingPush] = useState(false);
  const [pushEnabled, setPushEnabled] = useState(false);

  useEffect(() => {
    const checkPushStatus = async () => {
      if (
        !("Notification" in window) ||
        !("serviceWorker" in navigator) ||
        !("PushManager" in window)
      ) {
        return;
      }

      if (Notification.permission !== "granted") {
        setPushEnabled(false);
        return;
      }

      try {
        const registration = await navigator.serviceWorker.getRegistration("/sw.js");
        const existingSub = await registration?.pushManager.getSubscription();
        setPushEnabled(Boolean(existingSub));
      } catch {
        setPushEnabled(false);
      }
    };

    checkPushStatus();
  }, []);

  const handleEnablePush = async () => {
    if (!isLoggedIn) {
      navigate("/login");
      return;
    }

    const vapidPublicKey = import.meta.env.VITE_VAPID_PUBLIC_KEY;
    if (!vapidPublicKey) {
      toast.error("Missing VITE_VAPID_PUBLIC_KEY in frontend .env");
      return;
    }

    if (!("serviceWorker" in navigator) || !("PushManager" in window)) {
      toast.error("Push notifications are not supported in this browser.");
      return;
    }

    setEnablingPush(true);
    try {
      const permission = await Notification.requestPermission();
      if (permission !== "granted") {
        toast.info("Notification permission was not granted.");
        return;
      }

      const registration = await navigator.serviceWorker.register("/sw.js");
      await navigator.serviceWorker.ready;

      const subscription = await registration.pushManager.subscribe({
        userVisibleOnly: true,
        applicationServerKey: urlBase64ToUint8Array(vapidPublicKey),
      });

      const { data } = await subscribeToPush(backendUrl, subscription.toJSON());
      if (data.success) {
        setPushEnabled(true);
        toast.success("Push notifications enabled on this device!");
      }
    } catch (error: any) {
      toast.error(
        error.response?.data?.message || "Failed to enable push notifications."
      );
    } finally {
      setEnablingPush(false);
    }
  };

  const handleSendPing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoggedIn) {
      navigate("/login");
      return;
    }
    if (!recipientEmail.trim() || !message.trim()) {
      toast.error("Please enter a Ping ID and a message.");
      return;
    }

    setSending(true);
    try {
      const { data } = await sendPingMessage(backendUrl, {
        recipientEmail: recipientEmail.trim(),
        message: message.trim(),
      });
      if (data.success) {
        toast.success(data.message || "Ping sent!");
        setMessage("");
      } else {
        toast.error(data.message || "Failed to send ping.");
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to send ping.");
    } finally {
      setSending(false);
    }
  };

  return (
    <>
      <FloatAnimation />
      <Navbar />
      <div className="relative z-10 flex items-center justify-center min-h-[calc(100vh-80px)] px-4 py-8">
        <div className="w-full max-w-lg rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-8 shadow-2xl">
          <div className="flex items-center justify-between gap-4 mb-6">
            <div>
              <h1 className="text-2xl font-bold text-white">Send a Ping</h1>
              <p className="text-sm text-white/70">
                Notify a friend on their device or via email.
              </p>
            </div>
            <button
              type="button"
              onClick={handleEnablePush}
              disabled={enablingPush || pushEnabled}
              className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-medium transition ${pushEnabled
                  ? "border-emerald-300/30 bg-emerald-400/15 text-emerald-100 cursor-default"
                  : "border-[var(--color-accent)]/30 bg-emerald-400/15 hover:bg-emerald-400/25 text-emerald-100 cursor-pointer disabled:opacity-50"
                }`}
            >
              {pushEnabled ? <FaCheck /> : <FaBell />}
              {enablingPush
                ? "Enabling..."
                : pushEnabled
                  ? "Alerts Enabled"
                  : "Enable Alerts"}
            </button>
          </div>

          <form onSubmit={handleSendPing} className="space-y-4">
            <div>
              <label className="block text-xs font-medium text-white/80 mb-1.5">
                Friend&apos;s Ping ID
              </label>
              <input
                type="text"
                value={recipientEmail}
                onChange={(e) => setRecipientEmail(e.target.value)}
                placeholder="e.g. aman1234"
                className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder-white/40 focus:border-[var(--color-accent)] focus:outline-none"
                required
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-white/80 mb-1.5">
                Quick Presets
              </label>
              <div className="flex flex-wrap gap-2">
                {PRESET_MESSAGES.map((preset) => (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setMessage(preset)}
                    className="rounded-full border border-white/15 bg-white/5 hover:bg-white/15 px-3 py-1.5 text-xs text-white/85 transition cursor-pointer"
                  >
                    {preset}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-white/80 mb-1.5">
                Message
              </label>
              <textarea
                rows={3}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Write a quick ping..."
                className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder-white/40 focus:border-[var(--color-accent)] focus:outline-none resize-none"
                required
              />
            </div>

            <button
              type="submit"
              disabled={sending}
              className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-[var(--color-primary)] hover:bg-[var(--color-primary-hover)] py-3 px-4 text-sm font-semibold text-white shadow-lg transition cursor-pointer disabled:opacity-50"
            >
              <FaPaperPlane />
              {sending ? "Sending..." : "Send Ping"}
            </button>
          </form>
        </div>
      </div>
    </>
  );
};

export default Ping;
