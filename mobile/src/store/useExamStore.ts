// Zustand Store for Ethiopian National Mock Exam Simulator

import { create } from 'zustand';
import { ExamBooklet, ExamScorecard } from '../services/api/practiceApi';

interface ExamState {
  activeExam: ExamBooklet | null;
  currentQuestionIndex: number;
  answers: Record<string, string>; // questionId -> selectedOptionId
  flaggedQuestionIds: string[];
  timeRemainingSec: number;
  totalTimeSpentSec: number;
  isSubmitting: boolean;
  scorecard: ExamScorecard | null;

  // Actions
  initializeExam: (booklet: ExamBooklet) => void;
  selectOption: (questionId: string, optionId: string) => void;
  toggleFlag: (questionId: string) => void;
  nextQuestion: () => void;
  prevQuestion: () => void;
  goToQuestion: (index: number) => void;
  tickTimer: () => void;
  setIsSubmitting: (submitting: boolean) => void;
  setScorecard: (scorecard: ExamScorecard) => void;
  resetExam: () => void;
}

export const useExamStore = create<ExamState>((set) => ({
  activeExam: null,
  currentQuestionIndex: 0,
  answers: {},
  flaggedQuestionIds: [],
  timeRemainingSec: 0,
  totalTimeSpentSec: 0,
  isSubmitting: false,
  scorecard: null,

  initializeExam: (booklet: ExamBooklet) =>
    set({
      activeExam: booklet,
      currentQuestionIndex: 0,
      answers: {},
      flaggedQuestionIds: [],
      timeRemainingSec: (booklet.durationMinutes || 60) * 60,
      totalTimeSpentSec: 0,
      isSubmitting: false,
      scorecard: null,
    }),

  selectOption: (questionId: string, optionId: string) =>
    set((state) => ({
      answers: {
        ...state.answers,
        [questionId]: optionId,
      },
    })),

  toggleFlag: (questionId: string) =>
    set((state) => {
      const isFlagged = state.flaggedQuestionIds.includes(questionId);
      return {
        flaggedQuestionIds: isFlagged
          ? state.flaggedQuestionIds.filter((id) => id !== questionId)
          : [...state.flaggedQuestionIds, questionId],
      };
    }),

  nextQuestion: () =>
    set((state) => {
      if (!state.activeExam) return state;
      const nextIdx = Math.min(state.currentQuestionIndex + 1, state.activeExam.questions.length - 1);
      return { currentQuestionIndex: nextIdx };
    }),

  prevQuestion: () =>
    set((state) => ({
      currentQuestionIndex: Math.max(state.currentQuestionIndex - 1, 0),
    })),

  goToQuestion: (index: number) =>
    set((state) => {
      if (!state.activeExam) return state;
      const validIndex = Math.max(0, Math.min(index, state.activeExam.questions.length - 1));
      return { currentQuestionIndex: validIndex };
    }),

  tickTimer: () =>
    set((state) => {
      if (state.timeRemainingSec <= 0) return state;
      return {
        timeRemainingSec: state.timeRemainingSec - 1,
        totalTimeSpentSec: state.totalTimeSpentSec + 1,
      };
    }),

  setIsSubmitting: (submitting: boolean) => set({ isSubmitting: submitting }),

  setScorecard: (scorecard: ExamScorecard) => set({ scorecard, isSubmitting: false }),

  resetExam: () =>
    set({
      activeExam: null,
      currentQuestionIndex: 0,
      answers: {},
      flaggedQuestionIds: [],
      timeRemainingSec: 0,
      totalTimeSpentSec: 0,
      isSubmitting: false,
      scorecard: null,
    }),
}));
