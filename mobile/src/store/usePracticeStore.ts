// Practice State & Session Store

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  EvaluationResult,
  PracticeSessionSummary,
  Question,
  QuestionFilters,
  practiceApi,
} from '../services/api/practiceApi';
import { useOfflinePracticeStore } from './useOfflinePracticeStore';

interface PracticeState {
  // Active filters preserved for "Practice Another Set"
  activeFilterParams: QuestionFilters | null;
  activeSessionLabel: string | null;

  // Persistent Bookmarks (synced with offline store + DB)
  savedQuestionIds: Record<string, boolean>;
  toggleSaveQuestion: (questionId: string, examId?: string) => void;
  isQuestionSaved: (questionId: string) => boolean;

  // Active Practice Session
  activeQuestions: Question[];
  currentIndex: number;
  selectedAnswers: Record<string, string>; // questionId -> optionId
  evaluationResults: Record<string, EvaluationResult>;
  questionTimesSec: Record<string, number>;
  questionStartedAt: number | null;
  startTime: number | null;
  lastSummary: PracticeSessionSummary | null;

  setFilterParams: (filters: QuestionFilters | null, label?: string | null) => void;
  startSession: (
    questions: Question[],
    filters?: QuestionFilters | null,
    label?: string | null
  ) => void;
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
      activeFilterParams: null,
      activeSessionLabel: null,
      savedQuestionIds: {},

      toggleSaveQuestion: (questionId: string, examId?: string) => {
        // Sync optimistically with offline/DB bookmark store
        void practiceApi.toggleSavedQuestion(questionId, examId);
        set((state) => {
          const exists = !!state.savedQuestionIds[questionId];
          const updated = { ...state.savedQuestionIds };
          if (exists) {
            delete updated[questionId];
          } else {
            updated[questionId] = true;
          }
          return { savedQuestionIds: updated };
        });
      },

      isQuestionSaved: (questionId: string) =>
        !!get().savedQuestionIds[questionId] ||
        useOfflinePracticeStore.getState().savedQuestionIds.includes(questionId),

      // Active Session
      activeQuestions: [],
      currentIndex: 0,
      selectedAnswers: {},
      evaluationResults: {},
      questionTimesSec: {},
      questionStartedAt: null,
      startTime: null,
      lastSummary: null,

      setFilterParams: (filters, label = null) =>
        set({ activeFilterParams: filters, activeSessionLabel: label }),

      startSession: (questions, filters, label) => {
        const now = Date.now();
        set((state) => ({
          activeQuestions: questions,
          activeFilterParams: filters !== undefined ? filters : state.activeFilterParams,
          activeSessionLabel: label !== undefined ? label : state.activeSessionLabel,
          currentIndex: 0,
          selectedAnswers: {},
          evaluationResults: {},
          questionTimesSec: {},
          questionStartedAt: now,
          startTime: now,
          lastSummary: null,
        }));
      },

      selectAnswer: (questionId: string, optionId: string) =>
        set((state) => {
          const now = Date.now();
          const deltaSec = state.questionStartedAt
            ? Math.max(1, Math.round((now - state.questionStartedAt) / 1000))
            : 0;
          return {
            selectedAnswers: {
              ...state.selectedAnswers,
              [questionId]: optionId,
            },
            questionTimesSec: {
              ...state.questionTimesSec,
              [questionId]: (state.questionTimesSec[questionId] || 0) + deltaSec,
            },
            questionStartedAt: now,
          };
        }),

      setEvaluationResult: (questionId: string, result: EvaluationResult) =>
        set((state) => ({
          evaluationResults: {
            ...state.evaluationResults,
            [questionId]: result,
          },
        })),

      goToNextQuestion: () =>
        set((state) => ({
          currentIndex: Math.min(state.currentIndex + 1, Math.max(0, state.activeQuestions.length - 1)),
          questionStartedAt: Date.now(),
        })),

      goToPrevQuestion: () =>
        set((state) => ({
          currentIndex: Math.max(state.currentIndex - 1, 0),
          questionStartedAt: Date.now(),
        })),

      setSummary: (summary: PracticeSessionSummary) => set({ lastSummary: summary }),

      resetSession: () =>
        set({
          activeQuestions: [],
          currentIndex: 0,
          selectedAnswers: {},
          evaluationResults: {},
          questionTimesSec: {},
          questionStartedAt: null,
          startTime: null,
        }),
    }),
    {
      name: 'eduvanta-practice-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        savedQuestionIds: state.savedQuestionIds,
        lastSummary: state.lastSummary,
        activeFilterParams: state.activeFilterParams,
        activeSessionLabel: state.activeSessionLabel,
      }),
    }
  )
);
