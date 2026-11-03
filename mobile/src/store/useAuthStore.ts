// Authentication State Store (Zustand)

import { create } from 'zustand';
import { AuthUser, authApi } from '../services/api/authApi';
import { getToken } from '../services/storage/tokenStorage';
import { useAppStore } from './useAppStore';

interface AuthState {
  user: AuthUser | null;
  isAuthenticated: boolean;
  isInitialLoading: boolean;
  setUser: (user: AuthUser | null) => void;
  loginSuccess: (user: AuthUser) => void;
  logout: () => Promise<void>;
  checkAuth: () => Promise<void>;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  isAuthenticated: false,
  isInitialLoading: true,

  setUser: (user: AuthUser | null) =>
    set({
      user,
      isAuthenticated: !!user,
    }),

  loginSuccess: (user: AuthUser) => {
    set({
      user,
      isAuthenticated: true,
      isInitialLoading: false,
    });

    // Sync app store grade and stream preferences
    const appStore = useAppStore.getState();
    if (user.gradeLevel) {
      appStore.setSelectedGrade(user.gradeLevel);
    }
    if (user.stream) {
      appStore.setSelectedStream(user.stream as any);
    }
    appStore.setIsGuest(false);
  },

  logout: async () => {
    await authApi.logout();
    set({
      user: null,
      isAuthenticated: false,
    });
    useAppStore.getState().setIsGuest(true);
  },

  checkAuth: async () => {
    try {
      const token = await getToken();
      if (!token) {
        set({ user: null, isAuthenticated: false, isInitialLoading: false });
        return;
      }

      const user = await authApi.getMe();
      set({ user, isAuthenticated: true, isInitialLoading: false });
    } catch {
      // Try refresh
      const refreshed = await authApi.refresh();
      if (refreshed) {
        try {
          const user = await authApi.getMe();
          set({ user, isAuthenticated: true, isInitialLoading: false });
          return;
        } catch {}
      }
      set({ user: null, isAuthenticated: false, isInitialLoading: false });
    }
  },
}));
