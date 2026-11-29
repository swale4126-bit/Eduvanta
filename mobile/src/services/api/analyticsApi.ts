// Analytics & Diagnostic API Service — Confirmed Weaknesses vs Prerequisite Knowledge Gaps

import { apiClient } from './apiClient';

export type DiagnosticClassification =
  | 'CONFIRMED_WEAKNESS'
  | 'PREREQUISITE_KNOWLEDGE_GAP'
  | 'MASTERED'
  | 'DEVELOPING';

export interface PrerequisiteTopicRef {
  id: string;
  title: string;
  chapterTitle: string;
  grade: number;
  subjectName: string;
  userAttempts: number;
  userAccuracy: number;
  status: 'MISSING_FOUNDATION' | 'WEAK_FOUNDATION' | 'SOLID_FOUNDATION' | 'UNTESTED';
}

export interface TopicDiagnosticItem {
  topicId: string;
  topicTitle: string;
  chapterId: string;
  chapterTitle: string;
  grade: number;
  subjectId: string;
  subjectName: string;
  subjectColorHex: string;
  classification: DiagnosticClassification;
  totalAttempts: number;
  correctAttempts: number;
  accuracyRate: number; // 0 - 100
  mistakeCount: number;
  confidenceScore: number; // 0 - 100
  rootCauseAnalysis: string;
  prerequisites: PrerequisiteTopicRef[];
  recommendedLabId?: string;
  recommendedLabTitle?: string;
  recommendedChapterId?: string;
  actionableAdvice: string;
}

export interface SubjectReadiness {
  subjectId: string;
  subjectName: string;
  colorHex: string;
  masteryPercentage: number;
  questionsAttempted: number;
  accuracyPercentage: number;
  confirmedWeaknessesCount: number;
  prerequisiteGapsCount: number;
  readinessBand: 'HIGH' | 'MEDIUM' | 'LOW';
}

export interface ExamYearPerformanceItem {
  year: number;
  questionsAttempted: number;
  correctCount: number;
  accuracyPercentage: number;
}

export interface RepeatedMistakeItem {
  questionId: string;
  prompt: string;
  subjectId: string;
  subjectName: string;
  topicId: string;
  topicTitle: string;
  gradeLevel: number;
  wrongCount: number;
  lastAttemptedAt: string;
}

export interface PerformanceTrendPoint {
  label: string;
  date: string;
  mode: 'PRACTICE' | 'STUDY' | 'EXAM';
  accuracyPercentage: number;
  score: number;
  maxScore: number;
}

export interface NationalEntranceReadiness {
  readinessScore: number; // 0 - 100
  readinessLevel: string;
  readinessDescription: string;
  totalQuestionsPracticed: number;
  correctCount: number;
  incorrectCount: number;
  overallAccuracy: number;
  mockExamAverage: number;
  studyTimeMinutes: number;
  savedQuestionsCount: number;
  curriculumCoveragePct: number;
  confirmedWeaknessesCount: number;
  prerequisiteGapsCount: number;
  subjectReadiness: SubjectReadiness[];
  examYearPerformance: ExamYearPerformanceItem[];
  repeatedMistakes: RepeatedMistakeItem[];
  improvementTrend: PerformanceTrendPoint[];
}

export interface RemediationRecommendation {
  id: string;
  priority: 'CRITICAL' | 'HIGH' | 'MEDIUM';
  type: 'PREREQUISITE_FOUNDATION_REVIEW' | 'CONFIRMED_WEAKNESS_DRILL' | 'VIRTUAL_LAB_EXPERIMENT' | 'MOCK_EXAM_PRACTICE';
  title: string;
  subtitle: string;
  subjectName: string;
  gradeLevel: number;
  targetTopicId?: string;
  targetChapterId?: string;
  targetLabId?: string;
  description: string;
  estimatedTimeMinutes: number;
  sourceTextbookCitation: string;
}

export const analyticsApi = {
  /**
   * Fetch National Entrance Exam Readiness Overview
   */
  async getOverview(): Promise<NationalEntranceReadiness> {
    const response = await apiClient.get<{
      success: boolean;
      data: NationalEntranceReadiness;
    }>('/analytics/overview');
    return response.data.data;
  },

  /**
   * Fetch diagnostic gaps (Confirmed Weaknesses vs Prerequisite Gaps)
   */
  async getDiagnosticGaps(): Promise<TopicDiagnosticItem[]> {
    const response = await apiClient.get<{
      success: boolean;
      data: TopicDiagnosticItem[];
    }>('/analytics/diagnostic-gaps');
    return response.data.data;
  },

  /**
   * Fetch actionable remediation plan
   */
  async getRecommendations(): Promise<RemediationRecommendation[]> {
    const response = await apiClient.get<{
      success: boolean;
      data: RemediationRecommendation[];
    }>('/analytics/recommendations');
    return response.data.data;
  },
};
