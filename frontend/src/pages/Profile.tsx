import { useState, useEffect, useContext } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { FaArrowLeft, FaArrowRight, FaCheckCircle } from "react-icons/fa";
import { AppContent } from "../context/AppContext";
import { t } from "../common/i18n";
import { useEditProfileMutation } from "../store/api/authApi";
import FloatAnimation from "../components/FloatAnimation";
import Navbar from "../components/Navbar";

const GENDER_OPTIONS = [
  { value: "male", labelKey: "profile.genderMale" },
  { value: "female", labelKey: "profile.genderFemale" },
  { value: "other", labelKey: "profile.genderOther" },
] as const;

const Profile = () => {
  const { userData, getUserData } = useContext(AppContent);
  const navigate = useNavigate();
  const [editProfile, { isLoading: loading }] = useEditProfileMutation();
  const [fullName, setFullName] = useState("");
  const [gender, setGender] = useState("");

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
        toast.success(data.message || t("profile.updated"));
        await getUserData();
        navigate("/");
      } else {
        toast.error(data.message || t("profile.updateFailed"));
      }
    } catch (error) {
      toast.error(error?.data?.message || t("profile.updateError"));
    }
  };

  return (
    <>
      <FloatAnimation />
      <Navbar />
      <main className="relative z-10 flex min-h-[calc(100vh-72px)] items-center justify-center px-5 py-10 sm:px-8 lg:py-14">
        <section className="w-full max-w-2xl rounded-[2rem] border border-white/15 bg-white/[0.08] p-6 shadow-2xl shadow-slate-950/20 backdrop-blur-2xl sm:p-9">
          <div className="mb-8">
            <div className="mb-6 flex items-center justify-between gap-4">
              <p className="text-sm font-medium text-[var(--color-accent-soft)]">
                {t("profile.settings")}
              </p>
              <button
                type="button"
                onClick={() => navigate("/")}
                className="inline-flex cursor-pointer items-center gap-2 text-sm font-medium text-sky-100/70 transition-colors hover:text-white focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white/70"
              >
                <FaArrowLeft />
                {t("profile.backHome")}
              </button>
            </div>
            <div>
              <h2 className="mt-2 text-2xl font-bold text-white sm:text-3xl">
                {t("profile.editDetails")}
              </h2>
              <p className="mt-2 text-sm leading-6 text-sky-100/60">
                {t("profile.description")}
              </p>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-7">
            <div>
              <label
                htmlFor="profile-full-name"
                className="mb-2 block text-sm font-medium text-white/85"
              >
                {t("profile.fullName")}{" "}
                <span className="font-normal text-white/45">
                  {t("profile.optional")}
                </span>
              </label>
              <input
                id="profile-full-name"
                type="text"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder={t("profile.enterFullName")}
                autoComplete="name"
                className="box-border w-full rounded-xl border border-white/15 bg-slate-950/20 px-4 py-3.5 text-sm text-white outline-none transition placeholder:text-white/35 focus:border-[var(--color-accent)]/70 focus:ring-2 focus:ring-emerald-300/20"
              />
            </div>

            <fieldset aria-required="true">
              <legend className="mb-3 text-sm font-medium text-white/85">
                {t("profile.gender")}
                <span
                  aria-hidden="true"
                  className="ml-1.5 text-base font-semibold text-rose-300"
                >
                  *
                </span>
              </legend>
              <div className="grid grid-cols-3 gap-2.5">
                {GENDER_OPTIONS.map(({ value, labelKey }) => {
                  const selected = gender === value;
                  return (
                    <label
                      key={value}
                      className={`flex cursor-pointer items-center justify-center gap-2 rounded-xl border px-2 py-3.5 text-sm capitalize transition-colors focus-within:ring-2 focus-within:ring-blue-300/40 ${
                        selected
                          ? "border-emerald-200/70 bg-emerald-400/20 text-white shadow-sm shadow-emerald-950/20 ring-1 ring-emerald-200/30"
                          : "border-white/15 bg-slate-950/15 text-sky-100/70 hover:bg-white/[0.07]"
                      }`}
                    >
                      <input
                        type="radio"
                        name="gender"
                        value={value}
                        checked={selected}
                        required
                        onChange={(e) => setGender(e.target.value)}
                        className="sr-only"
                      />
                      {t(labelKey)}
                      {selected && (
                        <FaCheckCircle
                          aria-hidden="true"
                          className="text-[var(--color-accent-soft)]"
                        />
                      )}
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <div className="flex justify-end border-t border-white/10 pt-6">
              <button
                type="submit"
                disabled={loading}
                className="group inline-flex min-h-12 w-full cursor-pointer items-center justify-center gap-2.5 rounded-full bg-[var(--color-primary)] px-6 font-semibold text-white shadow-lg shadow-emerald-950/25 transition duration-300 hover:-translate-y-0.5 hover:bg-[var(--color-primary-hover)] focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[var(--color-accent-soft)] disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0 sm:w-auto"
              >
                {loading ? t("profile.savingChanges") : t("profile.saveChanges")}
                {!loading && (
                  <FaArrowRight className="transition-transform duration-300 group-hover:translate-x-1" />
                )}
              </button>
            </div>
          </form>
        </section>
      </main>
    </>
  );
};

export default Profile;
