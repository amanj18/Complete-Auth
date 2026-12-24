import React from "react";

const Loader = () => {
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-black/60 backdrop-blur-sm">
      <div className="w-12 h-12 rounded-full border-4 border-white/20 border-t-blue-500 animate-spin" />
    </div>
  );
};

export default Loader;
