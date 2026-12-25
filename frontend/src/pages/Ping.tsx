import React, { useContext, useState } from "react";
import { useNavigate } from "react-router-dom";
import { FaBell, FaPaperPlane, FaSync, FaUserFriends } from "react-icons/fa";
import { toast } from "react-toastify";
import { AppContent } from "../context/AppContext";
import FloatAnimation from "../components/FloatAnimation";
import Navbar from "../components/Navbar";
import {
  fetchGoogleContacts,
  sendPingMessage,
  subscribeToPush,
} from "../api/ping";

interface GoogleContact {
  name: string;
  email: string;
  phone?: string;
  photo?: string;
  isRegistered?: boolean;
}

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

  const [recipientEmail, setRecipientEmail] = useState("");
  const [recipientName, setRecipientName] = useState("");
  const [message, setMessage] = useState("");
  const [sending, setSending] = useState(false);
  const [enablingPush, setEnablingPush] = useState(false);

  const [contacts, setContacts] = useState<GoogleContact[]>([]);
  const [syncingContacts, setSyncingContacts] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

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

  const handleSyncContacts = () => {
    if (!isLoggedIn) {
      navigate("/login");
      return;
    }

    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId) {
      toast.error("Missing VITE_GOOGLE_CLIENT_ID in frontend .env");
      return;
    }

    const oauth2 = (window as any).google?.accounts?.oauth2;
    if (!oauth2?.initTokenClient) {
      toast.error("Google Identity Services not loaded yet. Try again.");
      return;
    }

    setSyncingContacts(true);
    const tokenClient = oauth2.initTokenClient({
      client_id: clientId,
      scope: "https://www.googleapis.com/auth/contacts.readonly",
      callback: async (tokenResponse: { access_token?: string; error?: string }) => {
        if (tokenResponse.error || !tokenResponse.access_token) {
          toast.error("Google Contacts permission was denied.");
          setSyncingContacts(false);
          return;
        }

        try {
          const { data } = await fetchGoogleContacts(
            backendUrl,
            tokenResponse.access_token
          );
          if (data.success) {
            setContacts(data.contacts || []);
            toast.success(`Synced ${data.contacts?.length || 0} contacts!`);
          } else {
            toast.error(data.message || "Failed to sync contacts.");
          }
        } catch (error: any) {
          toast.error(
            error.response?.data?.message || "Failed to sync Google Contacts."
          );
        } finally {
          setSyncingContacts(false);
        }
      },
    });

    tokenClient.requestAccessToken({ prompt: "consent" });
  };

  const handleSendPing = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isLoggedIn) {
      navigate("/login");
      return;
    }
    if (!recipientEmail.trim() || !message.trim()) {
      toast.error("Please enter a recipient email and a message.");
      return;
    }

    setSending(true);
    try {
      const { data } = await sendPingMessage(backendUrl, {
        recipientEmail: recipientEmail.trim(),
        recipientName: recipientName.trim() || undefined,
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

  const filteredContacts = contacts.filter(
    (c) =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      c.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (c.phone || "").toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <>
      <FloatAnimation />
      <Navbar />
      <div className="relative z-10 flex items-center justify-center min-h-[calc(100vh-80px)] px-4 py-8">
        <div className="w-full max-w-4xl grid gap-6 md:grid-cols-[1fr_1.1fr]">
          {/* Google Contacts Panel */}
          <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-6 shadow-2xl flex flex-col">
            <div className="flex items-center justify-between gap-3 mb-4">
              <div className="flex items-center gap-2 text-white font-semibold">
                <FaUserFriends className="text-sky-300" />
                <span>Google Contacts</span>
              </div>
              <button
                type="button"
                onClick={handleSyncContacts}
                disabled={syncingContacts}
                className="inline-flex items-center gap-2 rounded-full border border-emerald-300/30 bg-emerald-400/15 hover:bg-emerald-400/25 px-3.5 py-1.5 text-xs font-medium text-emerald-100 transition cursor-pointer disabled:opacity-50"
              >
                <FaSync className={syncingContacts ? "animate-spin" : ""} />
                {syncingContacts ? "Syncing..." : "Sync Contacts"}
              </button>
            </div>

            {contacts.length > 0 && (
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search contacts..."
                className="mb-3 w-full rounded-xl border border-white/15 bg-white/5 px-3.5 py-2 text-xs text-white placeholder-white/40 focus:border-sky-400 focus:outline-none"
              />
            )}

            <div className="flex-1 max-h-80 overflow-y-auto space-y-2 pr-1">
              {contacts.length === 0 ? (
                <p className="text-xs text-white/60 text-center py-10">
                  Click &quot;Sync Contacts&quot; to load your Google friends and ping them in one click.
                </p>
              ) : filteredContacts.length === 0 ? (
                <p className="text-xs text-white/60 text-center py-6">
                  No contacts match &quot;{searchQuery}&quot;.
                </p>
              ) : (
                filteredContacts.map((contact) => {
                  const key = contact.email || contact.phone || contact.name;
                  const waDigits = (contact.phone || "").replace(/\D/g, "");
                  const isSelected = Boolean(
                    contact.email && recipientEmail === contact.email
                  );
                  return (
                    <div
                      key={key}
                      onClick={() => {
                        if (contact.email) {
                          setRecipientEmail(contact.email);
                          setRecipientName(contact.name);
                        }
                      }}
                      className={`w-full flex items-center justify-between gap-3 rounded-xl border p-2.5 text-left transition ${
                        contact.email ? "cursor-pointer" : ""
                      } ${
                        isSelected
                          ? "border-sky-400 bg-sky-500/20"
                          : "border-white/10 bg-white/5 hover:bg-white/10"
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-white">
                          {contact.name}
                        </p>
                        <p className="truncate text-xs text-white/60">
                          {contact.email || contact.phone}
                        </p>
                      </div>
                      <div className="shrink-0 flex items-center gap-1.5">
                        {contact.isRegistered && (
                          <span className="rounded-full bg-emerald-400/20 px-2 py-0.5 text-[10px] font-medium text-emerald-200">
                            On Ping Me
                          </span>
                        )}
                        {!contact.email && waDigits && (
                          <a
                            href={`https://wa.me/${waDigits}?text=${encodeURIComponent(
                              message || "Hey! Sending you a quick ping from Ping Me."
                            )}`}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={(e) => e.stopPropagation()}
                            className="rounded-full bg-emerald-500/25 hover:bg-emerald-500/40 px-2.5 py-0.5 text-[10px] font-medium text-emerald-100 transition"
                          >
                            WhatsApp
                          </a>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>

          {/* Send Ping Panel */}
          <div className="rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-6 sm:p-8 shadow-2xl">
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
                disabled={enablingPush}
                className="inline-flex items-center gap-2 rounded-full border border-sky-300/30 bg-sky-400/15 hover:bg-sky-400/25 px-4 py-2 text-xs font-medium text-sky-100 transition cursor-pointer disabled:opacity-50"
              >
                <FaBell />
                {enablingPush ? "Enabling..." : "Enable Alerts"}
              </button>
            </div>

            <form onSubmit={handleSendPing} className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-white/80 mb-1.5">
                  Friend&apos;s Email
                </label>
                <input
                  type="email"
                  value={recipientEmail}
                  onChange={(e) => {
                    setRecipientEmail(e.target.value);
                    setRecipientName("");
                  }}
                  placeholder="friend@example.com"
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder-white/40 focus:border-sky-400 focus:outline-none"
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
                  className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder-white/40 focus:border-sky-400 focus:outline-none resize-none"
                  required
                />
              </div>

              <button
                type="submit"
                disabled={sending}
                className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-blue-500 hover:bg-blue-400 py-3 px-4 text-sm font-semibold text-white shadow-lg transition cursor-pointer disabled:opacity-50"
              >
                <FaPaperPlane />
                {sending ? "Sending..." : "Send Ping"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </>
  );
};

export default Ping;
