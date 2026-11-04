// Curriculum Subject Metadata Constants
// Aligned with Eduvanta Charter §9.2–9.4

export interface SubjectMeta {
  id?: string;
  code: string;
  name: string;
  icon: string;
  themeKey: string;
  chapters: number;
  stream: 'GENERAL' | 'NATURAL_SCIENCE' | 'SOCIAL_SCIENCE';
}

// Grade 9 & 10 — General (no stream separation)
const GRADE_9_10_SUBJECTS: SubjectMeta[] = [
  { code: 'ENG',  name: 'English',    icon: '📖', themeKey: 'english',   chapters: 10, stream: 'GENERAL' },
  { code: 'MATH', name: 'Mathematics', icon: '📐', themeKey: 'math',      chapters: 12, stream: 'GENERAL' },
  { code: 'BIO',  name: 'Biology',     icon: '🧬', themeKey: 'biology',   chapters: 9,  stream: 'GENERAL' },
  { code: 'CHEM', name: 'Chemistry',   icon: '⚗️', themeKey: 'chemistry', chapters: 10, stream: 'GENERAL' },
  { code: 'PHY',  name: 'Physics',     icon: '⚡', themeKey: 'physics',   chapters: 11, stream: 'GENERAL' },
  { code: 'GEO',  name: 'Geography',   icon: '🌍', themeKey: 'geography', chapters: 8,  stream: 'GENERAL' },
  { code: 'HIST', name: 'History',     icon: '📜', themeKey: 'history',   chapters: 9,  stream: 'GENERAL' },
  { code: 'ECON', name: 'Economics',   icon: '💹', themeKey: 'economics', chapters: 8,  stream: 'GENERAL' },
];

// Grade 11 & 12 — Natural Science stream
const NATURAL_SCIENCE_SUBJECTS: SubjectMeta[] = [
  { code: 'ENG',       name: 'English',           icon: '📖', themeKey: 'english',   chapters: 8,  stream: 'NATURAL_SCIENCE' },
  { code: 'MATH-NAT',  name: 'Mathematics',       icon: '📐', themeKey: 'math',      chapters: 14, stream: 'NATURAL_SCIENCE' },
  { code: 'PHY-ADV',   name: 'Physics',            icon: '⚡', themeKey: 'physics',   chapters: 13, stream: 'NATURAL_SCIENCE' },
  { code: 'CHEM-ADV',  name: 'Chemistry',          icon: '⚗️', themeKey: 'chemistry', chapters: 12, stream: 'NATURAL_SCIENCE' },
  { code: 'BIO-ADV',   name: 'Biology',            icon: '🧬', themeKey: 'biology',   chapters: 11, stream: 'NATURAL_SCIENCE' },
];

// Grade 11 & 12 — Social Science stream
const SOCIAL_SCIENCE_SUBJECTS: SubjectMeta[] = [
  { code: 'ENG',       name: 'English',           icon: '📖', themeKey: 'english',   chapters: 8,  stream: 'SOCIAL_SCIENCE' },
  { code: 'MATH-SOC',  name: 'Mathematics',       icon: '📐', themeKey: 'math',      chapters: 10, stream: 'SOCIAL_SCIENCE' },
  { code: 'GEO-ADV',   name: 'Geography',         icon: '🌍', themeKey: 'geography', chapters: 10, stream: 'SOCIAL_SCIENCE' },
  { code: 'HIST-ADV',  name: 'History',           icon: '📜', themeKey: 'history',   chapters: 10, stream: 'SOCIAL_SCIENCE' },
  { code: 'ECON-ADV',  name: 'Economics',         icon: '💹', themeKey: 'economics', chapters: 9,  stream: 'SOCIAL_SCIENCE' },
];

/** Returns the correct subject list for a grade level.
 *  For Grades 11–12, returns the stream-appropriate subjects.
 *  For Grades 9–10, returns the general subject set. */
export const SUBJECTS_BY_GRADE: Record<number, SubjectMeta[]> = {
  9: GRADE_9_10_SUBJECTS,
  10: GRADE_9_10_SUBJECTS,
  11: [...NATURAL_SCIENCE_SUBJECTS, ...SOCIAL_SCIENCE_SUBJECTS],
  12: [...NATURAL_SCIENCE_SUBJECTS, ...SOCIAL_SCIENCE_SUBJECTS],
};

/** Filter a Grade 11/12 subject list by stream */
export const getSubjectsByStream = (
  grade: number,
  stream: 'NATURAL_SCIENCE' | 'SOCIAL_SCIENCE' | 'GENERAL'
): SubjectMeta[] => {
  const all = SUBJECTS_BY_GRADE[grade] ?? [];
  if (stream === 'GENERAL') return all.filter((s) => s.stream === 'GENERAL');
  return all.filter((s) => s.stream === stream || s.stream === 'GENERAL');
};
