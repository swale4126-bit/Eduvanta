// Curriculum API Calls

import { apiClient } from './apiClient';
import offlinePracticalActivities from '../../data/practicalActivitiesInventory.json';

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

export interface VirtualLabItem {
  id: string;
  title: string;
  templateType:
    | 'PENDULUM'
    | 'CIRCUIT'
    | 'TITRATION'
    | 'ENZYME_KINETICS'
    | 'MARKET_EQUILIBRIUM'
    | 'REACTION_MASS'
    | 'MICROSCOPE_CELL'
    | 'VERNIER_CALIPER';
  description: string;
  learningObjectives: string | null;
  parametersConfig: any;
  isVerified: boolean;
  subject: {
    id: string;
    name: string;
    code: string;
    colorHex: string | null;
    grade?: { level: number; name: string };
  };
  topic?: {
    id: string;
    title: string;
  } | null;
}

export interface PracticalActivityItem {
  id: string;
  activityCode: string;
  gradeLevel: number;
  subject: string;
  stream: string;
  chapterNumber?: number;
  chapterTitle?: string;
  textbookName: string;
  pageNumber: number;
  title: string;
  learningFormat:
    | 'VIRTUAL_WORKBENCH'
    | 'INTERACTIVE_SIMULATION'
    | 'SCIENTIFIC_ANIMATION'
    | 'INTERACTIVE_DIAGRAM'
    | 'INTERACTIVE_MEASUREMENT'
    | 'GUIDED_INVESTIGATION'
    | 'CLASSROOM_DEMONSTRATION'
    | 'DATA_OBSERVATION'
    | 'FIELDWORK';
  objective: string;
  materialsRequired: string[];
  safetyPrecautions: string[];
  procedureSummary: string;
  expectedObservations: string;
  scientificExplanation: string;
  workbenchLabId?: string;
  isVerified: boolean;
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
        prompt: 'Curriculum question',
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

  getVirtualLabs: async (subjectId?: string, topicId?: string): Promise<VirtualLabItem[]> => {
    try {
      const params = new URLSearchParams();
      if (subjectId) params.append('subjectId', subjectId);
      if (topicId) params.append('topicId', topicId);
      const queryStr = params.toString() ? `?${params.toString()}` : '';
      const res = await apiClient.get<{ success: boolean; data: VirtualLabItem[] }>(`/curriculum/labs${queryStr}`);
      return res.data.data;
    } catch {
      return [
        {
          id: 'lab-pendulum',
          title: 'Simple Harmonic Motion: Interactive Pendulum Simulation',
          templateType: 'PENDULUM',
          description: 'Investigate how pendulum length, bob mass, and planetary gravitational acceleration govern the period of oscillation T = 2π√(L/g).',
          learningObjectives: 'Confirm independence of period from mass and verify the square root relation between period and length.',
          parametersConfig: {
            lengthMeters: { default: 1.0, min: 0.1, max: 2.5, step: 0.1, unit: 'm' },
            massKg: { default: 0.5, min: 0.1, max: 3.0, step: 0.1, unit: 'kg' },
            gravity: { default: 9.8, options: [{ name: 'Earth', g: 9.8 }, { name: 'Moon', g: 1.62 }, { name: 'Jupiter', g: 24.79 }, { name: 'Mars', g: 3.7 }] },
            initialAngleDeg: { default: 15, min: 5, max: 30, step: 1, unit: '°' },
          },
          isVerified: true,
          subject: { id: 'sub-phy-9', name: 'Physics', code: 'PHY', colorHex: '#6366F1', grade: { level: 9, name: 'Grade 9' } },
          topic: { id: 'top-uniform-acc', title: 'Uniform Acceleration & Harmonic Oscillations' },
        },
        {
          id: 'lab-circuit',
          title: 'Ohm’s Law & DC Resistor Circuit Lab',
          templateType: 'CIRCUIT',
          description: 'Construct a closed direct-current circuit to verify the fundamental relationship between voltage, current, and electrical resistance V = IR.',
          learningObjectives: 'Measure potential difference and current to compute unknown resistance and analyze power dissipation P = I²R.',
          parametersConfig: {
            voltageVolts: { default: 9.0, min: 1.0, max: 24.0, step: 0.5, unit: 'V' },
            resistorOhms: { default: 100, min: 10, max: 1000, step: 10, unit: 'Ω' },
            temperatureKelvin: { default: 293, min: 250, max: 373, step: 5, unit: 'K' },
          },
          isVerified: true,
          subject: { id: 'sub-phy-10', name: 'Physics', code: 'PHY', colorHex: '#6366F1', grade: { level: 10, name: 'Grade 10' } },
          topic: { id: 'top-circuit', title: 'Electric Circuits & Ohm’s Law' },
        },
        {
          id: 'lab-titration',
          title: 'Acid-Base Neutralization Titration & pH Curve',
          templateType: 'TITRATION',
          description: 'Titrate 0.1 M HCl against NaOH to generate the full sigmoidal pH titration curve and observe indicator color transition at equivalence.',
          learningObjectives: 'Determine analyte concentration from titrant volume and analyze the steep equivalence point buffering inflection.',
          parametersConfig: {
            acidVolumeMl: { default: 25.0, min: 10.0, max: 50.0, step: 1.0, unit: 'mL' },
            acidMolarity: { default: 0.1, min: 0.01, max: 1.0, step: 0.01, unit: 'M' },
            baseMolarity: { default: 0.1, min: 0.01, max: 1.0, step: 0.01, unit: 'M' },
            indicator: { default: 'Phenolphthalein', options: [{ name: 'Phenolphthalein', pKa: 9.3 }, { name: 'Methyl Orange', pKa: 3.7 }, { name: 'Bromothymol Blue', pKa: 7.0 }] },
          },
          isVerified: true,
          subject: { id: 'sub-chem-12', name: 'Chemistry', code: 'CHEM-NAT', colorHex: '#EC4899', grade: { level: 12, name: 'Grade 12' } },
          topic: { id: 'top-titration', title: 'Acid-Base Equilibria & Titrations' },
        },
        {
          id: 'lab-enzyme',
          title: 'Enzyme Catalysis & Reaction Kinetics Lab',
          templateType: 'ENZYME_KINETICS',
          description: 'Simulate catalase breakdown of hydrogen peroxide (H₂O₂) under varying temperatures, pH environments, and substrate concentrations.',
          learningObjectives: 'Model the optimum temperature of human enzymes (37°C), observe thermal denaturation, and verify Michaelis-Menten saturation.',
          parametersConfig: {
            temperatureCelsius: { default: 37, min: 0, max: 80, step: 1, unit: '°C' },
            pHLevel: { default: 7.0, min: 2.0, max: 12.0, step: 0.5, unit: 'pH' },
            substrateConcentrationMm: { default: 10, min: 1, max: 50, step: 2, unit: 'mM' },
            inhibitorPresent: { default: false, type: 'boolean' },
          },
          isVerified: true,
          subject: { id: 'sub-bio-12', name: 'Biology', code: 'BIO-NAT', colorHex: '#10B981', grade: { level: 12, name: 'Grade 12' } },
          topic: { id: 'top-enzyme', title: 'Enzyme Kinetics & Catalytic Mechanisms' },
        },
        {
          id: 'lab-equilibrium',
          title: 'Market Equilibrium & Price Elasticity Simulator',
          templateType: 'MARKET_EQUILIBRIUM',
          description: 'Manipulate market supply, consumer income, and production costs to visualize dynamic price adjustments, shortages, and consumer surplus.',
          learningObjectives: 'Understand market clearing price formation and the distortionary consequences of binding price ceilings and price floors.',
          parametersConfig: {
            demandShift: { default: 0, min: -50, max: 50, step: 5, unit: '%' },
            supplyShift: { default: 0, min: -50, max: 50, step: 5, unit: '%' },
            priceCeilingEnabled: { default: false, type: 'boolean' },
            priceCeilingValue: { default: 15, min: 5, max: 40, step: 1, unit: 'ETB' },
          },
          isVerified: true,
          subject: { id: 'sub-econ-9', name: 'Economics', code: 'ECON', colorHex: '#EAB308', grade: { level: 9, name: 'Grade 9' } },
          topic: { id: 'top-equilibrium', title: 'Market Equilibrium: Supply & Demand' },
        },
        {
          id: 'lab-reaction-mass',
          title: 'Conservation of Mass & Precipitation Reaction Lab (Exp 3.1)',
          templateType: 'REACTION_MASS',
          description: 'Verify Lavoisier’s Law of Conservation of Mass by mixing silver nitrate and hydrochloric acid inside a stoppered flask on a digital precision balance.',
          learningObjectives: 'Confirm that mass is conserved in a closed chemical reaction and observe precipitation of white silver chloride (AgCl).',
          parametersConfig: {
            hclVolumeMl: { default: 20, min: 10, max: 50, step: 5, unit: 'mL' },
            agNo3VolumeMl: { default: 10, min: 5, max: 25, step: 5, unit: 'mL' },
          },
          isVerified: true,
          subject: { id: 'sub-chem-9', name: 'Chemistry', code: 'CHEM', colorHex: '#EC4899', grade: { level: 9, name: 'Grade 9' } },
          topic: { id: 'top-conservation-mass', title: 'Structure of the Atom & Chemical Reactions' },
        },
        {
          id: 'lab-microscope',
          title: 'Compound Light Microscope & Cell Biology Studio',
          templateType: 'MICROSCOPE_CELL',
          description: 'Operate a high-resolution compound light microscope: adjust coarse and fine focus knobs, switch magnification from 40x to 400x, and explore plant and animal cell structures.',
          learningObjectives: 'Distinguish plant cell walls and vacuoles from animal cell membranes, discover cell organelles, and understand histological staining.',
          parametersConfig: {
            objectiveMag: { default: 10, options: [4, 10, 40] },
            stain: { default: 'IODINE', options: ['NONE', 'IODINE', 'METHYLENE_BLUE'] },
          },
          isVerified: true,
          subject: { id: 'sub-bio-9', name: 'Biology', code: 'BIO', colorHex: '#10B981', grade: { level: 9, name: 'Grade 9' } },
          topic: { id: 'top-cell-microscopy', title: 'Cells & Microscopy' },
        },
        {
          id: 'lab-vernier',
          title: 'Vernier Caliper & Precision Measurement Workbench',
          templateType: 'VERNIER_CALIPER',
          description: 'Measure cylinder diameter, ball bearing radius, and beaker depth with 0.1 mm precision using main and sliding vernier scales.',
          learningObjectives: 'Eliminate parallax error, master vernier coincidence reading, and record precision dimensions.',
          parametersConfig: {
            leastCount: 0.1,
          },
          isVerified: true,
          subject: { id: 'sub-phy-9', name: 'Physics', code: 'PHY', colorHex: '#6366F1', grade: { level: 9, name: 'Grade 9' } },
          topic: { id: 'top-measurement-caliper', title: 'Physical Quantities & Measurement' },
        },
      ];
    }
  },

  getVirtualLabById: async (labId: string): Promise<VirtualLabItem> => {
    try {
      const res = await apiClient.get<{ success: boolean; data: VirtualLabItem }>(`/curriculum/labs/${labId}`);
      return res.data.data;
    } catch {
      const all = await curriculumApi.getVirtualLabs();
      const match = all.find((l) => l.id === labId);
      if (match) return match;
      return all[0];
    }
  },

  /**
   * Retrieve textbook-driven practical activities inventory across Grades 9-12
   * Seamlessly falls back to local offline authentic Ethiopian inventory if network/server is unreachable.
   */
  getPracticalActivities: async (params?: {
    gradeLevel?: number;
    chapterNumber?: number;
    subject?: string;
    format?: string;
    search?: string;
    limit?: number;
    offset?: number;
  }): Promise<{ total: number; offset: number; limit: number; items: PracticalActivityItem[] }> => {
    try {
      const res = await apiClient.get<{
        success: boolean;
        data: { total: number; offset: number; limit: number; items: PracticalActivityItem[] };
      }>('/curriculum/practical-activities', { params });
      if (res.data?.data?.items && res.data.data.items.length > 0) {
        return res.data.data;
      }
    } catch {
      // Offline fallback when network is unreachable, phone is on cellular, or hotspot is disabled
    }

    // Local offline filtering from authentic Ethiopian MoE inventory (1,224 activities)
    let items = (offlinePracticalActivities as any[]) || [];
    if (params?.gradeLevel) {
      items = items.filter((a) => Number(a.gradeLevel) === Number(params.gradeLevel));
    }
    if (params?.chapterNumber !== undefined && !isNaN(params.chapterNumber)) {
      items = items.filter((a) => Number(a.chapterNumber) === Number(params.chapterNumber));
    }
    if (params?.subject) {
      items = items.filter((a) => a.subject.toLowerCase() === params.subject?.toLowerCase());
    }
    if (params?.format && params.format !== 'ALL') {
      items = items.filter((a) => a.learningFormat === params.format);
    }
    if (params?.search) {
      const q = params.search.toLowerCase();
      items = items.filter(
        (a) =>
          a.title.toLowerCase().includes(q) ||
          a.activityCode.toLowerCase().includes(q) ||
          a.objective.toLowerCase().includes(q)
      );
    }

    const total = items.length;
    const offset = params?.offset || 0;
    const limit = params?.limit !== undefined ? params.limit : 100;
    const paginated = limit > 0 ? items.slice(offset, offset + limit) : items.slice(offset);

    return {
      total,
      offset,
      limit,
      items: paginated as PracticalActivityItem[],
    };
  },

  getPracticalActivityById: async (id: string): Promise<PracticalActivityItem | null> => {
    try {
      const res = await apiClient.get<{ success: boolean; data: PracticalActivityItem }>(
        `/curriculum/practical-activities/${id}`
      );
      if (res.data?.data) return res.data.data;
    } catch {
      // Offline fallback
    }
    const found = (offlinePracticalActivities as any[]).find((a) => a.id === id);
    return (found as PracticalActivityItem) || null;
  },
};
