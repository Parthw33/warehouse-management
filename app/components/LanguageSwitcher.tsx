"use client";
import React from "react";

interface LanguageSwitcherProps {
  currentLanguage: string;
  onLanguageChange: (lang: string) => void;
}

const languages = [
  { code: "en", label: "English" },
  { code: "hi", label: "Hindi" },
  { code: "mr", label: "Marathi" },
];

const LanguageSwitcher: React.FC<LanguageSwitcherProps> = ({ currentLanguage, onLanguageChange }) => {
  return (
    <select
      onChange={e => onLanguageChange(e.target.value)}
      value={currentLanguage}
      style={{ minWidth: 80, textAlign: 'center' }} // Center the selected value
    >
      {languages.map((lang) => (
        <option key={lang.code} value={lang.code} style={{ textAlign: 'center' }}>
          {lang.label}
        </option>
      ))}
    </select>
  );
};

export default LanguageSwitcher; 