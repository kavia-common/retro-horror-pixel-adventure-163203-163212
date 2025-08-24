import React, { createContext, useContext, useMemo } from 'react';

const KEY = 'retro-horror-save';
const SaveCtx = createContext(null);

// PUBLIC_INTERFACE
export function SaveProvider({ children }) {
  /**
   * Provides a save/load interface using localStorage.
   */
  const api = useMemo(() => ({
    save(state) {
      try {
        const data = JSON.stringify(state);
        localStorage.setItem(KEY, data);
        return true;
      } catch {
        return false;
      }
    },
    load() {
      try {
        const raw = localStorage.getItem(KEY);
        if (!raw) return null;
        return JSON.parse(raw);
      } catch {
        return null;
      }
    },
    clear() {
      try { localStorage.removeItem(KEY); } catch {}
    }
  }), []);

  return <SaveCtx.Provider value={api}>{children}</SaveCtx.Provider>;
}

// PUBLIC_INTERFACE
export function useSave() {
  /** Hook to access save system. */
  const ctx = useContext(SaveCtx);
  if (!ctx) throw new Error('useSave() must be used within <SaveProvider>');
  return ctx;
}
