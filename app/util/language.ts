

export const SUPPORTED_LANGUAGES = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिंदी' },
  { code: 'ma', label: 'मराठी' },
];

export function getLanguageLabel(code: string) {
  return SUPPORTED_LANGUAGES.find(l => l.code === code)?.label || code;
} 