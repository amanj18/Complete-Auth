import React from "react";
import { t } from "../common/i18n";

const SelectInput = ({ registerProps, error }) => {
  return (
    <div className="auth__field--radio-group">
      <label className="auth__label">{t("profile.gender")}</label>
      <div className="auth__radio-options">
        <label className="auth__radio-label">
          <input
            type="radio"
            value="male"
            {...registerProps}
            className="auth__radio-input"
          />
          {t("profile.genderMale")}
        </label>
        <label className="auth__radio-label">
          <input
            type="radio"
            value="female"
            {...registerProps}
            className="auth__radio-input"
          />
          {t("profile.genderFemale")}
        </label>
        <label className="auth__radio-label">
          <input
            type="radio"
            value="other"
            {...registerProps}
            className="auth__radio-input"
          />
          {t("profile.genderOther")}
        </label>
      </div>
      {error && <p className="auth__error">{error}</p>}
    </div>
  );
};

export default SelectInput;
