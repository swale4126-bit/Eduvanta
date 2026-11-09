// Curriculum Data Hooks with TanStack Query and Offline Fallback

import { useQuery } from '@tanstack/react-query';
import {
  curriculumApi,
  BackendSubject,
  BackendGrade,
  BackendSubjectDetails,
  BackendChapterDetails,
  BackendLessonDetails,
} from '../../../services/api/curriculumApi';
import { SubjectMeta } from '../../../constants/curriculum';
import {
  getOfflineSubjects,
  getOfflineSubjectDetails,
  getOfflineChapterDetails,
  getOfflineLessonDetails,
} from '../../../constants/offlineCurriculum';
import { useLessonProgressStore } from '../../../store/useLessonProgressStore';

function mapSubjectToMeta(s: BackendSubject): SubjectMeta {
  let themeKey = 'physics';
  let icon = '📖';

  const lower = s.name.toLowerCase();
  if (lower.includes('physic')) {
    themeKey = 'physics';
    icon = '⚡';
  } else if (lower.includes('chem')) {
    themeKey = 'chemistry';
    icon = '⚗️';
  } else if (lower.includes('bio')) {
    themeKey = 'biology';
    icon = '🧬';
  } else if (lower.includes('math')) {
    themeKey = 'math';
    icon = '📐';
  } else if (lower.includes('eng')) {
    themeKey = 'english';
    icon = '📖';
  } else if (lower.includes('geo')) {
    themeKey = 'geography';
    icon = '🌍';
  } else if (lower.includes('hist')) {
    themeKey = 'history';
    icon = '📜';
  } else if (lower.includes('econ')) {
    themeKey = 'economics';
    icon = '💹';
  } else if (lower.includes('apt')) {
    themeKey = 'math';
    icon = '🧠';
  }

  return {
    id: s.id,
    code: s.code,
    name: s.name,
    icon,
    themeKey,
    chapters: s._count?.chapters || 8,
    stream: s.stream,
  };
}

export const useGradesQuery = () => {
  return useQuery<BackendGrade[]>({
    queryKey: ['curriculum', 'grades'],
    queryFn: async () => {
      try {
        return await curriculumApi.getGrades();
      } catch {
        return [
          { id: 'grade-9', level: 9, name: 'Grade 9', description: 'Ethiopian General Secondary Education - Year 1', _count: { subjects: 8 } },
          { id: 'grade-10', level: 10, name: 'Grade 10', description: 'Ethiopian General Secondary Education - Year 2', _count: { subjects: 8 } },
          { id: 'grade-11', level: 11, name: 'Grade 11', description: 'Ethiopian Preparatory Secondary Education', _count: { subjects: 10 } },
          { id: 'grade-12', level: 12, name: 'Grade 12', description: 'Ethiopian Preparatory - University Entrance Prep', _count: { subjects: 12 } },
        ];
      }
    },
    staleTime: 1000 * 60 * 30, // 30 minutes cache
  });
};

export const useSubjectsQuery = (gradeLevel: number | null, stream: string | null) => {
  return useQuery<SubjectMeta[]>({
    queryKey: ['curriculum', 'subjects', gradeLevel, stream],
    queryFn: async () => {
      const targetGrade = gradeLevel || 9;

      try {
        const backendSubjects = await curriculumApi.getSubjects(targetGrade, stream || undefined);
        if (backendSubjects && backendSubjects.length > 0) {
          return backendSubjects.map(mapSubjectToMeta);
        }
      } catch {
        // Fall through to offline cache
      }

      // Offline / Network Fallback with complete curriculum
      const offlineSubs = getOfflineSubjects(targetGrade, stream || undefined);
      return offlineSubs.map(mapSubjectToMeta);
    },
    enabled: true,
    staleTime: 1000 * 60 * 15,
  });
};

export const useSubjectDetailsQuery = (subjectIdOrCode: string | null) => {
  return useQuery<BackendSubjectDetails | null>({
    queryKey: ['curriculum', 'subjectDetails', subjectIdOrCode],
    queryFn: async () => {
      if (!subjectIdOrCode) return null;
      try {
        const live = await curriculumApi.getSubjectDetails(subjectIdOrCode);
        if (live) return live;
      } catch {
        // Fall through to offline curriculum
      }

      // Offline viewing
      return getOfflineSubjectDetails(subjectIdOrCode);
    },
    enabled: !!subjectIdOrCode,
    staleTime: 1000 * 60 * 15,
  });
};

export const useChapterDetailsQuery = (chapterId: string | null) => {
  return useQuery<BackendChapterDetails | null>({
    queryKey: ['curriculum', 'chapterDetails', chapterId],
    queryFn: async () => {
      if (!chapterId) return null;
      try {
        const live = await curriculumApi.getChapterDetails(chapterId);
        if (live) return live;
      } catch {
        // Fall through to offline
      }
      return getOfflineChapterDetails(chapterId);
    },
    enabled: !!chapterId,
    staleTime: 1000 * 60 * 15,
  });
};

export const useLessonDetailsQuery = (lessonId: string | null) => {
  return useQuery<BackendLessonDetails | null>({
    queryKey: ['curriculum', 'lessonDetails', lessonId],
    queryFn: async () => {
      if (!lessonId) return null;
      try {
        const lesson = await curriculumApi.getLesson(lessonId);
        if (lesson) {
          useLessonProgressStore.getState().cacheLesson(lesson);
          return lesson;
        }
      } catch {
        // Check cache then offline
      }

      const cached = useLessonProgressStore.getState().cachedLessons[lessonId];
      if (cached) return cached;
      return getOfflineLessonDetails(lessonId);
    },
    enabled: !!lessonId,
    staleTime: 1000 * 60 * 15,
  });
};
