import React, { useContext, useState } from "react";
import { FaSignInAlt } from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import { AppContent } from "../context/AppContext";
import { t } from "../common/i18n";
import UserDropdown from "./Dropdown";

const Navbar = () => {
  const navigate = useNavigate();
  const { userData, setUserData, setIsLoggedIn, backendUrl } =
    useContext(AppContent);
  const [dropdownOpen, setDropdownOpen] = useState(false);

  return (
    <nav className="relative z-50 flex items-center justify-between px-6 sm:px-10 py-4">
      <div
        className="group flex items-center gap-2.5 text-xl font-bold tracking-tight text-white cursor-pointer select-none"
        onClick={() => navigate("/")}
      >
        <span
          onClick={(e) => {
            e.stopPropagation();
            navigate("/ping-history");
          }}
          title="View Ping History"
          className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-emerald-400/25 to-teal-500/25 border border-emerald-300/30 shadow-lg shadow-emerald-950/30 transition-transform duration-300 group-hover:scale-105"
        >
          <svg
            viewBox="0 0 32 32"
            fill="none"
            className="h-6 w-6"
            aria-hidden="true"
          >
            <path
              d="M16 5a7 7 0 0 0-7 7v4.5c0 1.4-.6 2.7-1.6 3.6L6.5 21h19l-.9-.9A4.9 4.9 0 0 1 23 16.5V12a7 7 0 0 0-7-7Z"
              stroke="url(#pingGrad)"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
              fill="url(#pingGrad)"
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
              <linearGradient id="pingGrad" x1="6" y1="5" x2="26" y2="25" gradientUnits="userSpaceOnUse">
                <stop stopColor="#a7f3d0" />
                <stop offset="1" stopColor="#2dd4bf" />
              </linearGradient>
            </defs>
          </svg>
        </span>
        <span className="flex items-baseline gap-1">
          <span className="text-white">Ping</span>
          <span className="bg-gradient-to-r from-emerald-300 to-teal-200 bg-clip-text text-transparent">
            Me
          </span>
        </span>
      </div>

      {userData?.name ? (
        <UserDropdown
          userData={userData}
          setUserData={setUserData}
          setIsLoggedIn={setIsLoggedIn}
          backendUrl={backendUrl}
          dropdownOpen={dropdownOpen}
          setDropdownOpen={setDropdownOpen}
        />
      ) : (
        <button
          className="flex items-center gap-2 px-4 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-sm font-medium border border-white/20 transition-colors cursor-pointer"
          onClick={() => navigate("/login")}
        >
          <FaSignInAlt />
          {t("nav.login")}
        </button>
      )}
    </nav>
  );
};

export default Navbar;
