import React from "react";
import { t } from "../common/i18n";

const Loader = () => {
  return (
    <div
      role="status"
      aria-label={t("common.loading")}
      className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm"
    >
      <div className="relative flex flex-col items-center gap-3">
        <div className="relative w-16 h-16 flex items-center justify-center">
          {/* Outer ping ripple */}
          <span className="absolute inset-0 rounded-full bg-emerald-400/25 animate-ping" />
          {/* Comet ring */}
          <svg
            className="w-16 h-16 animate-spin"
            viewBox="0 0 64 64"
            fill="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="pingme-comet" x1="0%" y1="0%" x2="100%" y2="100%">
                <stop offset="0%" stopColor="#34d399" stopOpacity="1" />
                <stop offset="60%" stopColor="#10b981" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#34d399" stopOpacity="0" />
              </linearGradient>
            </defs>
            <circle
              cx="32"
              cy="32"
              r="26"
              stroke="url(#pingme-comet)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeDasharray="110 60"
            />
          </svg>
          {/* Center PingMe bell */}
          <svg
            className="absolute w-6 h-6 text-emerald-400 drop-shadow-[0_0_10px_#34d399]"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2"
            strokeLinecap="round"
            strokeLinejoin="round"
            aria-hidden="true"
          >
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
            <path d="M13.73 21a2 2 0 0 1-3.46 0" />
          </svg>
        </div>
        <span className="text-xs font-semibold tracking-widest uppercase text-emerald-300/90">
          PingMe
        </span>
      </div>
    </div>
  );
};

export default Loader;
