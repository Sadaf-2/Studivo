import { useState, useEffect, useCallback } from 'react';
import { loadState, saveState, STORAGE_KEYS } from '@/utils/storage';

export function useTheme() {
  const [theme, setTheme] = useState(() => {
    const stored = loadState(STORAGE_KEYS.THEME, null);
    if (stored) return stored;
    if (typeof window !== 'undefined' && window.matchMedia('(prefers-color-scheme: dark)').matches) {
      return 'dark';
    }
    return 'light';
  });

  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    saveState(STORAGE_KEYS.THEME, theme);
  }, [theme]);

  const toggleTheme = useCallback(() => {
    setTheme((t) => (t === 'dark' ? 'light' : 'dark'));
  }, []);

  return { theme, setTheme, toggleTheme };
}
