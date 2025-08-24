import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';

const Ctx = createContext(null);

// PUBLIC_INTERFACE
export function ThemeProvider({ children, defaultTheme = 'light' }) {
  /** Provides theme toggling and persists to localStorage. */
  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || defaultTheme);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((t) => t === 'light' ? 'dark' : 'light');
  }, []);

  const value = useMemo(() => ({ theme, setTheme, toggleTheme }), [theme, toggleTheme]);
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

// PUBLIC_INTERFACE
export function useTheme() {
  /** Hook to access theme context. */
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error('useTheme() must be used within <ThemeProvider>');
  return ctx;
}
