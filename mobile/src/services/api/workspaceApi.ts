// Workspace API Service — Flashcards, Notes & Study Goals
// Module: Step 8 Student Learning Workspace

import { apiClient } from './apiClient';

export interface FlashcardItem {
  id: string;
  userId: string;
  frontText: string;
  backText: string;
  category: string | null;
  subjectName: string | null;
  easeFactor: number;
  interval: number;
  repetition: number;
  nextReviewAt: string;
  createdAt: string;
  updatedAt: string;
}

export interface UserNoteItem {
  id: string;
  userId: string;
  title: string;
  content: string;
  subjectName: string | null;
  chapterTitle: string | null;
  lessonId: string | null;
  isAiGen: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface StudyGoalItem {
  id: string;
  userId: string;
  title: string;
  targetMinutes: number;
  completedMinutes: number;
  isCompleted: boolean;
  date: string;
  subjectName: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface WorkspaceStats {
  flashcards: {
    total: number;
    dueToday: number;
    mastered: number;
  };
  notes: {
    total: number;
  };
  dailyStudyPlan: {
    totalGoals: number;
    completedGoals: number;
    targetMinutes: number;
    completedMinutes: number;
    progressPercent: number;
  };
  entranceExamCountdown: {
    daysRemaining: number;
    targetDate: string;
  };
}

export const workspaceApi = {
  // Flashcards
  async getFlashcards(subjectName?: string, dueOnly?: boolean): Promise<FlashcardItem[]> {
    const params: any = {};
    if (subjectName && subjectName !== 'ALL') params.subjectName = subjectName;
    if (dueOnly) params.dueOnly = 'true';

    const response = await apiClient.get('/workspace/flashcards', { params });
    return response.data.data;
  },

  async createFlashcard(data: {
    frontText: string;
    backText: string;
    category?: string;
    subjectName?: string;
  }): Promise<FlashcardItem> {
    const response = await apiClient.post('/workspace/flashcards', data);
    return response.data.data;
  },

  async reviewFlashcard(flashcardId: string, rating: number): Promise<FlashcardItem> {
    const response = await apiClient.post(`/workspace/flashcards/${flashcardId}/review`, { rating });
    return response.data.data;
  },

  async deleteFlashcard(flashcardId: string): Promise<void> {
    await apiClient.delete(`/workspace/flashcards/${flashcardId}`);
  },

  async generateAiFlashcards(params: {
    topicTitle: string;
    subjectName: string;
    gradeLevel?: number;
    count?: number;
  }): Promise<FlashcardItem[]> {
    const response = await apiClient.post('/workspace/flashcards/generate-ai', params);
    return response.data.data;
  },

  // Notes
  async getNotes(subjectName?: string, search?: string): Promise<UserNoteItem[]> {
    const params: any = {};
    if (subjectName && subjectName !== 'ALL') params.subjectName = subjectName;
    if (search) params.search = search;

    const response = await apiClient.get('/workspace/notes', { params });
    return response.data.data;
  },

  async createNote(data: {
    title: string;
    content: string;
    subjectName?: string;
    chapterTitle?: string;
    lessonId?: string;
    isAiGen?: boolean;
  }): Promise<UserNoteItem> {
    const response = await apiClient.post('/workspace/notes', data);
    return response.data.data;
  },

  async updateNote(
    noteId: string,
    data: {
      title?: string;
      content?: string;
      subjectName?: string;
      chapterTitle?: string;
    }
  ): Promise<UserNoteItem> {
    const response = await apiClient.put(`/workspace/notes/${noteId}`, data);
    return response.data.data;
  },

  async deleteNote(noteId: string): Promise<void> {
    await apiClient.delete(`/workspace/notes/${noteId}`);
  },

  // Daily Study Goals
  async getStudyGoals(date?: string): Promise<StudyGoalItem[]> {
    const params: any = {};
    if (date) params.date = date;

    const response = await apiClient.get('/workspace/study-goals', { params });
    return response.data.data;
  },

  async createStudyGoal(data: {
    title: string;
    targetMinutes: number;
    subjectName?: string;
    date?: string;
  }): Promise<StudyGoalItem> {
    const response = await apiClient.post('/workspace/study-goals', data);
    return response.data.data;
  },

  async updateStudyGoal(
    goalId: string,
    data: {
      completedMinutes?: number;
      isCompleted?: boolean;
    }
  ): Promise<StudyGoalItem> {
    const response = await apiClient.patch(`/workspace/study-goals/${goalId}`, data);
    return response.data.data;
  },

  async deleteStudyGoal(goalId: string): Promise<void> {
    await apiClient.delete(`/workspace/study-goals/${goalId}`);
  },

  // Stats
  async getWorkspaceStats(): Promise<WorkspaceStats> {
    const response = await apiClient.get('/workspace/stats');
    return response.data.data;
  },
};
