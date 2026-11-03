// Curriculum Data Hooks with TanStack Query and Offline Fallback

import { useQuery } from '@tanstack/react-query';
import { curriculumApi, BackendSubject, BackendGrade } from '../../../services/api/curriculumApi';
import { getSubjectsByStream, SubjectMeta } from '../../../constants/curriculum';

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
        // Map backend entities to SubjectMeta representation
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
    staleTime: 1000 * 60 * 15, // 15 minutes
  });
};
