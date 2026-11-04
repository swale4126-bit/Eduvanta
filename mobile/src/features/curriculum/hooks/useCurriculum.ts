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
import { getSubjectsByStream, SubjectMeta } from '../../../constants/curriculum';
import { useLessonProgressStore } from '../../../store/useLessonProgressStore';

export const useGradesQuery = () => {
  return useQuery<BackendGrade[]>({
    queryKey: ['curriculum', 'grades'],
    queryFn: () => curriculumApi.getGrades(),
    staleTime: 1000 * 60 * 30, // 30 minutes cache
  });
};

export const useSubjectsQuery = (gradeLevel: number | null, stream: string | null) => {
  return useQuery<SubjectMeta[]>({
    queryKey: ['curriculum', 'subjects', gradeLevel, stream],
    queryFn: async () => {
      if (!gradeLevel) return [];

      try {
        const backendSubjects = await curriculumApi.getSubjects(gradeLevel, stream || undefined);
        return backendSubjects.map((s: BackendSubject) => {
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
          }

          return {
            id: s.id,
            code: s.code,
            name: s.name,
            icon,
            themeKey,
            chapters: s._count?.chapters || 10,
            stream: s.stream,
          };
        });
      } catch {
        // Offline / Network Fallback to static curriculum data
        return getSubjectsByStream(gradeLevel, (stream as any) ?? 'GENERAL');
      }
    },
    enabled: !!gradeLevel,
    staleTime: 1000 * 60 * 15,
  });
};

export const useSubjectDetailsQuery = (subjectIdOrCode: string | null) => {
  return useQuery<BackendSubjectDetails | null>({
    queryKey: ['curriculum', 'subjectDetails', subjectIdOrCode],
    queryFn: async () => {
      if (!subjectIdOrCode) return null;
      try {
        return await curriculumApi.getSubjectDetails(subjectIdOrCode);
      } catch {
        // Fallback for offline viewing
        return null;
      }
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
        return await curriculumApi.getChapterDetails(chapterId);
      } catch {
        return null;
      }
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
          // Cache locally for offline resilience
          useLessonProgressStore.getState().cacheLesson(lesson);
        }
        return lesson;
      } catch (err) {
        // Fallback to offline cached lesson if available
        const cached = useLessonProgressStore.getState().cachedLessons[lessonId];
        if (cached) {
          return cached;
        }
        throw err;
      }
    },
    enabled: !!lessonId,
    staleTime: 1000 * 60 * 15,
  });
};
