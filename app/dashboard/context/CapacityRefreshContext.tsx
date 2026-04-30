"use client";
import React, { createContext, useContext, useState, useCallback } from "react";

interface CapacityRefreshContextValue {
  refresh: () => void;
  subscribe: (cb: () => void) => () => void;
}

const CapacityRefreshContext = createContext<CapacityRefreshContextValue>({
  refresh: () => {},
  subscribe: () => () => {},
});

export const useCapacityRefresh = () => useContext(CapacityRefreshContext);

export const CapacityRefreshProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [listeners] = useState<Set<() => void>>(new Set());

  const refresh = useCallback(() => {
    listeners.forEach((cb) => cb());
  }, [listeners]);

  const subscribe = useCallback(
    (cb: () => void) => {
      listeners.add(cb);
      return () => listeners.delete(cb);
    },
    [listeners]
  );

  return (
    <CapacityRefreshContext.Provider value={{ refresh, subscribe }}>
      {children}
    </CapacityRefreshContext.Provider>
  );
};