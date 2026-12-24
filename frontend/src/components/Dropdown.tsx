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
    <div className="navbar__user" ref={dropdownRef}>
      <button
        className="navbar__avatar"
        onClick={() => setDropdownOpen((prev) => !prev)}
      >
        {userData?.name ? userData.name[0].toUpperCase() : ""}
      </button>
      {dropdownOpen && (
        <div className="navbar__dropdown">
          {location.pathname !== "/" && (<button
            className="navbar__dropdown-item"
            onClick={() => {
              setDropdownOpen(false);
              navigate("/");
            }}
          >
            <FaHome className="navbar__dropdown-icon" /> Home
          </button> )}
          {!userData.isAccountVerified && location.pathname !== "/email-verify" && (
            <button className="navbar__dropdown-item" onClick={handleVerifyOtp}>
              <FaCheckCircle className="navbar__dropdown-icon" />
              Verify Email
            </button>
          )}
          {location.pathname !== "/profile" && (<button
            className="navbar__dropdown-item"
            onClick={() => {
              setDropdownOpen(false);
              navigate("/profile");
            }}
          >
            <FaEdit className="navbar__dropdown-icon" /> Edit Profile
          </button> )}
          <button
            className="navbar__dropdown-item"
            onClick={() => {
              setDropdownOpen(false);
              setShowDeleteOverlay(true);
            }}
          >
            <RiDeleteBinFill className="navbar__dropdown-icon" />
            Delete Account
          </button>
          <button className="navbar__dropdown-item" onClick={handleLogout}>
            <FaSignOutAlt className="navbar__dropdown-icon" />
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
        <form onSubmit={handleDeleteAccount} className="auth__form">
          <label className="auth__label">Enter your password to confirm:</label>
          <div className="auth__field auth__field--column">
            <input
              type="password"
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              required
              placeholder="Password"
            />
          </div>

          <button
            type="submit"
            disabled={deleteLoading}
            className="auth__button auth__button--danger"
          >
            {deleteLoading ? "Deleting..." : "Delete Account"}
          </button>
        </form>
      </OverlayPopup>
    </div>
  );
};

export default UserDropdown;
