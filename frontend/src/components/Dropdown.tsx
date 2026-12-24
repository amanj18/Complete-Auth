import React, { useState, useRef, useEffect } from "react";
import { FaCheckCircle, FaSignOutAlt, FaEdit, FaHome } from "react-icons/fa";
import { RiDeleteBinFill } from "react-icons/ri";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import OverlayPopup from "./Overlay"; // If you use the delete overlay
import {
  useLogoutMutation,
  useSendVerifyOtpMutation,
  useDeleteAccountMutation,
} from "../store/api/authApi";

const UserDropdown = ({
  userData,
  setUserData,
  setIsLoggedIn,
  backendUrl,
  dropdownOpen,
  setDropdownOpen,
}) => {
  const navigate = useNavigate();
  const location = useLocation();
  const dropdownRef = useRef(null);

  const [logout] = useLogoutMutation();
  const [sendVerifyOtp] = useSendVerifyOtpMutation();
  const [deleteAccount, { isLoading: deleteLoading }] = useDeleteAccountMutation();

  // Delete overlay state
  const [showDeleteOverlay, setShowDeleteOverlay] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [setDropdownOpen]);

  const handleLogout = async () => {
    try {
      const data = await logout(undefined).unwrap();
      if (data.success) {
        setIsLoggedIn(false);
        setUserData(null);
        navigate("/");
      }
    } catch (error) {
      toast.error(error?.data?.message || "Logout failed");
    }
  };

  const handleVerifyOtp = async () => {
    try {
      const data = await sendVerifyOtp(undefined).unwrap();
      if (data.success) {
        toast.success(data.message || "Verification email sent");
        navigate("/email-verify");
      } else {
        toast.error(data.message || "Failed to send verification email");
      }
    } catch (error) {
      toast.error(error?.data?.message || "Error sending verification email");
    }
  };

  const handleDeleteAccount = async (e) => {
    e.preventDefault();
    try {
      const data = await deleteAccount(deletePassword).unwrap();
      if (data.success) {
        toast.success("Account deleted successfully");
        setIsLoggedIn(false);
        setUserData(null);
        setShowDeleteOverlay(false);
        navigate("/");
      } else {
        toast.error(data.message || "Failed to delete account");
      }
    } catch (error) {
      toast.error(error?.data?.message || "Error deleting account");
    }
    setDeletePassword("");
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        className="w-10 h-10 rounded-full bg-white text-[#06283d] font-bold flex items-center justify-center shadow-md hover:scale-105 transition-transform cursor-pointer"
        onClick={() => setDropdownOpen((prev) => !prev)}
      >
        {userData?.name ? userData.name[0].toUpperCase() : ""}
      </button>
      {dropdownOpen && (
        <div className="absolute right-0 mt-2 w-48 rounded-xl bg-white text-gray-800 shadow-xl py-2 z-50 border border-gray-100">
          {location.pathname !== "/" && (
            <button
              className="w-full flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-gray-100 transition-colors cursor-pointer text-left"
              onClick={() => {
                setDropdownOpen(false);
                navigate("/");
              }}
            >
              <FaHome className="text-blue-600" /> Home
            </button>
          )}
          {!userData.isAccountVerified && location.pathname !== "/email-verify" && (
            <button
              className="w-full flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-gray-100 transition-colors cursor-pointer text-left"
              onClick={handleVerifyOtp}
            >
              <FaCheckCircle className="text-green-600" />
              Verify Email
            </button>
          )}
          {location.pathname !== "/profile" && (
            <button
              className="w-full flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-gray-100 transition-colors cursor-pointer text-left"
              onClick={() => {
                setDropdownOpen(false);
                navigate("/profile");
              }}
            >
              <FaEdit className="text-blue-600" /> Edit Profile
            </button>
          )}
          <button
            className="w-full flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-red-50 text-red-600 transition-colors cursor-pointer text-left"
            onClick={() => {
              setDropdownOpen(false);
              setShowDeleteOverlay(true);
            }}
          >
            <RiDeleteBinFill />
            Delete Account
          </button>
          <button
            className="w-full flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-gray-100 transition-colors cursor-pointer text-left"
            onClick={handleLogout}
          >
            <FaSignOutAlt className="text-gray-600" />
            Logout
          </button>
        </div>
      )}

      {/* Overlay for Delete Account */}
      <OverlayPopup
        isOpen={showDeleteOverlay}
        onClose={() => {
          setShowDeleteOverlay(false);
          setDeletePassword("");
        }}
        title="Delete Account"
      >
        <form onSubmit={handleDeleteAccount} className="space-y-5">
          <div>
            <label
              htmlFor="delete-account-password"
              className="mb-2 block text-sm font-medium text-white/85"
            >
              Enter your password to confirm:
            </label>
            <input
              id="delete-account-password"
              type="password"
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              required
              placeholder="Password"
              className="box-border w-full rounded-lg border border-white/20 bg-white/10 px-4 py-3 text-sm text-white outline-none transition placeholder:text-white/50 focus:border-red-400 focus:ring-2 focus:ring-red-400/30"
            />
          </div>

          <button
            type="submit"
            disabled={deleteLoading}
            className="w-full rounded-lg bg-red-600 px-4 py-3 font-semibold text-white transition-colors hover:bg-red-700 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-red-400 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {deleteLoading ? "Deleting..." : "Delete Account"}
          </button>
        </form>
      </OverlayPopup>
    </div>
  );
};

export default UserDropdown;
