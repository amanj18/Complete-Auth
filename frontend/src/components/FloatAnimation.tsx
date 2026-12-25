import React from "react";

const FloatAnimation = () => {
  return (
    <div className="fixed inset-0 overflow-hidden pointer-events-none z-0">
      <div className="ambient-glow absolute -top-24 -left-24 w-72 h-72 rounded-full bg-emerald-500/10 blur-3xl animate-pulse" />
      <div className="ambient-glow absolute top-1/2 -right-24 w-80 h-80 rounded-full bg-cyan-400/10 blur-3xl animate-pulse" />
      <div className="ambient-glow absolute -bottom-24 left-1/3 w-72 h-72 rounded-full bg-indigo-500/10 blur-3xl animate-pulse" />
    </div>
  );
};

export default FloatAnimation;
