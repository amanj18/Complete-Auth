import React, { useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { FaUser, FaEnvelope, FaLock } from "react-icons/fa";

import { AppContent } from "../context/AppContext";
import FloatAnimation from "../components/FloatAnimation";
import { toast } from "react-toastify";
import { signupUser } from "../api/auth";
import { t } from "../common/i18n";

import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { signupSchema } from "../common/formValidation";

import AuthInput from "../components/AuthInput";
import AuthButton from "../components/Button";
import GoogleAuthButton from "../components/GoogleAuthButton";
import PasswordStrengthMeter from "../components/PassStrengthMeter";
import Navbar from "../components/Navbar";

const Signup = () => {
  const { backendUrl, setIsLoggedIn, getUserData } = useContext(AppContent);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    watch,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(signupSchema),
    defaultValues: {
      fullName: "",
      email: "",
      password: "",
      confirmPassword: "",
    },
  });

  const passwordValue = watch("password");

  const onSubmit = async ({
    fullName,
    email,
    password,
    confirmPassword,
    gender,
  }) => {
    try {
      const { data } = await signupUser(backendUrl, {
        fullName,
        email,
        password,
        confirmPassword,
        gender,
      });
      if (data.success) {
        setIsLoggedIn(true);
        await getUserData();
        toast.success(t("signup.success"));
        navigate("/");
      } else {
        toast.error(data.message || t("signup.failed"));
      }
    } catch (error) {
      toast.error(error.response?.data?.message || t("signup.error"));
    }
  };

  return (
    <>
      <FloatAnimation />
      <Navbar />
      <div className="relative z-10 flex items-center justify-center min-h-[calc(100vh-80px)] px-4 py-8">
        <div className="w-full max-w-md rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-8 shadow-2xl">
          <h1 className="text-2xl font-bold text-white text-center mb-2">
            {t("signup.title")}
          </h1>
          <p className="text-sm text-white/70 text-center mb-6">
            {t("signup.subtitle")}
          </p>

          <form className="auth__form" onSubmit={handleSubmit(onSubmit)}>
            <AuthInput
              icon={FaUser}
              type="text"
              placeholder={t("common.fullName")}
              registerProps={register("fullName")}
              error={errors.fullName?.message}
            />

            <AuthInput
              icon={FaEnvelope}
              type="email"
              placeholder={t("common.emailAddress")}
              registerProps={register("email")}
              error={errors.email?.message}
            />

            <AuthInput
              icon={FaLock}
              type="password"
              placeholder={t("common.password")}
              registerProps={register("password")}
              error={errors.password?.message}
            />

            <PasswordStrengthMeter password={passwordValue} />

            <AuthInput
              icon={FaLock}
              type="password"
              placeholder={t("common.confirmPassword")}
              registerProps={register("confirmPassword")}
              error={errors.confirmPassword?.message}
            />

            <AuthButton
              text={
                isSubmitting ? t("common.signingUp") : t("common.signup")
              }
              disabled={isSubmitting}
            />

            <GoogleAuthButton mode="signup" />

            <p className="text-sm text-white/75 text-center mt-4">
              {t("signup.haveAccount")}{" "}
              <Link to="/login" className="text-[var(--color-accent)] hover:text-[var(--color-accent-soft)] font-medium underline ml-1">
                {t("common.login")}
              </Link>
            </p>
          </form>
        </div>
      </div>
    </>
  );
};

export default Signup;
