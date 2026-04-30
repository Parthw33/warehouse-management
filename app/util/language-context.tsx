'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { useRouter, usePathname } from 'next/navigation';
import { useSession } from 'next-auth/react';
import enTranslations from './languages/en';
import hiTranslations from './languages/hi';
import maTranslations from './languages/ma';

const en: Record<string, string> = enTranslations;
const hi: Record<string, string> = hiTranslations;
const ma: Record<string, string> = maTranslations;

interface LanguageContextType {
  currentLanguage: string;
  translations: Record<string, string>;
  changeLanguage: (lang: string) => void;
  t: (key: string, params?: Record<string, string>) => string;
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const { data: session, status } = useSession();
  const [currentLanguage, setCurrentLanguage] = useState('en');
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    // If user is logged in, use their preferredLanguage
    if (session?.user?.preferredLanguage) {
      setCurrentLanguage(session.user.preferredLanguage);
    } else if (status === 'unauthenticated' || !session?.user) {
      // If not logged in, use last guest choice from localStorage
      const savedLanguage = localStorage.getItem('language') || 'en';
      setCurrentLanguage(savedLanguage);
    }
  }, [session, status]);

  const changeLanguage = (lang: string) => {
    setCurrentLanguage(lang);
    // Only update localStorage if not logged in (guest)
    if (!session?.user) {
      localStorage.setItem('language', lang);
    }
    router.refresh();
  };

  const getTranslations = () => {
    switch (currentLanguage) {
      case 'hi':
        return hi;
      case 'ma':
        return ma;
      case 'en':
      default:
        return en;
    }
  };

  const t = (key: string, params?: Record<string, string>): string => {
    let translation = getTranslations()[key] || key;
    
    if (params) {
      Object.keys(params).forEach(param => {
        translation = translation.replace(new RegExp(`{${param}}`, 'g'), params[param]);
      });
    }
    
    return translation;
  };

  return (
    <LanguageContext.Provider
      value={{
        currentLanguage,
        translations: getTranslations(),
        changeLanguage,
        t,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (context === undefined) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return context;
}