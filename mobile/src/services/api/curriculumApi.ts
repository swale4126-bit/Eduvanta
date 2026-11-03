// Curriculum API Calls

import { apiClient } from './apiClient';

export interface BackendGrade {
  id: string;
  level: number;
  name: string;
  description: string | null;
  _count: {
    subjects: number;
  };
}

export interface BackendSubject {
  id: string;
  name: string;
  code: string;
  gradeId: string;
  stream: 'GENERAL' | 'NATURAL_SCIENCE' | 'SOCIAL_SCIENCE';
  iconUrl: string | null;
  colorHex: string | null;
  orderIndex: number;
  _count: {
    chapters: number;
  };
}

export interface BackendTopic {
  id: string;
  title: string;
  number: number;
  description: string | null;
  _count: {
    lessons: number;
    questions: number;
  };
}

export interface BackendChapter {
  id: string;
  title: string;
  number: number;
  description: string | null;
  topics: BackendTopic[];
}

export interface BackendSubjectDetails extends BackendSubject {
  grade: BackendGrade;
  chapters: BackendChapter[];
}

export interface BackendLesson {
  id: string;
  title: string;
  orderIndex: number;
  durationMin: number;
  contentBody: string;
  sourceRef: string | null;
  videoUrl: string | null;
}

export const curriculumApi = {
  getGrades: async (): Promise<BackendGrade[]> => {
    const res = await apiClient.get<{ success: boolean; data: BackendGrade[] }>('/curriculum/grades');
    return res.data.data;
  },

  getSubjects: async (gradeLevel: number, stream?: string): Promise<BackendSubject[]> => {
    const url = `/curriculum/grades/${gradeLevel}/subjects${stream ? `?stream=${stream}` : ''}`;
    const res = await apiClient.get<{ success: boolean; data: BackendSubject[] }>(url);
    return res.data.data;
  },

  getSubjectDetails: async (subjectId: string): Promise<BackendSubjectDetails> => {
    const res = await apiClient.get<{ success: boolean; data: BackendSubjectDetails }>(`/curriculum/subjects/${subjectId}`);
    return res.data.data;
  },

  getLesson: async (lessonId: string): Promise<BackendLesson> => {
    const res = await apiClient.get<{ success: boolean; data: BackendLesson }>(`/curriculum/lessons/${lessonId}`);
    return res.data.data;
  },
};
