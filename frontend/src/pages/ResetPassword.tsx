import React, { useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";

import { AppContent } from "../context/AppContext";
import {
  resetEmailSchema,
  otpSchema,
  resetPasswordSchema,
} from "../common/formValidation";
import {
  useSendResetOtpMutation,
  useResetPasswordMutation,
} from "../store/api/authApi";
import { t } from "../common/i18n";

import AuthInput from "../components/AuthInput";
import Button from "../components/Button";
import OtpInput from "../components/OtpInput";
import PassStrengthMeter from "../components/PassStrengthMeter";
import FloatAnimation from "../components/FloatAnimation";
import Navbar from "../components/Navbar";

const ResetPassword = () => {
  const navigate = useNavigate();
  const [sendResetOtp, { isLoading: sendingOtp }] = useSendResetOtpMutation();
  const [resetPassword, { isLoading: resettingPassword }] =
    useResetPasswordMutation();

  const [step, setStep] = useState(1);
  const [email, setEmail] = useState("");

  // Step 1 - Email
  const {
    register: emailRegister,
    handleSubmit: handleEmailSubmit,
    formState: { errors: emailErrors },
  } = useForm({
    resolver: yupResolver(resetEmailSchema),
  });

  // Step 2 - OTP
  const {
    handleSubmit: handleOtpSubmit,
    formState: { errors: otpErrors },
    control: otpControl,
    setValue: setOtpValue,
    watch,
  } = useForm({
    resolver: yupResolver(otpSchema),
    defaultValues: { otp: new Array(6).fill("") },
  });

  // Step 3 - Password
  const {
    register: passwordRegister,
    handleSubmit: handlePasswordSubmit,
    formState: { errors: passwordErrors },
    watch: watchPassword,
  } = useForm({
    resolver: yupResolver(resetPasswordSchema),
  });

  const passwordValue = watchPassword("newPassword");

  const handleSendOtp = async (data) => {
    try {
      const res = await sendResetOtp(data.email).unwrap();
      if (!res.success) {
        return toast.error(res.message || t("resetPassword.sendOtpFailed"));
      }
      toast.success(res.message || t("resetPassword.otpSent"));
      setEmail(data.email);
      setStep(2);
    } catch (error) {
      toast.error(error?.data?.message || t("resetPassword.sendOtpError"));
    }
  };

  const handleVerifyOtp = (data) => {
    const code = data.otp.join("");
    if (code.length !== 6) {
      toast.error(t("resetPassword.invalidOtp"));
      return;
    }
    setStep(3);
  };

  const handleResetPassword = async (data) => {
    try {
      const code = watch("otp").join("");
      const payload = {
        email,
        otp: code,
        newPassword: data.newPassword,
        confirmNewPassword: data.confirmPassword,
      };

      const res = await resetPassword(payload).unwrap();
      if (res.success) {
        toast.success(res.message || t("resetPassword.success"));
        navigate("/login");
      } else {
        toast.error(res.message || t("resetPassword.failed"));
      }
    } catch (error) {
      toast.error(error?.data?.message || t("resetPassword.error"));
    }
  };

  return (
    <>
      <FloatAnimation />
      <Navbar />
      <div className="relative z-10 flex items-center justify-center min-h-[calc(100vh-80px)] px-4 py-8">
        <div className="w-full max-w-md rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-8 shadow-2xl">
          <h1 className="text-2xl font-bold text-white text-center mb-2">
            {t("resetPassword.title")}
          </h1>
          <p className="text-sm text-white/70 text-center mb-6">
            {t("resetPassword.subtitle")}
          </p>

          {step === 1 && (
            <form onSubmit={handleEmailSubmit(handleSendOtp)}>
              <AuthInput
                type="email"
                placeholder={t("resetPassword.enterEmail")}
                registerProps={emailRegister("email")}
                error={emailErrors.email?.message}
              />
              <Button
                text={
                  sendingOtp ? t("resetPassword.sendingOtp") : t("common.sendOtp")
                }
                disabled={sendingOtp}
              />
            </form>
          )}

          {step === 2 && (
            <form onSubmit={handleOtpSubmit(handleVerifyOtp)}>
              <OtpInput
                control={otpControl}
                setValue={setOtpValue}
                name="otp"
                error={otpErrors.otp?.message}
              />
              <Button text={t("common.continue")} />
            </form>
          )}

          {step === 3 && (
            <form onSubmit={handlePasswordSubmit(handleResetPassword)}>
              <AuthInput
                type="password"
                placeholder={t("common.newPassword")}
                registerProps={passwordRegister("newPassword")}
                error={passwordErrors.newPassword?.message}
              />

              <PassStrengthMeter password={passwordValue} />

              <AuthInput
                type="password"
                placeholder={t("common.confirmPassword")}
                registerProps={passwordRegister("confirmPassword")}
                error={passwordErrors.confirmPassword?.message}
              />
              <Button
                text={
                  resettingPassword
                    ? t("resetPassword.resetting")
                    : t("common.resetPassword")
                }
                disabled={resettingPassword}
              />
            </form>
          )}
        </div>
      </div>
    </>
  );
};

export default ResetPassword;
