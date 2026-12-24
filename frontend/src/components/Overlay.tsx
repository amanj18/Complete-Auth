import React from "react";
import { FaTimes } from "react-icons/fa";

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
        className="fixed inset-0 bg-black/60 backdrop-blur-sm"
        onClick={onClose}
      />

      <div className="relative z-10 w-full max-w-md rounded-2xl bg-[#0d3b54] border border-white/15 p-6 shadow-2xl text-white">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold">{title}</h2>
          <button
            className="text-white/70 hover:text-white cursor-pointer"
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
