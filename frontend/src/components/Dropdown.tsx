import React, { useState, useRef, useEffect } from "react";
import { FaCheckCircle, FaSignOutAlt, FaEdit, FaHome } from "react-icons/fa";
import { RiDeleteBinFill } from "react-icons/ri";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import OverlayPopup from "./Overlay"; // If you use the delete overlay
import { t } from "../common/i18n";
import {
  useLogoutMutation,
  useLogoutAllMutation,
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

  const [logout, { isLoading: logoutLoading }] = useLogoutMutation();
  const [logoutAllSessions, { isLoading: logoutAllLoading }] =
    useLogoutAllMutation();
  const [sendVerifyOtp, { isLoading: verifyLoading }] =
    useSendVerifyOtpMutation();
  const [deleteAccount, { isLoading: deleteLoading }] = useDeleteAccountMutation();

  const [showVerifyOverlay, setShowVerifyOverlay] = useState(false);
  const [verifyEmail, setVerifyEmail] = useState(userData?.email || "");
  const [verificationSent, setVerificationSent] = useState(false);
  const [showDeleteOverlay, setShowDeleteOverlay] = useState(false);
  const [deletePassword, setDeletePassword] = useState("");
  const [logoutConfirmation, setLogoutConfirmation] = useState(null);
  const logoutLoadingAny = logoutLoading || logoutAllLoading;

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setDropdownOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [setDropdownOpen]);

  const openLogoutConfirmation = (allSessions = false) => {
    setDropdownOpen(false);
    setLogoutConfirmation(allSessions ? "all" : "current");
  };

  const closeLogoutConfirmation = () => {
    if (!logoutLoadingAny) {
      setLogoutConfirmation(null);
    }
  };

  const handleConfirmLogout = async () => {
    const allSessions = logoutConfirmation === "all";
    try {
      const data = await (
        allSessions ? logoutAllSessions(undefined) : logout(undefined)
      ).unwrap();
      toast.success(
        data.message ||
          t(allSessions ? "logout.allSuccess" : "logout.currentSuccess"),
      );
      setIsLoggedIn(false);
      setUserData(null);
      setLogoutConfirmation(null);
      navigate("/");
    } catch (error) {
      toast.error(error?.data?.message || t("logout.error"));
    }
  };

  const openVerifyOverlay = () => {
    setVerifyEmail(userData?.email || "");
    setVerificationSent(false);
    setDropdownOpen(false);
    setShowVerifyOverlay(true);
  };

  const closeVerifyOverlay = () => {
    if (!verifyLoading) {
      setShowVerifyOverlay(false);
      setVerificationSent(false);
    }
  };

  const handleVerifyOtp = async (e) => {
    e.preventDefault();
    const accountEmail = userData?.email?.trim();
    if (!accountEmail || verifyEmail.trim().toLowerCase() !== accountEmail.toLowerCase()) {
      toast.error(t("emailVerify.emailMismatch"));
      return;
    }

    try {
      const data = await sendVerifyOtp(undefined).unwrap();
      if (data.success) {
        setVerificationSent(true);
      } else {
        toast.error(data.message || t("deleteAccount.sendVerificationFailed"));
      }
    } catch (error) {
      toast.error(
        error?.data?.message || t("deleteAccount.sendVerificationError"),
      );
    }
  };

  const handleDeleteAccount = async (e) => {
    e.preventDefault();
    try {
      const data = await deleteAccount(deletePassword).unwrap();
      if (data.success) {
        toast.success(t("deleteAccount.success"));
        setIsLoggedIn(false);
        setUserData(null);
        setShowDeleteOverlay(false);
        navigate("/");
      } else {
        toast.error(data.message || t("deleteAccount.failed"));
      }
    } catch (error) {
      toast.error(error?.data?.message || t("deleteAccount.error"));
    }
    setDeletePassword("");
  };

  return (
    <div className="relative" ref={dropdownRef}>
      <button
        aria-label={t("nav.accountMenu")}
        className="w-10 h-10 rounded-full bg-white text-[#062e2f] font-bold flex items-center justify-center shadow-md hover:scale-105 transition-transform cursor-pointer"
        onClick={() => setDropdownOpen((prev) => !prev)}
      >
        {userData?.name ? userData.name[0].toUpperCase() : ""}
      </button>
      {dropdownOpen && (
        <div className="absolute right-0 mt-2 w-56 rounded-xl bg-white text-gray-800 shadow-xl py-2 z-50 border border-gray-100">
          {location.pathname !== "/" && (
            <button
              className="w-full flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-gray-100 transition-colors cursor-pointer text-left"
              onClick={() => {
                setDropdownOpen(false);
                navigate("/");
              }}
            >
              <FaHome className="text-[var(--color-primary-dark)]" /> {t("nav.home")}
            </button>
          )}
          {!userData.isAccountVerified && location.pathname !== "/email-verify" && (
            <button
              className="w-full flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-gray-100 transition-colors cursor-pointer text-left"
              onClick={openVerifyOverlay}
            >
              <FaCheckCircle className="text-green-600" />
              {t("nav.verifyEmail")}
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
              <FaEdit className="text-[var(--color-primary-dark)]" /> {t("nav.editProfile")}
            </button>
          )}
          <button
            className="w-full flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-emerald-50 text-emerald-700 transition-colors cursor-pointer text-left"
            onClick={() => {
              setDropdownOpen(false);
              setShowDeleteOverlay(true);
            }}
          >
            <RiDeleteBinFill />
            {t("nav.deleteAccount")}
          </button>
          <button
            className="w-full flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-gray-100 transition-colors cursor-pointer text-left"
            onClick={() => openLogoutConfirmation()}
            disabled={logoutLoadingAny}
          >
            <FaSignOutAlt className="text-gray-600" />
            {t("nav.logout")}
          </button>
          <button
            className="w-full flex items-center gap-2.5 px-4 py-2 text-sm hover:bg-gray-100 transition-colors cursor-pointer text-left"
            onClick={() => openLogoutConfirmation(true)}
            disabled={logoutLoadingAny}
          >
            <FaSignOutAlt className="text-emerald-700" />
            {t("nav.logoutAll")}
          </button>
        </div>
      )}

      <OverlayPopup
        isOpen={logoutConfirmation !== null}
        onClose={closeLogoutConfirmation}
        title={t("logout.confirmTitle")}
      >
        <div className="space-y-5">
          <p className="text-sm leading-6 text-white/75">
            {t(
              logoutConfirmation === "all"
                ? "logout.confirmAllMessage"
                : "logout.confirmCurrentMessage",
            )}
          </p>
          <div className="flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={closeLogoutConfirmation}
              disabled={logoutLoadingAny}
              className="w-full cursor-pointer rounded-xl border border-white/15 bg-white/[0.06] px-4 py-3 font-semibold text-white/80 transition-colors hover:bg-white/[0.12] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {t("logout.cancel")}
            </button>
            <button
              type="button"
              onClick={handleConfirmLogout}
              disabled={logoutLoadingAny}
              className="w-full cursor-pointer rounded-xl bg-[var(--color-primary)] px-4 py-3 font-semibold text-white transition-colors hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {logoutLoadingAny
                ? t(
                    logoutConfirmation === "all"
                      ? "logout.loggingOutAll"
                      : "logout.loggingOut",
                  )
                : t(
                    logoutConfirmation === "all"
                      ? "logout.confirmAll"
                      : "logout.confirmCurrent",
                  )}
            </button>
          </div>
        </div>
      </OverlayPopup>

      {/* Overlay for Delete Account */}
      <OverlayPopup
        isOpen={showDeleteOverlay}
        onClose={() => {
          setShowDeleteOverlay(false);
          setDeletePassword("");
        }}
        title={t("deleteAccount.title")}
      >
        <form onSubmit={handleDeleteAccount} className="space-y-5">
          <div>
            <label
              htmlFor="delete-account-password"
              className="mb-2 block text-sm font-medium text-white/85"
            >
              {t("deleteAccount.confirmPassword")}
            </label>
            <input
              id="delete-account-password"
              type="password"
              value={deletePassword}
              onChange={(e) => setDeletePassword(e.target.value)}
              required
              placeholder={t("deleteAccount.passwordRequired")}
              className="box-border w-full rounded-xl border border-white/15 bg-slate-950/20 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-white/40 focus:border-[var(--color-accent)]/70 focus:ring-2 focus:ring-emerald-300/20"
            />
          </div>

          <button
            type="submit"
            disabled={deleteLoading}
            className="w-full cursor-pointer rounded-xl border border-emerald-300/20 bg-[var(--color-primary)] px-4 py-3.5 font-semibold text-white shadow-lg shadow-emerald-950/20 transition-colors hover:bg-[var(--color-primary-hover)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-accent-soft)] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {deleteLoading
              ? t("deleteAccount.deleting")
              : t("deleteAccount.title")}
          </button>
        </form>
      </OverlayPopup>
      <OverlayPopup
        isOpen={showVerifyOverlay}
        onClose={closeVerifyOverlay}
        title={t("emailVerify.title")}
      >
        {verificationSent ? (
          <div className="space-y-5">
            <p role="status" className="text-sm leading-6 text-emerald-100">
              {t("emailVerify.sentMessage", { email: verifyEmail.trim() })}
            </p>
            <button
              type="button"
              onClick={() => {
                closeVerifyOverlay();
                navigate("/email-verify");
              }}
              className="w-full cursor-pointer rounded-xl bg-[var(--color-primary)] px-4 py-3 font-semibold text-white transition-colors hover:bg-[var(--color-primary-hover)]"
            >
              {t("emailVerify.enterCode")}
            </button>
          </div>
        ) : (
          <form onSubmit={handleVerifyOtp} className="space-y-5">
            <p className="text-sm leading-6 text-white/70">
              {t("emailVerify.sendPrompt")}
            </p>
            <div>
              <label
                htmlFor="verification-email"
                className="mb-2 block text-sm font-medium text-white/85"
              >
                {t("common.emailAddress")}
              </label>
              <input
                id="verification-email"
                type="email"
                value={verifyEmail}
                onChange={(e) => setVerifyEmail(e.target.value)}
                autoComplete="email"
                required
                disabled={verifyLoading}
                className="box-border w-full rounded-xl border border-white/15 bg-slate-950/20 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-white/40 focus:border-[var(--color-accent)]/70 focus:ring-2 focus:ring-emerald-300/20 disabled:opacity-60"
              />
            </div>
            <button
              type="submit"
              disabled={verifyLoading}
              className="w-full cursor-pointer rounded-xl bg-[var(--color-primary)] px-4 py-3 font-semibold text-white transition-colors hover:bg-[var(--color-primary-hover)] disabled:cursor-not-allowed disabled:opacity-60"
            >
              {verifyLoading
                ? t("emailVerify.sending")
                : t("emailVerify.sendButton")}
            </button>
          </form>
        )}
      </OverlayPopup>
    </div>
  );
};

export default UserDropdown;
