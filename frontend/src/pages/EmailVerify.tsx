import React, { useContext, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";

import { AppContent } from "../context/AppContext";
import { verifyEmailOtp } from "../api/auth";
import { otpSchema } from "../common/formValidation";
import { t } from "../common/i18n";

// Reusable components
import Button from "../components/Button";
import OtpInputGroup from "../components/OtpInput";
import FloatAnimation from "../components/FloatAnimation";
import Navbar from "../components/Navbar";

const EmailVerify = () => {
  const navigate = useNavigate();
  const { backendUrl, userData, getUserData, isLoggedIn } =
    useContext(AppContent);

  const {
    handleSubmit,
    control,
    setValue,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(otpSchema),
    defaultValues: { otp: new Array(6).fill("") },
  });

  useEffect(() => {
    if (isLoggedIn && userData?.isAccountVerified) {
      navigate("/");
    }
  }, [userData, isLoggedIn]);

  const onSubmit = async ({ otp }) => {
    try {
      const otpCode = otp.join("");
      const { data } = await verifyEmailOtp(backendUrl, otpCode);
      if (data.success) {
        toast.success(data.message || t("emailVerify.success"));
        getUserData();
        navigate("/");
      } else {
        toast.error(data.message || t("emailVerify.failed"));
      }
    } catch (error) {
      toast.error(error.message || t("emailVerify.error"));
    }
  };

  return (
    <>
      <FloatAnimation />
      <Navbar />
      <div className="relative z-10 flex items-center justify-center min-h-[calc(100vh-80px)] px-4 py-8">
        <div className="w-full max-w-md rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-8 shadow-2xl text-center">
          <h1 className="text-2xl font-bold text-white mb-2">
            {t("emailVerify.title")}
          </h1>
          <p className="text-sm text-white/70 mb-6">
            {t("emailVerify.subtitle")}
          </p>

          <form onSubmit={handleSubmit(onSubmit)}>
            <OtpInputGroup
              control={control}
              setValue={setValue}
              name="otp"
              error={errors.otp?.message}
            />
            <Button
              text={
                isSubmitting
                  ? t("emailVerify.verifying")
                  : t("common.verifyEmail")
              }
              disabled={isSubmitting}
            />
          </form>
        </div>
      </div>
    </>
  );
};

export default EmailVerify;
