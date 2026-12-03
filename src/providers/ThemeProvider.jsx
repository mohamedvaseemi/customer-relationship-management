'use client';

import { createContext, useContext, useEffect, useState } from 'react';
import { ThemeProvider as NextThemesProvider } from 'next-themes';

export const THEME_PRESETS = [
  { id: 'indigo', name: 'Linear Indigo', swatch: '#4f46e5' },
  { id: 'monochrome', name: 'Vercel Mono', swatch: '#18181b' },
  { id: 'emerald', name: 'Emerald Fintech', swatch: '#10b981' },
  { id: 'ocean', name: 'Ocean Blue', swatch: '#2563eb' },
  { id: 'rose', name: 'Rose Pulse', swatch: '#e11d48' },
  { id: 'amber', name: 'Amber Gold', swatch: '#d97706' },
];

const STORAGE_KEY = 'Nexa_theme_preset';
const ThemePresetContext = createContext({ preset: 'indigo', setPreset: () => {} });

export function ThemeProvider({ children }) {
  const [preset, setPresetState] = useState('indigo');

  useEffect(() => {
    const saved = window.localStorage.getItem(STORAGE_KEY);
    const valid = THEME_PRESETS.some((t) => t.id === saved) ? saved : 'indigo';
    setPresetState(valid);
    document.documentElement.setAttribute('data-theme', valid);
  }, []);

  function setPreset(nextPreset) {
    setPresetState(nextPreset);
    window.localStorage.setItem(STORAGE_KEY, nextPreset);
    document.documentElement.setAttribute('data-theme', nextPreset);
  }

  return (
    <NextThemesProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <ThemePresetContext.Provider value={{ preset, setPreset }}>
        {children}
      </ThemePresetContext.Provider>
    </NextThemesProvider>
  );
}

export function useThemePreset() {
  return useContext(ThemePresetContext);
}