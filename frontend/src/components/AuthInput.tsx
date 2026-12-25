import React, { useState } from "react";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { t } from "../common/i18n";

interface AuthInputProps {
  icon?: React.ComponentType<{ className?: string }>;
  type: string;
  placeholder?: string;
  error?: string;
  registerProps?: any;
}

const AuthInput: React.FC<AuthInputProps> = ({
  icon: Icon,
  type,
  placeholder,
  error,
  registerProps,
}) => {
  const [isVisible, setIsVisible] = useState(false);
  const isPasswordType = type === "password";

  return (
    <div className="mb-3">
      <div className="flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg bg-white/10 border border-white/20 focus-within:border-[var(--color-accent)] transition-colors">
        {Icon && <Icon className="text-white/70 shrink-0" />}
        <input
          type={isPasswordType ? (isVisible ? "text" : "password") : type}
          placeholder={placeholder}
          className="w-full bg-transparent text-white placeholder-white/50 outline-none text-sm"
          {...registerProps}
        />
        {isPasswordType && (
          <button
            type="button"
            aria-label={t(isVisible ? "common.hidePassword" : "common.showPassword")}
            className="shrink-0 cursor-pointer text-white/70 hover:text-white"
            onClick={() => setIsVisible(!isVisible)}
          >
            {isVisible ? <FaEyeSlash /> : <FaEye />}
          </button>
        )}
      </div>
      {error && <p className="text-red-400 text-xs mt-1">{error}</p>}
    </div>
  );
};

export default AuthInput;
