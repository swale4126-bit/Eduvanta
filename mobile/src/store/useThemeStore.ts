// Eduvanta Theme State Store (Zustand)

import { create } from 'zustand';
import { lightTheme, darkTheme, Theme } from '../theme';

interface ThemeState {
  theme: Theme;
  isDarkMode: boolean;
  toggleTheme: () => void;
  setThemeMode: (isDark: boolean) => void;
}

export const useThemeStore = create<ThemeState>((set) => ({
  theme: lightTheme,
  isDarkMode: false,
  toggleTheme: () =>
    set((state) => {
      const nextMode = !state.isDarkMode;
      return {
        isDarkMode: nextMode,
        theme: nextMode ? darkTheme : lightTheme,
      };
    }),
  setThemeMode: (isDark: boolean) =>
    set({
      isDarkMode: isDark,
      theme: isDark ? darkTheme : lightTheme,
    }),
}));
