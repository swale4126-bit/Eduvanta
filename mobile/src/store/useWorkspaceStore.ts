// Workspace Store — Offline-Ready Flashcards, Notes & Study Goals
// Module: Step 8 Student Learning Workspace

import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';
import AsyncStorage from '@react-native-async-storage/async-storage';
import {
  workspaceApi,
  FlashcardItem,
  UserNoteItem,
  StudyGoalItem,
  WorkspaceStats,
} from '../services/api/workspaceApi';
import { computeNextSm2Review } from '../utils/sm2';

interface WorkspaceState {
  flashcards: FlashcardItem[];
  notes: UserNoteItem[];
  studyGoals: StudyGoalItem[];
  stats: WorkspaceStats | null;
  isLoading: boolean;
  selectedSubjectFilter: string;

  setSelectedSubjectFilter: (sub: string) => void;
  loadWorkspaceData: () => Promise<void>;

  // Flashcards
  addFlashcard: (data: {
    frontText: string;
    backText: string;
    category?: string;
    subjectName?: string;
  }) => Promise<FlashcardItem>;
  reviewFlashcard: (cardId: string, rating: number) => Promise<void>;
  deleteFlashcard: (cardId: string) => Promise<void>;
  generateAiFlashcards: (params: {
    topicTitle: string;
    subjectName: string;
    gradeLevel?: number;
  }) => Promise<void>;

  // Notes
  addNote: (data: {
    title: string;
    content: string;
    subjectName?: string;
    chapterTitle?: string;
    lessonId?: string;
    isAiGen?: boolean;
  }) => Promise<UserNoteItem>;
  updateNote: (
    noteId: string,
    data: { title?: string; content?: string; subjectName?: string; chapterTitle?: string }
  ) => Promise<void>;
  deleteNote: (noteId: string) => Promise<void>;

  // Study Goals
  addStudyGoal: (data: {
    title: string;
    targetMinutes: number;
    subjectName?: string;
  }) => Promise<StudyGoalItem>;
  updateStudyGoalProgress: (goalId: string, addedMinutes: number) => Promise<void>;
  toggleStudyGoal: (goalId: string) => Promise<void>;
  deleteStudyGoal: (goalId: string) => Promise<void>;
}

export const useWorkspaceStore = create<WorkspaceState>()(
  persist(
    (set, get) => ({
      flashcards: [],
      notes: [],
      studyGoals: [],
      stats: null,
      isLoading: false,
      selectedSubjectFilter: 'ALL',

      setSelectedSubjectFilter: (sub) => set({ selectedSubjectFilter: sub }),

      loadWorkspaceData: async () => {
        set({ isLoading: true });
        try {
          const [cards, notesList, goals, statsData] = await Promise.allSettled([
            workspaceApi.getFlashcards(),
            workspaceApi.getNotes(),
            workspaceApi.getStudyGoals(),
            workspaceApi.getWorkspaceStats(),
          ]);

          set({
            flashcards: cards.status === 'fulfilled' ? cards.value : get().flashcards,
            notes: notesList.status === 'fulfilled' ? notesList.value : get().notes,
            studyGoals: goals.status === 'fulfilled' ? goals.value : get().studyGoals,
            stats: statsData.status === 'fulfilled' ? statsData.value : get().stats,
            isLoading: false,
          });
        } catch {
          set({ isLoading: false });
        }
      },

      addFlashcard: async (data) => {
        const localId = `fc-local-${Date.now()}`;
        const tempCard: FlashcardItem = {
          id: localId,
          userId: 'local-user',
          frontText: data.frontText,
          backText: data.backText,
          category: data.category || null,
          subjectName: data.subjectName || null,
          easeFactor: 2.5,
          interval: 0,
          repetition: 0,
          nextReviewAt: new Date().toISOString(),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        // Optimistic local add
        set((state) => ({ flashcards: [tempCard, ...state.flashcards] }));

        try {
          const created = await workspaceApi.createFlashcard(data);
          set((state) => ({
            flashcards: state.flashcards.map((c) => (c.id === localId ? created : c)),
          }));
          return created;
        } catch {
          return tempCard;
        }
      },

      reviewFlashcard: async (cardId, rating) => {
        const card = get().flashcards.find((c) => c.id === cardId);
        if (!card) return;

        // Compute SM-2 locally for immediate offline state update
        const sm2 = computeNextSm2Review(
          {
            repetition: card.repetition,
            interval: card.interval,
            easeFactor: card.easeFactor,
          },
          rating
        );

        set((state) => ({
          flashcards: state.flashcards.map((c) =>
            c.id === cardId
              ? {
                  ...c,
                  repetition: sm2.repetition,
                  interval: sm2.interval,
                  easeFactor: sm2.easeFactor,
                  nextReviewAt: sm2.nextReviewAt.toISOString(),
                  updatedAt: new Date().toISOString(),
                }
              : c
          ),
        }));

        try {
          await workspaceApi.reviewFlashcard(cardId, rating);
        } catch {
          // Stored locally offline
        }
      },

      deleteFlashcard: async (cardId) => {
        set((state) => ({
          flashcards: state.flashcards.filter((c) => c.id !== cardId),
        }));
        try {
          await workspaceApi.deleteFlashcard(cardId);
        } catch {
          // Processed locally
        }
      },

      generateAiFlashcards: async (params) => {
        set({ isLoading: true });
        try {
          const newCards = await workspaceApi.generateAiFlashcards(params);
          set((state) => ({
            flashcards: [...newCards, ...state.flashcards],
            isLoading: false,
          }));
        } catch {
          set({ isLoading: false });
        }
      },

      // Notes
      addNote: async (data) => {
        const localId = `note-local-${Date.now()}`;
        const tempNote: UserNoteItem = {
          id: localId,
          userId: 'local-user',
          title: data.title,
          content: data.content,
          subjectName: data.subjectName || null,
          chapterTitle: data.chapterTitle || null,
          lessonId: data.lessonId || null,
          isAiGen: Boolean(data.isAiGen),
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        set((state) => ({ notes: [tempNote, ...state.notes] }));

        try {
          const created = await workspaceApi.createNote(data);
          set((state) => ({
            notes: state.notes.map((n) => (n.id === localId ? created : n)),
          }));
          return created;
        } catch {
          return tempNote;
        }
      },

      updateNote: async (noteId, data) => {
        set((state) => ({
          notes: state.notes.map((n) =>
            n.id === noteId
              ? {
                  ...n,
                  ...data,
                  updatedAt: new Date().toISOString(),
                }
              : n
          ),
        }));
        try {
          await workspaceApi.updateNote(noteId, data);
        } catch {
          // Processed locally
        }
      },

      deleteNote: async (noteId) => {
        set((state) => ({
          notes: state.notes.filter((n) => n.id !== noteId),
        }));
        try {
          await workspaceApi.deleteNote(noteId);
        } catch {
          // Processed locally
        }
      },

      // Study Goals
      addStudyGoal: async (data) => {
        const localId = `goal-local-${Date.now()}`;
        const tempGoal: StudyGoalItem = {
          id: localId,
          userId: 'local-user',
          title: data.title,
          targetMinutes: data.targetMinutes,
          completedMinutes: 0,
          isCompleted: false,
          date: new Date().toISOString(),
          subjectName: data.subjectName || null,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
        };

        set((state) => ({ studyGoals: [...state.studyGoals, tempGoal] }));

        try {
          const created = await workspaceApi.createStudyGoal(data);
          set((state) => ({
            studyGoals: state.studyGoals.map((g) => (g.id === localId ? created : g)),
          }));
          return created;
        } catch {
          return tempGoal;
        }
      },

      updateStudyGoalProgress: async (goalId, addedMinutes) => {
        const goal = get().studyGoals.find((g) => g.id === goalId);
        if (!goal) return;

        const newMinutes = goal.completedMinutes + addedMinutes;
        const isDone = newMinutes >= goal.targetMinutes;

        set((state) => ({
          studyGoals: state.studyGoals.map((g) =>
            g.id === goalId
              ? {
                  ...g,
                  completedMinutes: newMinutes,
                  isCompleted: isDone,
                  updatedAt: new Date().toISOString(),
                }
              : g
          ),
        }));

        try {
          await workspaceApi.updateStudyGoal(goalId, {
            completedMinutes: newMinutes,
            isCompleted: isDone,
          });
        } catch {
          // Processed locally
        }
      },

      toggleStudyGoal: async (goalId) => {
        const goal = get().studyGoals.find((g) => g.id === goalId);
        if (!goal) return;

        const nextCompleted = !goal.isCompleted;
        const nextMinutes = nextCompleted ? Math.max(goal.completedMinutes, goal.targetMinutes) : 0;

        set((state) => ({
          studyGoals: state.studyGoals.map((g) =>
            g.id === goalId
              ? {
                  ...g,
                  isCompleted: nextCompleted,
                  completedMinutes: nextMinutes,
                  updatedAt: new Date().toISOString(),
                }
              : g
          ),
        }));

        try {
          await workspaceApi.updateStudyGoal(goalId, {
            isCompleted: nextCompleted,
            completedMinutes: nextMinutes,
          });
        } catch {
          // Processed locally
        }
      },

      deleteStudyGoal: async (goalId) => {
        set((state) => ({
          studyGoals: state.studyGoals.filter((g) => g.id !== goalId),
        }));
        try {
          await workspaceApi.deleteStudyGoal(goalId);
        } catch {
          // Processed locally
        }
      },
    }),
    {
      name: 'eduvanta-workspace-storage',
      storage: createJSONStorage(() => AsyncStorage),
      partialize: (state) => ({
        flashcards: state.flashcards,
        notes: state.notes,
        studyGoals: state.studyGoals,
        stats: state.stats,
        selectedSubjectFilter: state.selectedSubjectFilter,
      }),
    }
  )
);
