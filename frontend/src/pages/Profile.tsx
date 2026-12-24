import { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Button from "../components/Button";
import { AppContent } from "../context/AppContext";
import { useEditProfileMutation } from "../store/api/authApi";
import FloatAnimation from "../components/FloatAnimation";
import Navbar from "../components/Navbar";

const Profile = () => {
  const { userData, getUserData } = useContext(AppContent);
  const navigate = useNavigate();
  const [editProfile, { isLoading: loading }] = useEditProfileMutation();
  const [fullName, setFullName] = useState("");
  const [gender, setGender] = useState("");

  // Load current user data into form
  useEffect(() => {
    if (userData) {
      setFullName(userData.name || userData.fullName || "");
      setGender(userData.gender || "");
    }
  }, [userData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      const data = await editProfile({ fullName, gender }).unwrap();
      if (data.success) {
        toast.success(data.message || "Profile updated successfully");
        await getUserData();
        navigate("/");
      } else {
        toast.error(data.message || "Failed to update profile");
      }
    } catch (error) {
      toast.error(error?.data?.message || "Error updating profile");
    }
  };

  return (
    <>
      <FloatAnimation />
      <Navbar />
      <div className="relative z-10 flex items-center justify-center min-h-[calc(100vh-80px)] px-4 py-8">
        <div className="w-full max-w-md rounded-2xl bg-white/10 backdrop-blur-md border border-white/15 p-8 shadow-2xl">
          <h1 className="text-2xl font-bold text-white text-center mb-6">
            Edit Profile
          </h1>

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Full Name */}
            <div>
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name (optional)"
                className="w-full px-3.5 py-2.5 rounded-lg bg-white/10 border border-white/20 text-white placeholder-white/50 outline-none focus:border-blue-400 text-sm"
              />
            </div>

            {/* Gender */}
            <div className="p-3.5 rounded-lg bg-white/5 border border-white/15">
              <label className="block text-sm font-medium text-white/80 mb-2">
                Gender
              </label>
              <div className="flex items-center justify-around text-sm text-white">
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    value="male"
                    checked={gender === "male"}
                    onChange={(e) => setGender(e.target.value)}
                    className="accent-blue-500"
                  />
                  Male
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    value="female"
                    checked={gender === "female"}
                    onChange={(e) => setGender(e.target.value)}
                    className="accent-blue-500"
                  />
                  Female
                </label>
                <label className="flex items-center gap-1.5 cursor-pointer">
                  <input
                    type="radio"
                    value="other"
                    checked={gender === "other"}
                    onChange={(e) => setGender(e.target.value)}
                    className="accent-blue-500"
                  />
                  Other
                </label>
              </div>
            </div>

            <Button
              text={loading ? "Updating..." : "Update Profile"}
              disabled={loading}
            />
          </form>
          <p
            className="mt-4 text-sm text-blue-300 hover:text-blue-200 cursor-pointer text-center"
            onClick={() => navigate("/")}
          >
            Back to Home
          </p>
        </div>
      </div>
    </>
  );
};

export default Profile;
