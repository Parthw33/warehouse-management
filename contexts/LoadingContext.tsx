'use client';

import React, { createContext, useContext, useState, useCallback, ReactNode } from 'react';
import { GlobalLoader } from '@/components/ui/global-loader';

interface LoadingContextType {
  isLoading: boolean;
  message: string;
  showLoader: (message?: string) => void;
  hideLoader: () => void;
  setLoading: (loading: boolean, message?: string) => void;
}

const LoadingContext = createContext<LoadingContextType | undefined>(undefined);

export function LoadingProvider({ children }: { children: ReactNode }) {
  const [isLoading, setIsLoading] = useState(false);
  const [message, setMessage] = useState('Loading...');

  const showLoader = useCallback((msg?: string) => {
    setMessage(msg || 'Loading...');
    setIsLoading(true);
  }, []);

  const hideLoader = useCallback(() => {
    setIsLoading(false);
    // Reset message after animation completes
    setTimeout(() => setMessage('Loading...'), 300);
  }, []);

  const setLoading = useCallback(
    (loading: boolean, msg?: string) => {
      if (loading) {
        showLoader(msg);
      } else {
        hideLoader();
      }
    },
    [showLoader, hideLoader]
  );

  return (
    <LoadingContext.Provider
      value={{
        isLoading,
        message,
        showLoader,
        hideLoader,
        setLoading,
      }}
    >
      {children}
      <GlobalLoader isLoading={isLoading} message={message} variant="fullscreen" />
    </LoadingContext.Provider>
  );
}

export function useLoading() {
  const context = useContext(LoadingContext);
  if (context === undefined) {
    throw new Error('useLoading must be used within a LoadingProvider');
  }
  return context;
}



