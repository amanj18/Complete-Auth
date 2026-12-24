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
import { TEXT } from "../config/constant";

import AuthInput from "../components/AuthInput";
import Button from "../components/Button";
import OtpInput from "../components/OtpInput";
import PassStrengthMeter from "../components/PassStrengthMeter";
import FloatAnimation from "../components/FloatAnimation";
import Navbar from "../components/Navbar";

const ResetPassword = () => {
  const navigate = useNavigate();
  const [sendResetOtp] = useSendResetOtpMutation();
  const [resetPassword] = useResetPasswordMutation();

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
      if (!res.success) return toast.error(res.message || "Failed to send OTP");
      toast.success(res.message || "OTP sent successfully");
      setEmail(data.email);
      setStep(2);
    } catch (error) {
      toast.error(error?.data?.message || "Error sending OTP");
    }
  };

  const handleVerifyOtp = (data) => {
    const code = data.otp.join("");
    if (code.length !== 6) {
      toast.error("Please enter a valid 6-digit OTP");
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
        toast.success(res.message || "Password reset successfully");
        navigate("/login");
      } else {
        toast.error(res.message || "Failed to reset password");
      }
    } catch (error) {
      toast.error(error?.data?.message || "Reset failed");
    }
  };

  return (
    <>
      <FloatAnimation />
      <Navbar />
      <div className="relative z-10 flex items-center justify-center min-h-[calc(100vh-80px)] px-4 py-8">
        <div className="w-full max-w-md rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-8 shadow-2xl">
          <h1 className="text-2xl font-bold text-white text-center mb-2">{TEXT.RESET_PASSWORD_TITLE}</h1>
          <p className="text-sm text-white/70 text-center mb-6">{TEXT.RESET_PASSWORD_SUBTITLE}</p>

          {step === 1 && (
            <form onSubmit={handleEmailSubmit(handleSendOtp)}>
              <AuthInput
                type="email"
                placeholder="Enter your email"
                registerProps={emailRegister("email")}
                error={emailErrors.email?.message}
              />
              <Button text={TEXT.SEND_OTP} />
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
              <Button text={TEXT.CONTINUE} />
            </form>
          )}

          {step === 3 && (
            <form onSubmit={handlePasswordSubmit(handleResetPassword)}>
              <AuthInput
                type="password"
                placeholder="New Password"
                registerProps={passwordRegister("newPassword")}
                error={passwordErrors.newPassword?.message}
              />

              <PassStrengthMeter password={passwordValue} />

              <AuthInput
                type="password"
                placeholder="Confirm Password"
                registerProps={passwordRegister("confirmPassword")}
                error={passwordErrors.confirmPassword?.message}
              />
              <Button text={TEXT.RESET_PASSWORD} />
            </form>
          )}
        </div>
      </div>
    </>
  );
};

export default ResetPassword;
