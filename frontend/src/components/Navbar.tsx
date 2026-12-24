import React, { useContext, useState } from "react";
import { FaSignInAlt } from "react-icons/fa";
import logo from "../assets/images/auth-logo.png";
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
        className="flex items-center gap-2 text-xl font-bold text-white cursor-pointer"
        onClick={() => navigate("/")}
      >
        {t("brand.name")}
        <img
          src={logo}
          alt={t("common.logoAlt")}
          className="w-7 h-7 object-contain"
        />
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
