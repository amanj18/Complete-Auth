import React, { useContext, useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { AppContent } from "../context/AppContext";
import { googleAuthUser } from "../api/auth";

declare global {
  interface Window {
    google?: {
      accounts: {
        id: {
          initialize: (config: {
            client_id: string;
            callback: (response: { credential?: string }) => void;
          }) => void;
          renderButton: (
            parent: HTMLElement,
            options: {
              theme?: "outline" | "filled_blue" | "filled_black";
              size?: "large" | "medium" | "small";
              text?: "signin_with" | "signup_with" | "continue_with" | "signin";
              shape?: "rectangular" | "pill" | "circle" | "square";
              width?: number;
            }
          ) => void;
        };
      };
    };
  }
}

interface GoogleAuthButtonProps {
  mode: "login" | "signup";
}

const GoogleAuthButton: React.FC<GoogleAuthButtonProps> = ({ mode }) => {
  const { backendUrl, setIsLoggedIn, getUserData } = useContext(AppContent);
  const navigate = useNavigate();
  const buttonContainerRef = useRef<HTMLDivElement | null>(null);
  const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;

  useEffect(() => {
    if (!clientId || !buttonContainerRef.current) return;

    const handleCredentialResponse = async (response: {
      credential?: string;
    }) => {
      if (!response.credential) {
        toast.error("Google sign-in failed. No credential received.");
        return;
      }

      try {
        const { data } = await googleAuthUser(backendUrl, response.credential);
        if (data.success) {
          setIsLoggedIn(true);
          await getUserData();
          toast.success(
            mode === "signup"
              ? "Signed up with Google successfully!"
              : "Logged in with Google successfully!"
          );
          navigate("/");
        } else {
          toast.error(data.message || "Google authentication failed.");
        }
      } catch (error: any) {
        toast.error(
          error.response?.data?.message || "Google authentication failed."
        );
      }
    };

    const initializeGoogleButton = () => {
      if (!window.google?.accounts?.id || !buttonContainerRef.current) {
        return false;
      }

      buttonContainerRef.current.innerHTML = "";
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: handleCredentialResponse,
      });

      window.google.accounts.id.renderButton(buttonContainerRef.current, {
        theme: "outline",
        size: "large",
        text: mode === "signup" ? "signup_with" : "continue_with",
        shape: "rectangular",
        width: 320,
      });
      return true;
    };

    if (initializeGoogleButton()) return;

    const timer = window.setInterval(() => {
      if (initializeGoogleButton()) {
        window.clearInterval(timer);
      }
    }, 200);

    return () => window.clearInterval(timer);
  }, [backendUrl, clientId, getUserData, mode, navigate, setIsLoggedIn]);

  return (
    <div className="mt-4">
      <div className="flex items-center gap-3 my-4">
        <div className="flex-1 h-px bg-white/20" />
        <span className="text-xs uppercase tracking-wider text-white/60">or</span>
        <div className="flex-1 h-px bg-white/20" />
      </div>

      {clientId ? (
        <div className="flex justify-center">
          <div ref={buttonContainerRef} className="w-full flex justify-center" />
        </div>
      ) : (
        <button
          type="button"
          onClick={() =>
            toast.info("Set VITE_GOOGLE_CLIENT_ID in frontend/.env to enable Google login.")
          }
          className="w-full flex items-center justify-center gap-2 rounded-lg border border-white/25 bg-white/10 hover:bg-white/20 text-white text-sm font-medium py-2.5 px-4 transition"
        >
          <span>{mode === "signup" ? "Sign up with Google" : "Continue with Google"}</span>
        </button>
      )}
    </div>
  );
};

export default GoogleAuthButton;
