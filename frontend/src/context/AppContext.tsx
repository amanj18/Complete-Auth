import { createContext, useState, useEffect, ReactNode } from "react";
import axios from "axios";
import { toast } from "react-toastify";
import { fetchWithLoading } from "../common/fetchWithLoading";
import { t } from "../common/i18n";
import { AppContextType, UserData } from "../types";

export const AppContent = createContext<AppContextType>({} as AppContextType);

export const AppContextProvider = ({ children }: { children: ReactNode }) => {
  axios.defaults.withCredentials = true; // Ensure cookies are sent with requests

  const backendUrl =
    import.meta.env.VITE_API_BACKEND_URL_1 || "http://localhost:5000";
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userData, setUserData] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);

  const getAuthState = async () => {
    setLoading(true); // ✅ show loader before fetch
    try {
      const { data } = await fetchWithLoading(
        () => axios.get(`${backendUrl}/api/auth/is-auth`,{ withCredentials: true }),
        setLoading
      );
      if (data.success) {
        setIsLoggedIn(true);
        await getUserData(); // fetch user data after login
      } else {
        setIsLoggedIn(false);
      }
    } catch (error) {
      setIsLoggedIn(false);
      console.error("Auth check failed:", error);
    } finally {
      setLoading(false); // ✅ hide loader after all done
    }
  };

  const getUserData = async () => {
    try {
      const { data } = await await fetchWithLoading(
      () => axios.get(`${backendUrl}/api/user/data`, { withCredentials: true }),
      setLoading
    );
      if (data.success) {
        setUserData(data.userData);
      } else {
        toast.error(data.message || t("user.fetchFailed"));
      }
    } catch (error) {
      toast.error(error.message);
    }
  };

  useEffect(() => {
    getAuthState(); // Check authentication state on initial load
  }, []);

  const contextValue = {
    backendUrl,
    isLoggedIn,
    setIsLoggedIn,
    userData,
    setUserData,
    getUserData,
    loading,
    setLoading,
  };

  return (
    <AppContent.Provider value={contextValue}>{children}</AppContent.Provider>
  );
};
