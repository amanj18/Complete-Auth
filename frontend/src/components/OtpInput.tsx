import React, { useRef, useState, useEffect } from "react";
import { Controller } from "react-hook-form";
import {
  handleOtpChange,
  handleOtpKeyDown,
  handleOtpPaste,
} from "../common/otpHelper";
import { t } from "../common/i18n";

const OtpInputGroup = ({ control, setValue, name = "otp", error }) => {
  const inputRefs = useRef([]);
  const [otp, setOtp] = useState(new Array(6).fill(""));

  // Sync internal OTP state with react-hook-form
  useEffect(() => {
    setValue(name, otp);
  }, [otp, name, setValue]);

  return (
    <>
      <div
        className="flex justify-center gap-2 my-4"
        onPaste={(e) => handleOtpPaste(e, setOtp, inputRefs)}
      >
        {otp.map((_, index) => (
          <Controller
            key={index}
            name={`${name}[${index}]`}
            control={control}
            render={({ field }) => (
              <input
                {...field}
                type="text"
                aria-label={t("otp.digitLabel", { number: index + 1 })}
                inputMode="numeric"
                maxLength={1}
                ref={(el) => {
                  inputRefs.current[index] = el;
                }}
                value={field.value}
                onChange={(e) =>
                  handleOtpChange(e, index, otp, (val) => {
                    setOtp(val);
                    setValue(name, val);
                  }, inputRefs)
                }
                onKeyDown={(e) =>
                  handleOtpKeyDown(e, index, otp, (val) => {
                    setOtp(val);
                    setValue(name, val);
                  }, inputRefs)
                }
                className="w-10 h-12 text-center text-lg font-bold rounded-lg bg-black/30 text-white border border-white/25 focus:border-[var(--color-accent)] focus:outline-none"
              />
            )}
          />
        ))}
      </div>
      {error && <p className="text-red-400 text-xs mt-1 text-center">{error}</p>}
    </>
  );
};

export default OtpInputGroup;
