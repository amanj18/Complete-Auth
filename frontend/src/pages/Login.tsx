import React, { useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { FaEnvelope, FaLock } from "react-icons/fa";
import { AppContent } from "../context/AppContext";
import FloatAnimation from "../components/FloatAnimation";
import { toast } from "react-toastify";
import { loginUser } from "../api/auth.js";
import { t } from "../common/i18n";

import { useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { loginSchema } from "../common/formValidation";

// Reusable components
import AuthInput from "../components/AuthInput";
import Button from "../components/Button";
import GoogleAuthButton from "../components/GoogleAuthButton";
import Navbar from "../components/Navbar.jsx";

const Login = () => {
  const { backendUrl, setIsLoggedIn, getUserData } = useContext(AppContent);
  const navigate = useNavigate();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({
    resolver: yupResolver(loginSchema),
    defaultValues: {
      email: "",
      password: "",
    },
  });

  const onSubmit = async ({ email, password }) => {
    try {
      const { data } = await loginUser(backendUrl, { email, password });
      if (data.success) {
        setIsLoggedIn(true);
        await getUserData();
        toast.success(t("login.success"));
        navigate("/");
      } else {
        toast.error(data.message || t("login.failed"));
      }
    } catch (error) {
      toast.error(error.response?.data?.message || t("login.error"));
    }
  };

  return (
   <>
      <FloatAnimation />
      <Navbar />
      <div className="relative z-10 flex items-center justify-center min-h-[calc(100vh-80px)] px-4 py-8">
        <div className="w-full max-w-md rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-8 shadow-2xl">
          <h1 className="text-2xl font-bold text-white text-center mb-2">
            {t("login.title")}
          </h1>
          <p className="text-sm text-white/70 text-center mb-6">
            {t("login.subtitle")}
          </p>

          <form className="auth__form" onSubmit={handleSubmit(onSubmit)}>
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

            <div className="text-xs text-[var(--color-accent)] hover:text-[var(--color-accent-soft)] cursor-pointer text-right mb-4">
              <button
                type="button"
                onClick={() => navigate("/reset-password")}
              >
                {t("login.forgotPassword")}
              </button>
            </div>

            <Button
              text={isSubmitting ? t("common.signingIn") : t("common.login")}
              disabled={isSubmitting}
            />

            <GoogleAuthButton mode="login" />

            <p className="text-sm text-white/75 text-center mt-4">
              {t("login.noAccount")}{" "}
              <Link to="/signup" className="text-[var(--color-accent)] hover:text-[var(--color-accent-soft)] font-medium underline ml-1">
                {t("common.signup")}
              </Link>
            </p>
          </form>
        </div>
      </div>
    </>
  );
};

export default Login;
