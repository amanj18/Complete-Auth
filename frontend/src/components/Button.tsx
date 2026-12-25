import React from "react";

interface ButtonProps {
  onClick?: () => void;
  text: string;
  type?: "button" | "submit" | "reset";
  disabled?: boolean;
}

const Button: React.FC<ButtonProps> = ({
  onClick,
  text,
  type = "submit",
  disabled = false,
}) => {
  return (
    <button
      onClick={onClick}
      type={type}
      disabled={disabled}
      className="w-full py-2.5 px-4 rounded-lg bg-[var(--color-primary-dark)] hover:bg-[var(--color-primary)] disabled:cursor-not-allowed disabled:opacity-50 text-white font-semibold transition-colors cursor-pointer"
    >
      {text}
    </button>
  );
};

export default Button;
