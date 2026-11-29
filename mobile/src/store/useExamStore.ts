// Zustand Store for Ethiopian National Past Exams & Timed Simulator

import { create } from 'zustand';
import {
  EvaluationResult,
  ExamBooklet,
  ExamScorecard,
} from '../services/api/practiceApi';

export type ExamRunnerMode = 'study' | 'timed';

interface ExamState {
  activeExam: ExamBooklet | null;
  examMode: ExamRunnerMode;
  studyAttemptId: string | null;
  currentQuestionIndex: number;
  answers: Record<string, string>; // questionId -> selectedOptionId
  revealedQuestions: Record<string, EvaluationResult>;
  flaggedQuestionIds: string[];
  timeRemainingSec: number;
  totalTimeSpentSec: number;
  isSubmitting: boolean;
  scorecard: ExamScorecard | null;

  // Actions
  initializeExam: (booklet: ExamBooklet, mode?: ExamRunnerMode) => void;
  setExamMode: (mode: ExamRunnerMode) => void;
  setStudyAttemptId: (attemptId: string | null) => void;
  selectOption: (questionId: string, optionId: string) => void;
  revealQuestionAnswer: (questionId: string, evaluation: EvaluationResult) => void;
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
  examMode: 'timed',
  studyAttemptId: null,
  currentQuestionIndex: 0,
  answers: {},
  revealedQuestions: {},
  flaggedQuestionIds: [],
  timeRemainingSec: 0,
  totalTimeSpentSec: 0,
  isSubmitting: false,
  scorecard: null,

  initializeExam: (booklet: ExamBooklet, mode: ExamRunnerMode = 'timed') =>
    set({
      activeExam: booklet,
      examMode: mode,
      studyAttemptId: null,
      currentQuestionIndex: 0,
      answers: {},
      revealedQuestions: {},
      flaggedQuestionIds: [],
      timeRemainingSec: (booklet.durationMinutes || 60) * 60,
      totalTimeSpentSec: 0,
      isSubmitting: false,
      scorecard: null,
    }),

  setExamMode: (mode: ExamRunnerMode) => set({ examMode: mode }),
  setStudyAttemptId: (attemptId: string | null) => set({ studyAttemptId: attemptId }),

  selectOption: (questionId: string, optionId: string) =>
    set((state) => ({
      answers: {
        ...state.answers,
        [questionId]: optionId,
      },
    })),

  revealQuestionAnswer: (questionId: string, evaluation: EvaluationResult) =>
    set((state) => ({
      revealedQuestions: {
        ...state.revealedQuestions,
        [questionId]: evaluation,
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
      if (state.examMode === 'study') {
        return { totalTimeSpentSec: state.totalTimeSpentSec + 1 };
      }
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
      examMode: 'timed',
      studyAttemptId: null,
      currentQuestionIndex: 0,
      answers: {},
      revealedQuestions: {},
      flaggedQuestionIds: [],
      timeRemainingSec: 0,
      totalTimeSpentSec: 0,
      isSubmitting: false,
      scorecard: null,
    }),
}));
