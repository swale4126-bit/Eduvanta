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

export interface PrerequisiteTopic {
  id: string;
  title: string;
  number: number;
  description: string | null;
  gradeLevel: number;
  gradeName: string;
  subjectName: string;
  subjectCode: string;
  chapterNumber: number;
  chapterTitle: string;
  firstLessonId: string | null;
}

export interface QuestionPrerequisitesResponse {
  questionId: string;
  prompt: string;
  difficulty: string;
  learningObjective: string | null;
  sourceType?: string;
  sourceDocument?: string | null;
  sourceExplanationDoc?: string | null;
  testedConcept: {
    topicId: string;
    topicTitle: string;
    chapterTitle: string;
    subjectName: string;
    gradeLevel: number;
  };
  prerequisites: PrerequisiteTopic[];
  learningProgressionNotes: string;
}

export interface ReadinessCheckResponse {
  userGradeLevel: number;
  targetGradeLevel: number;
  isLevelAppropriate: boolean;
  readinessStatus: 'DIRECT_MATCH' | 'SCAFFOLDED_CHALLENGE' | 'PREREQUISITE_REQUIRED';
  recommendation: string;
  questionPrereq: QuestionPrerequisitesResponse;
}

export interface ProgressionStageTopic {
  id: string;
  number: number;
  title: string;
  prerequisiteCount: number;
  learningObjectives: string[];
  questionCount: number;
  lessonCount: number;
}

export interface ProgressionStageChapter {
  id: string;
  number: number;
  title: string;
  topics: ProgressionStageTopic[];
}

export interface ProgressionStage {
  subjectId: string;
  gradeLevel: number;
  gradeName: string;
  stream: string;
  code: string;
  colorHex: string | null;
  chapterCount: number;
  chapters: ProgressionStageChapter[];
}

export interface ProgressionGraphResponse {
  title: string;
  disciplines: Record<string, ProgressionStage[]>;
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

  getQuestionPrerequisites: async (questionId: string): Promise<QuestionPrerequisitesResponse> => {
    try {
      const res = await apiClient.get<{ success: boolean; data: QuestionPrerequisitesResponse }>(
        `/curriculum/questions/${questionId}/prerequisites`
      );
      return res.data.data;
    } catch {
      return {
        questionId,
        prompt: 'Physics question',
        difficulty: 'MEDIUM',
        learningObjective: 'Master secondary curriculum concepts',
        testedConcept: {
          topicId: 'top-1',
          topicTitle: 'Thermodynamics & Energy',
          chapterTitle: 'Heat Engines',
          subjectName: 'Physics',
          gradeLevel: 12,
        },
        prerequisites: [
          {
            id: 'prereq-1',
            title: 'Uniform Acceleration & Kinematics',
            number: 1,
            description: 'Foundation for rates of change and thermodynamic mechanical work',
            gradeLevel: 9,
            gradeName: 'Grade 9',
            subjectName: 'Physics',
            subjectCode: 'PHY-G9',
            chapterNumber: 1,
            chapterTitle: 'Kinematics in One Dimension',
            firstLessonId: 'lesson-1',
          },
        ],
        learningProgressionNotes:
          'This Grade 12 entrance question builds directly on foundational concepts from Grade 9. Master earlier prerequisites to build exam confidence.',
      };
    }
  },

  checkReadiness: async (userGradeLevel: number, questionId: string): Promise<ReadinessCheckResponse> => {
    try {
      const res = await apiClient.post<{ success: boolean; data: ReadinessCheckResponse }>(
        '/curriculum/check-readiness',
        { userGradeLevel, questionId }
      );
      return res.data.data;
    } catch {
      const prereq = await curriculumApi.getQuestionPrerequisites(questionId);
      const isDirect = userGradeLevel >= prereq.testedConcept.gradeLevel;
      return {
        userGradeLevel,
        targetGradeLevel: prereq.testedConcept.gradeLevel,
        isLevelAppropriate: isDirect || prereq.prerequisites.some((p) => p.gradeLevel <= userGradeLevel),
        readinessStatus: isDirect ? 'DIRECT_MATCH' : 'SCAFFOLDED_CHALLENGE',
        recommendation: isDirect
          ? 'You are well-prepared for this topic at your grade level.'
          : `Grade 9 Entrance Bridge: This question tests advanced concepts, but builds on Grade ${userGradeLevel} scientific foundations. Review the foundation below before solving!`,
        questionPrereq: prereq,
      };
    }
  },

  getProgressionGraph: async (subject?: string): Promise<ProgressionGraphResponse> => {
    try {
      const url = `/curriculum/progression/graph${subject ? `?subject=${subject}` : ''}`;
      const res = await apiClient.get<{ success: boolean; data: ProgressionGraphResponse }>(url);
      return res.data.data;
    } catch {
      // Offline fallback progression graph
      return {
        title: 'Ethiopian Secondary & University Entrance Examination Concept Progression',
        disciplines: {
          Physics: [
            {
              subjectId: 'sub-phy-9',
              gradeLevel: 9,
              gradeName: 'Grade 9',
              stream: 'GENERAL',
              code: 'PHY-G9',
              colorHex: '#6366F1',
              chapterCount: 3,
              chapters: [
                {
                  id: 'ch-9-1',
                  number: 1,
                  title: 'Physical Quantities & Measurement',
                  topics: [
                    { id: 'top-9-1', number: 1, title: 'Vectors and Scalars', prerequisiteCount: 0, learningObjectives: ['Distinguish scalars from vectors'], questionCount: 5, lessonCount: 2 },
                  ],
                },
                {
                  id: 'ch-9-2',
                  number: 2,
                  title: 'Kinematics in One Dimension',
                  topics: [
                    { id: 'top-9-2', number: 1, title: 'Uniform Acceleration', prerequisiteCount: 0, learningObjectives: ['Apply kinematic equations v = u + at'], questionCount: 6, lessonCount: 3 },
                  ],
                },
                {
                  id: 'ch-9-3',
                  number: 3,
                  title: 'Work, Energy & Power',
                  topics: [
                    { id: 'top-9-3', number: 1, title: 'Conservation of Mechanical Energy', prerequisiteCount: 1, learningObjectives: ['Analyze work-energy theorem'], questionCount: 4, lessonCount: 2 },
                  ],
                },
              ],
            },
            {
              subjectId: 'sub-phy-10',
              gradeLevel: 10,
              gradeName: 'Grade 10',
              stream: 'GENERAL',
              code: 'PHY-G10',
              colorHex: '#6366F1',
              chapterCount: 2,
              chapters: [
                {
                  id: 'ch-10-1',
                  number: 1,
                  title: 'Current Electricity & Circuits',
                  topics: [
                    { id: 'top-10-1', number: 1, title: 'Ohm’s Law & Resistor Networks', prerequisiteCount: 1, learningObjectives: ['Calculate V = IR and power dissipation'], questionCount: 5, lessonCount: 2 },
                  ],
                },
              ],
            },
            {
              subjectId: 'sub-phy-11',
              gradeLevel: 11,
              gradeName: 'Grade 11',
              stream: 'NATURAL_SCIENCE',
              code: 'PHY-G11-NAT',
              colorHex: '#6366F1',
              chapterCount: 2,
              chapters: [
                {
                  id: 'ch-11-1',
                  number: 1,
                  title: 'Two-Dimensional Motion & Projectiles',
                  topics: [
                    { id: 'top-11-1', number: 1, title: 'Projectile Motion & Trajectory', prerequisiteCount: 2, learningObjectives: ['Compute horizontal range and peak height'], questionCount: 6, lessonCount: 3 },
                  ],
                },
              ],
            },
            {
              subjectId: 'sub-phy-12',
              gradeLevel: 12,
              gradeName: 'Grade 12',
              stream: 'NATURAL_SCIENCE',
              code: 'PHY-G12-NAT',
              colorHex: '#6366F1',
              chapterCount: 2,
              chapters: [
                {
                  id: 'ch-12-1',
                  number: 1,
                  title: 'Thermodynamics & Heat Engines (EUEE Focus)',
                  topics: [
                    { id: 'top-12-1', number: 1, title: 'First Law of Thermodynamics & Carnot Cycles', prerequisiteCount: 2, learningObjectives: ['Calculate Carnot cycle efficiency'], questionCount: 5, lessonCount: 2 },
                  ],
                },
                {
                  id: 'ch-12-2',
                  number: 2,
                  title: 'Electromagnetism & Wave Optics (EUEE Focus)',
                  topics: [
                    { id: 'top-12-2', number: 1, title: 'Electromagnetic Induction & Faraday’s Law', prerequisiteCount: 2, learningObjectives: ['Apply Faraday law of induction'], questionCount: 5, lessonCount: 2 },
                  ],
                },
              ],
            },
          ],
        },
      };
    }
  },
};
