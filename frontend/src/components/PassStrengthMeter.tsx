import React from "react";
import { t } from "../common/i18n";

const getPasswordStrength = (password: string) => {
  if (!password) return 0;
  let score = 0;
  if (password.length >= 6) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^a-zA-Z0-9]/.test(password)) score++;
  return score >= 4 ? 3 : score >= 2 ? 2 : 1;
};

const PasswordStrengthMeter = ({ password }: { password: string }) => {
  const level = getPasswordStrength(password);
  if (!password) return null;

  const labels = [
    t("passwordStrength.weak"),
    t("passwordStrength.medium"),
    t("passwordStrength.strong"),
  ];
  const colors = ["#e74c3c", "#f39c12", "#2ecc71"];

  return (
    <div className="flex items-center gap-2 mb-3">
      <div className="flex flex-1 gap-1.5">
        {[1, 2, 3].map((bar) => (
          <div
            key={bar}
            className="h-1.5 flex-1 rounded-full transition-colors"
            style={{
              backgroundColor:
                level >= bar ? colors[bar - 1] : "rgba(255,255,255,0.2)",
            }}
          />
        ))}
      </div>
      <span className="text-xs text-white/80 font-medium">
        {labels[level - 1]}
      </span>
    </div>
  );
};

export default PasswordStrengthMeter;
