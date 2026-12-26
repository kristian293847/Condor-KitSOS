import React, { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { PALETTES, KitSOSPalette, ThemeMode } from './palettes';
import { secureStorage, STORAGE_KEYS } from '../security/secureStorage';

interface ThemeContextValue {
  mode: ThemeMode;
  colors: KitSOSPalette;
  setThemeMode: (mode: ThemeMode) => void;
  toggleNightVision: (enabled: boolean) => void;
  toggleUltraBattery: (enabled: boolean) => void;
}

const ThemeContext = createContext<ThemeContextValue | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mode, setMode] = useState<ThemeMode>('forest');

  useEffect(() => {
    const saved = secureStorage.getString(STORAGE_KEYS.THEME_MODE) as ThemeMode | undefined;
    if (saved && saved in PALETTES) {
      setMode(saved);
    }
  }, []);

  const setThemeMode = useCallback((nextMode: ThemeMode) => {
    setMode(nextMode);
    secureStorage.setString(STORAGE_KEYS.THEME_MODE, nextMode);
  }, []);

  const toggleNightVision = useCallback(
    (enabled: boolean) => {
      setThemeMode(enabled ? 'nightVision' : 'forest');
    },
    [setThemeMode],
  );

  const toggleUltraBattery = useCallback(
    (enabled: boolean) => {
      setThemeMode(enabled ? 'ultraBattery' : 'forest');
    },
    [setThemeMode],
  );

  return (
    <ThemeContext.Provider
      value={{
        mode,
        colors: PALETTES[mode],
        setThemeMode,
        toggleNightVision,
        toggleUltraBattery,
      }}
    >
      {children}
    </ThemeContext.Provider>
  );
};

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used inside ThemeProvider');
  }
  return ctx;
}
