import React, { useContext, useState } from "react";
import { FaRegFaceSmileBeam } from "react-icons/fa6";
import { AppContent } from "../context/AppContext";
import { useNavigate } from "react-router-dom";

const Header = () => {
  const { userData, isLoggedIn } = useContext(AppContent);
  const [avatarError, setAvatarError] = useState(false);
  const navigate = useNavigate();

  const handleGetStarted = () => {
    if (!isLoggedIn) {
      navigate("/login");
    } else {
      navigate("/profile");
    }
  };

  return (
    <header className="relative z-10 flex flex-col items-center justify-center text-center px-6 py-20 max-w-2xl mx-auto">
      <h1 className="flex items-center gap-3 text-3xl sm:text-4xl font-bold text-white mb-3">
        Hey {userData ? userData?.name : "Developer"}
        {userData?.profilePic && !avatarError ? (
          <img
            src={userData?.profilePic}
            alt="User Avatar"
            className="w-10 h-10 rounded-full object-cover border-2 border-white/30"
            onError={() => setAvatarError(true)}
          />
        ) : (
          <FaRegFaceSmileBeam className="text-yellow-300" />
        )}
      </h1>
      <h2 className="text-xl sm:text-2xl font-medium text-blue-200 mb-4">
        Welcome to our app
      </h2>
      <p className="text-white/75 text-sm sm:text-base mb-8 leading-relaxed">
        Discover powerful features to help you build, manage, and grow your
        applications with ease. Let’s get you started on something amazing!
      </p>
      <button
        className="px-6 py-2.5 rounded-full bg-blue-600 hover:bg-blue-700 text-white font-semibold transition-colors cursor-pointer shadow-lg"
        onClick={handleGetStarted}
      >
        {isLoggedIn ? "Go to Profile" : "Get Started"}
      </button>
    </header>
  );
};

export default Header;
