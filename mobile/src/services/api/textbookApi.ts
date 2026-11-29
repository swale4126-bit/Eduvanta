import { apiClient, resolveApiBaseUrl } from './apiClient';

export interface TableOfContentsTopic {
  id?: string;
  title: string;
  description?: string;
  page: number;
  lessonId?: string;
}

export interface TableOfContentsUnit {
  unitNumber: number;
  title: string;
  description?: string;
  startPage: number;
  topics?: TableOfContentsTopic[];
}

export interface TextbookBookmark {
  id: string;
  pageNumber: number;
  title?: string;
  createdAt: string;
}

export interface TextbookHighlight {
  id: string;
  pageNumber: number;
  colorHex: string;
  selectedText?: string;
  noteText?: string;
  createdAt: string;
}

export interface TextbookProgress {
  lastReadPage: number;
  totalPages: number;
  percentComplete: number;
  preferredTheme: string;
  zoomLevel: number;
}

export interface TextbookDetails {
  id: string;
  subjectId: string;
  title: string;
  gradeLevel: number;
  totalPages: number;
  frontMatterPages?: number;
  fileSizeBytes: number;
  editionYear: string;
  tableOfContents: TableOfContentsUnit[];
  subject: {
    id: string;
    name: string;
    code: string;
    colorHex: string;
    stream: string;
    grade: {
      level: number;
      name: string;
    };
  };
  userProgress?: TextbookProgress | null;
  bookmarks?: TextbookBookmark[];
  highlights?: TextbookHighlight[];
}

export const textbookApi = {
  async fetchTextbooks(gradeLevel?: number, stream?: string) {
    const params: any = {};
    if (gradeLevel) params.gradeLevel = gradeLevel;
    if (stream) params.stream = stream;
    const response = await apiClient.get('/textbooks', { params });
    return response.data.data;
  },

  async fetchTextbookBySubject(subjectId: string): Promise<TextbookDetails> {
    try {
      const response = await apiClient.get(`/textbooks/subject/${subjectId}`);
      if (response.data?.data) return response.data.data;
    } catch {
      // Offline fallback
    }

    // Build authentic offline textbook details
    const { getOfflineSubjectDetails } = require('../../constants/offlineCurriculum');
    const sub = getOfflineSubjectDetails(subjectId);
    const subName = sub?.name || 'Ethiopian Curriculum';
    const gradeLevel = sub?.grade?.level || 9;

    return {
      id: `tb-offline-${subjectId}`,
      subjectId,
      title: `Ethiopian Grade ${gradeLevel} ${subName} Student Textbook`,
      gradeLevel,
      totalPages: (sub?.chapters?.length || 6) * 32,
      fileSizeBytes: 24500000,
      editionYear: '2016 E.C. (New Ethiopian Curriculum Framework)',
      tableOfContents: (sub?.chapters || []).map((ch: any, idx: number) => ({
        unitNumber: ch.number,
        title: ch.title,
        description: ch.description,
        startPage: idx * 30 + 1,
        topics: (ch.topics || []).map((t: any, tidx: number) => ({
          id: t.id,
          title: t.title,
          description: t.description,
          page: idx * 30 + tidx * 6 + 1,
          lessonId: t.lessons?.[0]?.id || `les-${t.id}`,
        })),
      })),
      subject: {
        id: sub?.id || subjectId,
        name: subName,
        code: sub?.code || 'SUB',
        colorHex: sub?.colorHex || '#2563EB',
        stream: sub?.stream || 'GENERAL',
        grade: {
          level: gradeLevel,
          name: `Grade ${gradeLevel}`,
        },
      },
      userProgress: {
        lastReadPage: 1,
        totalPages: (sub?.chapters?.length || 6) * 32,
        percentComplete: 5,
        preferredTheme: 'original',
        zoomLevel: 1.0,
      },
      bookmarks: [],
      highlights: [],
    };
  },

  async fetchTextbookById(textbookId: string): Promise<TextbookDetails> {
    const response = await apiClient.get(`/textbooks/${textbookId}`);
    return response.data.data;
  },

  getPdfStreamUrl(textbookId: string): string {
    const base = apiClient.defaults.baseURL || resolveApiBaseUrl();
    const cleanId = textbookId.replace('tb-offline-', '');
    return `${base}/textbooks/${cleanId}/file.pdf`;
  },

  getExamPdfStreamUrl(examId: string, type: 'paper' | 'solution' = 'paper'): string {
    const base = apiClient.defaults.baseURL || resolveApiBaseUrl();
    return `${base}/practice/exams/${examId}/file.pdf?type=${type}`;
  },

  async saveProgress(textbookId: string, data: {
    lastReadPage: number;
    preferredTheme?: string;
    zoomLevel?: number;
  }): Promise<TextbookProgress> {
    const response = await apiClient.post(`/textbooks/${textbookId}/progress`, data);
    return response.data.data;
  },

  async fetchBookmarks(textbookId: string): Promise<TextbookBookmark[]> {
    const response = await apiClient.get(`/textbooks/${textbookId}/bookmarks`);
    return response.data.data;
  },

  async addBookmark(textbookId: string, pageNumber: number, title?: string): Promise<TextbookBookmark> {
    const response = await apiClient.post(`/textbooks/${textbookId}/bookmarks`, { pageNumber, title });
    return response.data.data;
  },

  async deleteBookmark(textbookId: string, bookmarkId: string): Promise<void> {
    await apiClient.delete(`/textbooks/${textbookId}/bookmarks/${bookmarkId}`);
  },

  async fetchHighlights(textbookId: string): Promise<TextbookHighlight[]> {
    const response = await apiClient.get(`/textbooks/${textbookId}/highlights`);
    return response.data.data;
  },

  async addHighlight(textbookId: string, data: {
    pageNumber: number;
    colorHex?: string;
    selectedText?: string;
    noteText?: string;
  }): Promise<TextbookHighlight> {
    const response = await apiClient.post(`/textbooks/${textbookId}/highlights`, data);
    return response.data.data;
  },

  async deleteHighlight(textbookId: string, highlightId: string): Promise<void> {
    await apiClient.delete(`/textbooks/${textbookId}/highlights/${highlightId}`);
  },

  // Lab Experiment Reports
  async saveLabReport(labId: string, data: {
    title: string;
    hypothesis?: string;
    variablesData: any;
    observations: string;
    conclusions?: string;
  }) {
    const response = await apiClient.post(`/curriculum/labs/${labId}/reports`, data);
    return response.data.data;
  },

  async fetchLabReports(labId?: string) {
    const url = labId ? `/curriculum/labs/${labId}/reports` : `/curriculum/reports/my-workspace`;
    const response = await apiClient.get(url);
    return response.data.data;
  },

  async deleteLabReport(reportId: string) {
    await apiClient.delete(`/curriculum/reports/${reportId}`);
  }
};
