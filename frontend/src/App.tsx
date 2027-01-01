import { Routes, Route } from "react-router-dom";
import EmailVerify from "./pages/EmailVerify";
import ResetPassword from "./pages/ResetPassword";
import Home from "./pages/Home";
import Login from "./pages/Login";
import Signup from "./pages/Signup";
import { ToastContainer } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import { useContext } from "react";
import { AppContent } from "./context/AppContext";
import Loader from "./components/Loader";
import Profile from "./pages/Profile";
import Ping from "./pages/Ping";
import PingHistory from "./pages/PingHistory";
import { t } from "./common/i18n";

const App = () => {
  const { loading } = useContext(AppContent);
  return (
    <>
      {loading && <Loader />}
      <ToastContainer
        aria-label={t("notifications.label")}
        theme="dark"
        className="app-toast-container"
        toastClassName="app-toast"
        progressClassName="app-toast-progress"
      />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/ping" element={<Ping />} />
        <Route path="/ping-history" element={<PingHistory />} />
        <Route path="/email-verify" element={<EmailVerify />} />
        <Route path="/reset-password" element={<ResetPassword />} />
      </Routes>
    </>
  );
};

export default App;
