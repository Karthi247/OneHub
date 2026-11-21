import React, { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext();

const THEME_STORAGE_KEY = 'onehub_theme_preference';

export const ThemeProvider = ({ children }) => {
  // 'light' | 'dark' | 'system'
  const [themePreference, setThemePreference] = useState(() => {
    return localStorage.getItem(THEME_STORAGE_KEY) || 'system';
  });

  // 'light' | 'dark' (actual applied visual theme)
  const [appliedTheme, setAppliedTheme] = useState(() => {
    const saved = localStorage.getItem(THEME_STORAGE_KEY) || 'system';
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  });

  useEffect(() => {
    const updateTheme = () => {
      let resolved = 'dark';
      if (themePreference === 'system') {
        const isDark = window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches;
        resolved = isDark ? 'dark' : 'light';
      } else {
        resolved = themePreference;
      }
      setAppliedTheme(resolved);
      document.documentElement.setAttribute('data-theme', resolved);
    };

    updateTheme();

    // Listen for OS system theme changes
    const mediaQuery = window.matchMedia('(prefers-color-scheme: dark)');
    const handleMediaChange = () => {
      if (themePreference === 'system') {
        updateTheme();
      }
    };

    if (mediaQuery.addEventListener) {
      mediaQuery.addEventListener('change', handleMediaChange);
      return () => mediaQuery.removeEventListener('change', handleMediaChange);
    } else if (mediaQuery.addListener) {
      mediaQuery.addListener(handleMediaChange);
      return () => mediaQuery.removeListener(handleMediaChange);
    }
  }, [themePreference]);

  const setPreference = (pref) => {
    setThemePreference(pref);
    localStorage.setItem(THEME_STORAGE_KEY, pref);
  };

  return (
    <ThemeContext.Provider
      value={{
        themePreference,
        appliedTheme,
        setPreference,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};

export default ThemeContext;
