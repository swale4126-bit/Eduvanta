// Eduvanta Client App State Store (Zustand)

import { create } from 'zustand';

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

export const useAppStore = create<AppState>((set) => ({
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
}));
