import React, { useContext, useEffect, useState } from "react";
import { getPingHistory } from "../api/ping";
import { FaRegFaceSmileBeam } from "react-icons/fa6";
import { FaArrowRight, FaCheck, FaEnvelope, FaUser } from "react-icons/fa";
import logo from "../assets/images/auth-logo.png";
import { AppContent } from "../context/AppContext";
import { t } from "../common/i18n";
import { useNavigate } from "react-router-dom";

const Header = () => {
  const { backendUrl, userData, isLoggedIn } = useContext(AppContent);
  const [avatarError, setAvatarError] = useState(false);
  const [topContact, setTopContact] = useState<{ name: string; email: string } | null>(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (!isLoggedIn || !backendUrl) return;
    getPingHistory(backendUrl)
      .then(({ data }) => {
        const list = data?.history || [];
        if (list.length === 0) return;
        const counts = new Map<string, { count: number; name: string; email: string }>();
        for (const item of list) {
          const key = item.peerEmail;
          const prev = counts.get(key) || {
            count: 0,
            name: item.peerName || item.peerEmail.split("@")[0],
            email: item.peerEmail,
          };
          prev.count += item.direction === "sent" ? 2 : 1;
          counts.set(key, prev);
        }
        const best = [...counts.values()].sort((a, b) => b.count - a.count)[0];
        if (best) setTopContact({ name: best.name, email: best.email });
      })
      .catch(() => {});
  }, [backendUrl, isLoggedIn]);

  const handleGetStarted = () => {
    if (!isLoggedIn) {
      navigate("/login");
    } else {
      navigate("/ping-history");
    }
  };

  return (
    <header className="relative z-10 flex min-h-[calc(100vh-72px)] items-center px-5 py-12 sm:px-8 lg:py-16">
      <div className="mx-auto grid w-full max-w-6xl items-center gap-14 lg:grid-cols-[1.05fr_0.95fr] lg:gap-16">
        <div className="min-w-0 text-center lg:text-left">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-4 py-2 text-sm text-emerald-100 shadow-lg shadow-teal-950/10 backdrop-blur-md">
            <FaRegFaceSmileBeam className="text-amber-300" />
            <span>{t("home.eyebrow")}</span>
          </div>

          <h1 className="mx-auto max-w-2xl break-words [overflow-wrap:anywhere] bg-gradient-to-r from-white via-emerald-100 to-teal-300 bg-clip-text text-4xl font-extrabold leading-[1.12] tracking-tight text-transparent sm:text-5xl lg:mx-0 lg:text-6xl">
            {isLoggedIn && userData?.name
              ? t("home.loggedInTitle", { name: userData.name })
              : t("home.guestTitle")}
          </h1>
          <p className="mx-auto mt-6 max-w-xl text-base leading-7 text-sky-100/75 sm:text-lg lg:mx-0">
            {isLoggedIn
              ? t("home.loggedInDescription")
              : t("home.guestDescription")}
          </p>

          <div className="mt-8 flex flex-col items-center gap-3 sm:flex-row sm:justify-center lg:justify-start">
            {isLoggedIn ? (
              <>
                <button
                  className="group inline-flex min-h-12 cursor-pointer items-center justify-center gap-3 rounded-full bg-[var(--color-primary)] px-7 font-semibold text-white shadow-lg shadow-emerald-950/30 transition duration-300 hover:-translate-y-0.5 hover:bg-[var(--color-primary-hover)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-accent-soft)]"
                  onClick={() => navigate("/ping")}
                >
                  Send a Ping
                  <FaArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
                </button>
                <button
                  className="min-h-12 cursor-pointer rounded-full border border-white/20 bg-white/[0.06] px-7 font-medium text-white/90 backdrop-blur-md transition duration-300 hover:bg-white/[0.12] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white/70"
                  onClick={handleGetStarted}
                >
                  Latest Pings
                </button>
              </>
            ) : (
              <>
                <button
                  className="group inline-flex min-h-12 cursor-pointer items-center justify-center gap-3 rounded-full bg-[var(--color-primary)] px-7 font-semibold text-white shadow-lg shadow-emerald-950/30 transition duration-300 hover:-translate-y-0.5 hover:bg-[var(--color-primary-hover)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-accent-soft)]"
                  onClick={handleGetStarted}
                >
                  {t("home.getStarted")}
                  <FaArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
                </button>
                <button
                  className="min-h-12 cursor-pointer rounded-full border border-white/20 bg-white/[0.06] px-7 font-medium text-white/90 backdrop-blur-md transition duration-300 hover:bg-white/[0.12] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white/70"
                  onClick={() => navigate("/login")}
                >
                  {t("home.signIn")}
                </button>
              </>
            )}
          </div>

          <div className="mt-10" />
        </div>

        <div className="relative mx-auto w-full max-w-[28rem] overflow-x-clip py-6">
          <div className="absolute -inset-8 rounded-full bg-cyan-400/10 blur-3xl" />
          <div className="absolute -right-2 top-2 h-24 w-24 rounded-full bg-indigo-400/20 blur-2xl" />
          <div className="relative rounded-[2rem] border border-white/20 bg-white/[0.08] p-5 shadow-2xl shadow-slate-950/25 backdrop-blur-2xl sm:p-7">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400/25 to-teal-500/25 border border-emerald-300/30 shadow-lg shadow-emerald-950/30">
                  <svg
                    viewBox="0 0 32 32"
                    fill="none"
                    className="h-6 w-6"
                    aria-hidden="true"
                  >
                    <path
                      d="M16 5a7 7 0 0 0-7 7v4.5c0 1.4-.6 2.7-1.6 3.6L6.5 21h19l-.9-.9A4.9 4.9 0 0 1 23 16.5V12a7 7 0 0 0-7-7Z"
                      stroke="url(#cardPingGrad)"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      fill="url(#cardPingGrad)"
                      fillOpacity="0.18"
                    />
                    <path
                      d="M13.5 23.5a2.6 2.6 0 0 0 5 0"
                      stroke="#6ee7b7"
                      strokeWidth="2"
                      strokeLinecap="round"
                    />
                    <circle cx="24" cy="8" r="3" fill="#34d399" />
                    <defs>
                      <linearGradient id="cardPingGrad" x1="6" y1="5" x2="26" y2="25" gradientUnits="userSpaceOnUse">
                        <stop stopColor="#a7f3d0" />
                        <stop offset="1" stopColor="#2dd4bf" />
                      </linearGradient>
                    </defs>
                  </svg>
                </span>
              </div>
              <span className="rounded-full border border-emerald-200/20 bg-emerald-300/10 px-3 py-1 text-xs font-medium text-emerald-100">
                {t("home.yourSpace")}
              </span>
            </div>

            <div className="mt-8 rounded-2xl border border-white/15 bg-slate-950/20 p-5 sm:p-6">
              <div className="flex items-center gap-4">
                {userData?.profilePic && !avatarError ? (
                  <img
                    src={userData.profilePic}
                    alt=""
                    className="h-14 w-14 rounded-2xl border border-white/20 object-cover"
                    onError={() => setAvatarError(true)}
                  />
                ) : (
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-white/15 bg-gradient-to-br from-amber-200/20 to-pink-300/20 text-2xl text-amber-200">
                    {isLoggedIn && userData?.name ? (
                      userData.name[0].toUpperCase()
                    ) : (
                      <FaRegFaceSmileBeam />
                    )}
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-sm text-sky-100/65">
                    {isLoggedIn ? t("home.welcomeBack") : t("home.warmWelcome")}
                  </p>
                  <p className="truncate text-lg font-semibold text-white">
                    {isLoggedIn && userData?.name
                      ? userData.name
                      : t("home.nextChapter")}
                  </p>
                </div>
              </div>

              <div
                onClick={() => {
                  if (!isLoggedIn) {
                    navigate("/login");
                  } else if (topContact) {
                    const pingId = topContact.email.split("@")[0];
                    navigate(`/ping?pingId=${encodeURIComponent(pingId)}`);
                  } else {
                    navigate("/ping");
                  }
                }}
                className="mt-5 flex items-center justify-between gap-3 rounded-2xl border border-emerald-400/20 bg-emerald-500/10 px-4 py-3 cursor-pointer hover:bg-emerald-500/15 transition"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span className="relative flex h-2.5 w-2.5 shrink-0">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                    <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-400" />
                  </span>
                  <div className="min-w-0">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-emerald-300/85">
                      {isLoggedIn && topContact ? "Quick Ping" : "Ping Me"}
                    </p>
                    <p className="text-sm font-semibold text-white truncate">
                      {isLoggedIn
                        ? topContact
                          ? topContact.name
                          : "Send your first ping"
                        : t("home.verifyEmailToStart")}
                    </p>
                  </div>
                </div>
                {isLoggedIn && (
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/20 px-3 py-1 text-xs font-medium text-emerald-200 shrink-0">
                    Ping <FaArrowRight className="text-[10px]" />
                  </span>
                )}
              </div>
            </div>
          </div>

          <div className="absolute -left-5 top-16 hidden animate-float-slow items-center gap-3 rounded-2xl border border-white/20 bg-[var(--surface-tint)]/80 px-4 py-3 shadow-xl backdrop-blur-xl sm:flex">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-amber-300/15 text-lg text-amber-200">
              <FaRegFaceSmileBeam />
            </span>
            <div>
              <p className="text-xs text-sky-100/65">{t("home.madeForYou")}</p>
              <p className="text-sm font-semibold text-white">
                {t("home.feelAtHome")}
              </p>
            </div>
          </div>
          <div className="absolute -bottom-1 -right-3 hidden animate-float-slow-delayed items-center gap-3 rounded-2xl border border-white/20 bg-[var(--surface-tint)]/85 px-4 py-3 shadow-xl backdrop-blur-xl sm:flex">
            <span className="flex h-9 w-9 items-center justify-center rounded-full bg-emerald-300/15 text-emerald-200">
              <FaCheck />
            </span>
            <div>
              <p className="text-xs text-sky-100/65">
                {t("home.oneStepAtATime")}
              </p>
              <p className="text-sm font-semibold text-white">
                {t("home.youCanDoIt")}
              </p>
            </div>
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;
