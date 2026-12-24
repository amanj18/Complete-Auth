import * as yup from "yup";
import { t } from "./i18n";

export const otpSchema = yup.object().shape({
  otp: yup
    .array()
    .of(
      yup
        .string()
        .required(t("validation.required"))
        .matches(/^[0-9]$/, t("validation.otpDigit"))
    )
    .required(t("validation.otpRequired"))
    .min(6, t("validation.otpSixDigits"))
    .max(6, t("validation.otpExactlySixDigits"))
});

export const loginSchema = yup.object().shape({
  email: yup
    .string()
    .email(t("validation.emailFormat"))
    .required(t("validation.emailRequired")),
  password: yup
    .string()
    .required(t("validation.passwordRequired"))
    .min(6, t("validation.passwordMinLength"))
});

export const resetEmailSchema = yup.object().shape({
  email: yup
    .string()
    .email(t("validation.emailFormat"))
    .required(t("validation.emailRequired"))
});

export const resetPasswordSchema = yup.object().shape({
  newPassword: yup
    .string()
    .required(t("validation.newPasswordRequired"))
    .min(6, t("validation.passwordMinLength")),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref("newPassword")], t("validation.passwordsDoNotMatch"))
    .required(t("validation.confirmPasswordRequired"))
});

export const signupSchema = yup.object().shape({
  fullName: yup.string().required(t("validation.fullNameRequired")),
  email: yup
    .string()
    .email(t("validation.emailFormat"))
    .required(t("validation.emailRequired")),
  password: yup
    .string()
    .required(t("validation.passwordRequired"))
    .min(6, t("validation.passwordMinLength")),
  confirmPassword: yup
    .string()
    .oneOf([yup.ref("password")], t("validation.passwordsDoNotMatch"))
    .required(t("validation.confirmPasswordPrompt")),
});