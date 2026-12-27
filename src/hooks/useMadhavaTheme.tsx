import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';
import { useColorScheme } from 'react-native';

import {
  getPalette,
  type Palette,
  type ResolvedTheme,
  type ThemeMode,
} from '@/constants/theme';
import { getPreferences, updatePreferences } from '@/services/storage/preferencesStore';

interface ThemeContextValue {
  readonly themeMode: ThemeMode;
  readonly resolvedTheme: ResolvedTheme;
  readonly palette: Palette;
  readonly setThemeMode: (mode: ThemeMode) => void;
  readonly toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export function MadhavaThemeProvider({ children }: { children: ReactNode }) {
  const systemScheme = useColorScheme();
  const [themeMode, setThemeModeState] = useState<ThemeMode>(
    () => getPreferences().themeMode,
  );

  const resolvedTheme: ResolvedTheme =
    themeMode === 'system'
      ? systemScheme === 'light'
        ? 'light'
        : 'dark'
      : themeMode;

  const palette = useMemo(() => getPalette(resolvedTheme), [resolvedTheme]);

  const setThemeMode = (mode: ThemeMode) => {
    setThemeModeState(mode);
    updatePreferences({ themeMode: mode });
  };

  const toggleTheme = () => {
    const next: ThemeMode = resolvedTheme === 'dark' ? 'light' : 'dark';
    setThemeMode(next);
  };

  const value = useMemo<ThemeContextValue>(
    () => ({
      themeMode,
      resolvedTheme,
      palette,
      setThemeMode,
      toggleTheme,
    }),
    [themeMode, resolvedTheme, palette],
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
}

export function useMadhavaTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useMadhavaTheme must be used inside MadhavaThemeProvider');
  }
  return ctx;
}
