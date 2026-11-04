// Lesson Reading Progress & Offline Cache Store

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { BackendLessonDetails } from '../services/api/curriculumApi';

export type ReaderFontSize = 'small' | 'medium' | 'large';

interface LessonProgressState {
  completedLessons: Record<string, boolean>;
  bookmarkedLessons: Record<string, boolean>;
  cachedLessons: Record<string, BackendLessonDetails>;
  readerFontSize: ReaderFontSize;

  markLessonCompleted: (lessonId: string) => void;
  toggleLessonCompleted: (lessonId: string) => void;
  toggleBookmark: (lessonId: string) => void;
  setReaderFontSize: (size: ReaderFontSize) => void;
  cacheLesson: (lesson: BackendLessonDetails) => void;
  clearCache: () => void;
}

export const useLessonProgressStore = create<LessonProgressState>()(
  persist(
    (set, get) => ({
      completedLessons: {},
      bookmarkedLessons: {},
      cachedLessons: {},
      readerFontSize: 'medium',

      markLessonCompleted: (lessonId: string) =>
        set((state) => ({
          completedLessons: {
            ...state.completedLessons,
            [lessonId]: true,
          },
        })),

      toggleLessonCompleted: (lessonId: string) =>
        set((state) => {
          const current = !!state.completedLessons[lessonId];
          const updated = { ...state.completedLessons };
          if (current) {
            delete updated[lessonId];
          } else {
            updated[lessonId] = true;
          }
          return { completedLessons: updated };
        }),

      toggleBookmark: (lessonId: string) =>
        set((state) => {
          const current = !!state.bookmarkedLessons[lessonId];
          const updated = { ...state.bookmarkedLessons };
          if (current) {
            delete updated[lessonId];
          } else {
            updated[lessonId] = true;
          }
          return { bookmarkedLessons: updated };
        }),

      setReaderFontSize: (size: ReaderFontSize) =>
        set({ readerFontSize: size }),

      cacheLesson: (lesson: BackendLessonDetails) =>
        set((state) => ({
          cachedLessons: {
            ...state.cachedLessons,
            [lesson.id]: lesson,
          },
        })),

      clearCache: () => set({ cachedLessons: {} }),
    }),
    {
      name: 'eduvanta-lesson-progress',
      storage: createJSONStorage(() => AsyncStorage),
    }
  )
);
