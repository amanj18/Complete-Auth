import React from "react";
import { FaTimes } from "react-icons/fa";
import { t } from "../common/i18n";

interface OverlayPopupProps {
  isOpen: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title: string;
}

const OverlayPopup: React.FC<OverlayPopupProps> = ({
  isOpen,
  onClose,
  children,
  title,
}) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-[1000] flex items-center justify-center p-4">
      <div
        className="fixed inset-0 bg-slate-950/65 backdrop-blur-md"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-md rounded-[1.75rem] border border-white/20 bg-gradient-to-br from-[#164b63]/95 via-[#0d3b54]/90 to-[#082c42]/95 p-6 text-white shadow-2xl shadow-blue-950/40 backdrop-blur-2xl sm:p-7">
        <div className="mb-5 flex items-center justify-between">
          <h2 className="text-xl font-semibold tracking-tight">{title}</h2>
          <button
            type="button"
            aria-label={t("common.closeDialog")}
            className="flex h-9 w-9 cursor-pointer items-center justify-center rounded-full border border-white/10 bg-white/[0.06] text-white/70 transition-colors hover:bg-white/15 hover:text-white focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-200"
            onClick={onClose}
          >
            <FaTimes />
          </button>
        </div>

        <div>{children}</div>
      </div>
    </div>
  );
};

export default OverlayPopup;
