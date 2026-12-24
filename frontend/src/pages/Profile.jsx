import { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import Button from "../components/Button";
import { AppContent } from "../context/AppContext";
import { useEditProfileMutation } from "../store/api/authApi";
import "../styles/Auth.css"; 
import "../styles/Profile.css"; 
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
      <div className="auth">
        <div className="auth__container">
          <h1 className="auth__title">Edit Profile</h1>

          <form onSubmit={handleSubmit} className="auth__form">
            {/* Full Name */}
            <div className="auth__field">
              <input
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Enter your full name (optional)"
              />
            </div>

            {/* Gender */}
            <div className="auth__field auth__field--radio-group">
              <label className="auth__label">Gender</label>
              <div className="auth__radio-options">
                <label className="auth__radio-label">
                  <input
                    type="radio"
                    className="auth__radio-input"
                    value="male"
                    checked={gender === "male"}
                    onChange={(e) => setGender(e.target.value)}
                  />
                  Male
                </label>
                <label className="auth__radio-label">
                  <input
                    type="radio"
                    className="auth__radio-input"
                    value="female"
                    checked={gender === "female"}
                    onChange={(e) => setGender(e.target.value)}
                  />
                  Female
                </label>
                <label className="auth__radio-label">
                  <input
                    type="radio"
                    className="auth__radio-input"
                    value="other"
                    checked={gender === "other"}
                    onChange={(e) => setGender(e.target.value)}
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
            className="auth__toggle"
            style={{ marginTop: "1rem", cursor: "pointer", textAlign: "center" }}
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
