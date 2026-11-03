// Eduvanta Client App State Store (Zustand with AsyncStorage persistence)

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';

export type StreamType = 'NATURAL_SCIENCE' | 'SOCIAL_SCIENCE' | 'GENERAL';

interface AppState {
  hasCompletedOnboarding: boolean;
  selectedGrade: number | null; // 9, 10, 11, 12
  selectedStream: StreamType | null;
  isGuest: boolean;
  setOnboardingCompleted: (completed: boolean) => void;
  setSelectedGrade: (grade: number) => void;
  setSelectedStream: (stream: StreamType) => void;
  setIsGuest: (isGuest: boolean) => void;
  resetPreferences: () => void;
}

export const useAppStore = create<AppState>()(
  persist(
    (set) => ({
      hasCompletedOnboarding: false,
      selectedGrade: null,
      selectedStream: null,
      isGuest: true,
      setOnboardingCompleted: (completed: boolean) => set({ hasCompletedOnboarding: completed }),
      setSelectedGrade: (grade: number) => set({ selectedGrade: grade }),
      setSelectedStream: (stream: StreamType) => set({ selectedStream: stream }),
      setIsGuest: (isGuest: boolean) => set({ isGuest }),
      resetPreferences: () =>
        set({
          hasCompletedOnboarding: false,
          selectedGrade: null,
          selectedStream: null,
          isGuest: true,
        }),
    }),
    {
      name: 'eduvanta-app-preferences',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
