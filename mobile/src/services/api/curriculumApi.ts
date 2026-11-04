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

export interface BackendTopicWithLessons extends BackendTopic {
  lessons: {
    id: string;
    title: string;
    durationMin: number;
    status: string;
    orderIndex: number;
  }[];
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

export interface BackendChapterDetails extends BackendChapter {
  subject: BackendSubject & { grade: BackendGrade };
  topics: BackendTopicWithLessons[];
}

export interface BackendLessonSibling {
  id: string;
  title: string;
  orderIndex: number;
  durationMin: number;
}

export interface BackendLesson {
  id: string;
  title: string;
  orderIndex: number;
  durationMin: number;
  contentBody: string;
  sourceRef: string | null;
  videoUrl: string | null;
  status?: string;
  topic?: {
    id: string;
    title: string;
    number: number;
    chapter?: {
      id: string;
      title: string;
      number: number;
      subject?: {
        id: string;
        name: string;
        code: string;
        colorHex: string | null;
        grade?: {
          id: string;
          name: string;
          level: number;
        };
      };
    };
    lessons?: BackendLessonSibling[];
  };
}

export type BackendLessonDetails = BackendLesson;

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

  getSubjectDetails: async (subjectIdOrCode: string): Promise<BackendSubjectDetails> => {
    const res = await apiClient.get<{ success: boolean; data: BackendSubjectDetails }>(`/curriculum/subjects/${subjectIdOrCode}`);
    return res.data.data;
  },

  getChapterDetails: async (chapterId: string): Promise<BackendChapterDetails> => {
    const res = await apiClient.get<{ success: boolean; data: BackendChapterDetails }>(`/curriculum/chapters/${chapterId}`);
    return res.data.data;
  },

  getLesson: async (lessonId: string): Promise<BackendLessonDetails> => {
    const res = await apiClient.get<{ success: boolean; data: BackendLessonDetails }>(`/curriculum/lessons/${lessonId}`);
    return res.data.data;
  },
};
