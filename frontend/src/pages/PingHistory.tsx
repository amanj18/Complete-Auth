import React, { useContext, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Navbar from "../components/Navbar";
import { AppContent } from "../context/AppContext";
import { clearPingHistory, getPingHistory } from "../api/ping";

interface PingHistoryItem {
  _id?: string;
  direction: "sent" | "received";
  peerEmail: string;
  peerName?: string;
  message: string;
  createdAt: string;
}

const PingHistory: React.FC = () => {
  const { backendUrl, isLoggedIn } = useContext(AppContent);
  const navigate = useNavigate();
  const [history, setHistory] = useState<PingHistoryItem[]>([]);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [clearing, setClearing] = useState(false);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const { data } = await getPingHistory(backendUrl);
        if (data.success) {
          setHistory(data.history || []);
        }
      } catch (error: any) {
        if (error.response?.status === 401) {
          navigate("/login");
          return;
        }
        toast.error(error.response?.data?.message || "Failed to load ping history.");
      } finally {
        setLoadingHistory(false);
      }
    };

    fetchHistory();
  }, [backendUrl, navigate]);

  const handleClear = async () => {
    if (history.length === 0) return;
    setClearing(true);
    try {
      const { data } = await clearPingHistory(backendUrl);
      if (data.success) {
        setHistory([]);
        toast.success("Ping history cleared.");
      } else {
        toast.error(data.message || "Failed to clear history.");
      }
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Failed to clear history.");
    } finally {
      setClearing(false);
    }
  };

  return (
    <div className="min-h-screen bg-[var(--color-bg)] text-white flex flex-col">
      <Navbar />
      <main className="flex-1 w-full max-w-2xl mx-auto px-4 pt-24 pb-12">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
          <div>
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight">Latest Pings</h1>
            <p className="text-xs sm:text-sm text-white/60 mt-1">
              Last 10 sent &amp; received pings
            </p>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => navigate("/ping")}
              className="rounded-xl border border-white/15 bg-white/5 hover:bg-white/10 px-3.5 py-2 text-xs sm:text-sm font-medium transition cursor-pointer"
            >
              Send Ping
            </button>
            <button
              type="button"
              onClick={handleClear}
              disabled={clearing || history.length === 0}
              className="rounded-xl border border-red-400/30 bg-red-500/15 hover:bg-red-500/25 disabled:opacity-40 disabled:cursor-not-allowed text-red-200 px-3.5 py-2 text-xs sm:text-sm font-medium transition cursor-pointer"
            >
              {clearing ? "Clearing..." : "Clear All"}
            </button>
          </div>
        </div>

        {loadingHistory ? (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-8 text-center text-sm text-white/60">
            Loading ping history...
          </div>
        ) : history.length === 0 ? (
          <div className="rounded-2xl border border-white/10 bg-white/5 p-8 text-center">
            <p className="text-sm text-white/70">No pings yet.</p>
            <button
              type="button"
              onClick={() => navigate("/ping")}
              className="mt-4 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-semibold px-4 py-2 text-sm transition cursor-pointer"
            >
              Send your first ping
            </button>
          </div>
        ) : (
          <div className="space-y-3">
            {history.map((item, idx) => {
              const isSent = item.direction === "sent";
              return (
                <div
                  key={item._id || idx}
                  className="rounded-2xl border border-white/10 bg-white/5 p-4 flex flex-col gap-2"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`text-[11px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full ${
                          isSent
                            ? "bg-emerald-500/20 text-emerald-300 border border-emerald-400/30"
                            : "bg-sky-500/20 text-sky-300 border border-sky-400/30"
                        }`}
                      >
                        {isSent ? "Sent" : "Received"}
                      </span>
                      <span className="text-sm font-medium text-white truncate">
                        {item.peerName || item.peerEmail}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-[11px] text-white/50">
                        {new Date(item.createdAt).toLocaleString()}
                      </span>
                      <button
                        type="button"
                        onClick={() => {
                          const pingId = item.peerEmail.split("@")[0];
                          navigate(`/ping?pingId=${encodeURIComponent(pingId)}`);
                        }}
                        title={`Ping ${item.peerName || item.peerEmail}`}
                        aria-label={`Ping ${item.peerName || item.peerEmail}`}
                        className="p-1.5 rounded-lg bg-emerald-500/15 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-400/25 transition cursor-pointer"
                      >
                        <svg
                          className="w-3.5 h-3.5"
                          viewBox="0 0 24 24"
                          fill="none"
                          stroke="currentColor"
                          strokeWidth="2"
                          strokeLinecap="round"
                          strokeLinejoin="round"
                        >
                          <path d="m22 2-7 20-4-9-9-4Z" />
                          <path d="M22 2 11 13" />
                        </svg>
                      </button>
                    </div>
                  </div>
                  <p className="text-sm text-white/85 break-words">{item.message}</p>
                </div>
              );
            })}
          </div>
        )}
      </main>
    </div>
  );
};

export default PingHistory;
