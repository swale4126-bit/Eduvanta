// Practice State & Session Store

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Question, EvaluationResult, PracticeSessionSummary } from '../services/api/practiceApi';

interface PracticeState {
  // Persistent Bookmarks
  savedQuestionIds: Record<string, boolean>;
  toggleSaveQuestion: (questionId: string) => void;
  isQuestionSaved: (questionId: string) => boolean;

  // Active Practice Session
  activeQuestions: Question[];
  currentIndex: number;
  selectedAnswers: Record<string, string>; // questionId -> optionId
  evaluationResults: Record<string, EvaluationResult>;
  startTime: number | null;
  lastSummary: PracticeSessionSummary | null;

  startSession: (questions: Question[]) => void;
  selectAnswer: (questionId: string, optionId: string) => void;
  setEvaluationResult: (questionId: string, result: EvaluationResult) => void;
  goToNextQuestion: () => void;
  goToPrevQuestion: () => void;
  setSummary: (summary: PracticeSessionSummary) => void;
  resetSession: () => void;
}

export const usePracticeStore = create<PracticeState>()(
  persist(
    (set, get) => ({
      savedQuestionIds: {},

      toggleSaveQuestion: (questionId: string) =>
        set((state) => {
          const exists = !!state.savedQuestionIds[questionId];
          const updated = { ...state.savedQuestionIds };
          if (exists) {
            delete updated[questionId];
          } else {
            updated[questionId] = true;
          }
          return { savedQuestionIds: updated };
        }),

      isQuestionSaved: (questionId: string) => !!get().savedQuestionIds[questionId],

      // Active Session
      activeQuestions: [],
      currentIndex: 0,
      selectedAnswers: {},
      evaluationResults: {},
      startTime: null,
      lastSummary: null,

      startSession: (questions: Question[]) =>
        set({
          activeQuestions: questions,
          currentIndex: 0,
          selectedAnswers: {},
          evaluationResults: {},
          startTime: Date.now(),
          lastSummary: null,
        }),

      selectAnswer: (questionId: string, optionId: string) =>
        set((state) => ({
          selectedAnswers: {
            ...state.selectedAnswers,
            [questionId]: optionId,
          },
        })),

      setEvaluationResult: (questionId: string, result: EvaluationResult) =>
        set((state) => ({
          evaluationResults: {
            ...state.evaluationResults,
            [questionId]: result,
          },
        })),

      goToNextQuestion: () =>
        set((state) => ({
          currentIndex: Math.min(state.currentIndex + 1, state.activeQuestions.length - 1),
        })),

      goToPrevQuestion: () =>
        set((state) => ({
          currentIndex: Math.max(state.currentIndex - 1, 0),
        })),

      setSummary: (summary: PracticeSessionSummary) =>
        set({ lastSummary: summary }),

      resetSession: () =>
        set({
          activeQuestions: [],
          currentIndex: 0,
          selectedAnswers: {},
          evaluationResults: {},
          startTime: null,
        }),
    }),
    {
      name: 'eduvanta-practice-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        savedQuestionIds: state.savedQuestionIds,
        lastSummary: state.lastSummary,
      }),
    }
  )
);
