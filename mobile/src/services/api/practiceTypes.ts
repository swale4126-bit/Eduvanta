// Shared Types for Eduvanta Practice Hub, Past Entrance Exams & Offline Sync

export type DifficultyLevel = 'EASY' | 'MEDIUM' | 'HARD';
export type PracticeStyleLevel = 'FOUNDATION' | 'APPLICATION' | 'ENTRANCE_STYLE';
export type QuestionSourceType = 'TEXTBOOK_EXERCISE' | 'PAST_ENTRANCE_EXAM' | 'AI_GENERATED';

export interface DiagramAsset {
  role: 'question' | 'explanation' | 'question_sheet' | 'solution_sheet' | 'solution' | 'answer_key' | string;
  url: string;
  caption?: string;
  pageNumber?: number;
  width?: number;
  height?: number;
}

export interface QuestionOption {
  id: string;
  label: string;
  text: string;
  isCorrect?: boolean;
}

export interface Question {
  id: string;
  questionNumber?: number | null;
  sectionTitle?: string | null;
  passageText?: string | null;
  prompt: string;
  imageUrl: string | null;
  diagramAssetsJson?: DiagramAsset[] | null;
  difficulty: DifficultyLevel;
  practiceLevel?: PracticeStyleLevel;
  sourceType?: QuestionSourceType;
  sourceDocument?: string | null;
  sourceExplanationDoc?: string | null;
  examYear?: number | null;
  examRound?: string | null;
  sourcePageNumber?: number | null;
  explanationPageNumber?: number | null;
  textbookReference?: string | null;
  learningObjective?: string | null;
  prerequisiteTopicIds?: string[];
  reviewFlagReason?: string | null;
  options: QuestionOption[];
  topic?: {
    id: string;
    title: string;
    chapter?: {
      id: string;
      title: string;
      number?: number;
      subject?: {
        id: string;
        name: string;
        code: string;
        colorHex: string | null;
        stream?: string;
        grade?: {
          level: number;
          name: string;
        };
      };
    };
  } | null;
}

export interface QuestionFilters {
  gradeLevel?: number;
  stream?: string;
  subjectId?: string;
  chapterId?: string;
  topicId?: string;
  difficulty?: DifficultyLevel;
  practiceLevel?: PracticeStyleLevel;
  sourceType?: QuestionSourceType;
  examYear?: number;
  onlySaved?: boolean;
  onlyMistakes?: boolean;
  excludeIds?: string[];
  limit?: number;
  offset?: number;
}

export interface FilterAvailability {
  totalMatching: number;
  bySource: Record<string, number>;
  byPracticeLevel: Record<string, number>;
}

export interface EvaluationResult {
  questionId: string;
  isCorrect: boolean;
  selectedOptionId: string;
  selectedOptionLabel: string | null;
  correctOptionId: string | null;
  correctOptionLabel: string | null;
  explanation: string;
  stepByStepExplanation?: string | null;
  simplifiedExplanation?: string | null;
  sourceType?: QuestionSourceType;
  sourceDocument?: string | null;
  sourceExplanationDoc?: string | null;
  examYear?: number | null;
  examRound?: string | null;
  sourcePageNumber?: number | null;
  explanationPageNumber?: number | null;
  textbookReference?: string | null;
  diagramAssetsJson?: DiagramAsset[] | null;
  learningObjective?: string | null;
  prerequisiteTopicIds?: string[];
  topicTitle?: string | null;
  chapterTitle?: string | null;
  subjectName?: string | null;
  gradeLevel?: number | null;
}

export interface ReviewItem {
  questionId: string;
  prompt: string;
  difficulty?: DifficultyLevel;
  practiceLevel?: PracticeStyleLevel;
  topicTitle?: string;
  subjectName?: string;
  selectedOptionId: string;
  correctOptionId: string | null;
  isCorrect: boolean;
  explanation: string;
  stepByStepExplanation?: string | null;
  textbookReference?: string | null;
  sourceDocument?: string | null;
  sourceExplanationDoc?: string | null;
  options: QuestionOption[];
}

export interface PracticeSessionSummary {
  attemptId: string | null;
  score: number;
  totalQuestions: number;
  percentage: number;
  timeSpentSec: number;
  deduplicated?: boolean;
  reviewItems: ReviewItem[];
}

export interface ExamSummary {
  id: string;
  title: string;
  code: string;
  year: number | null;
  roundLabel?: string | null;
  versionLabel?: string | null;
  examType?: 'PAST_NATIONAL_EXAM' | 'FULL_MOCK_SIMULATOR';
  stream?: string | null;
  durationMinutes: number;
  totalMarks: number;
  passMarks: number;
  instructions: string | null;
  isNationalExam: boolean;
  extractionStatus?: 'PENDING' | 'COMPLETED' | 'COMPLETED_WITH_FLAGS' | 'FAILED';
  totalOriginalQuestions?: number | null;
  verifiedCount?: number;
  flaggedCount?: number;
  packVersion?: number;
  originalPdfUrl?: string | null;
  answerPdfUrl?: string | null;
  questionCount: number;
  attemptsCount: number;
  subject: {
    id: string;
    name: string;
    code: string;
    colorHex: string | null;
    stream: string;
    grade: {
      level: number;
      name: string;
    };
  };
}

export interface ExamBookletQuestion {
  index: number;
  questionNumber?: number;
  id: string;
  sectionTitle?: string | null;
  passageText?: string | null;
  prompt: string;
  imageUrl: string | null;
  diagramAssetsJson?: DiagramAsset[] | null;
  difficulty: DifficultyLevel;
  practiceLevel?: PracticeStyleLevel;
  marks: number;
  topicTitle?: string;
  sourceType?: QuestionSourceType;
  sourceDocument?: string | null;
  sourceExplanationDoc?: string | null;
  sourcePageNumber?: number | null;
  explanationPageNumber?: number | null;
  textbookReference?: string | null;
  learningObjective?: string | null;
  prerequisiteTopicIds?: string[];
  options: Array<{
    id: string;
    label: string;
    text: string;
  }>;
}

export interface ExamBooklet {
  examId: string;
  title: string;
  code: string;
  year: number | null;
  roundLabel?: string | null;
  examType?: 'PAST_NATIONAL_EXAM' | 'FULL_MOCK_SIMULATOR';
  stream?: string | null;
  durationMinutes: number;
  totalMarks: number;
  passMarks: number;
  instructions: string | null;
  originalPdfUrl?: string | null;
  answerPdfUrl?: string | null;
  subject: {
    id: string;
    name: string;
    code: string;
    colorHex: string | null;
  };
  questions: ExamBookletQuestion[];
}

export interface InteractiveStudyQuestion extends ExamBookletQuestion {
  chapterTitle?: string | null;
  reviewFlagReason?: string | null;
  previousSelectedOptionId: string | null;
  previousIsCorrect: boolean | null;
  isFlagged: boolean;
  isSaved: boolean;
}

export interface InteractiveStudyPaper {
  mode: 'INTERACTIVE_STUDY';
  attemptId: string | null;
  lastQuestionIndex: number;
  timeSpentSec: number;
  examId: string;
  title: string;
  code: string;
  year: number | null;
  roundLabel?: string | null;
  stream?: string | null;
  durationMinutes: number;
  totalMarks: number;
  instructions: string | null;
  extractionStatus?: string;
  totalOriginalQuestions?: number | null;
  verifiedCount?: number;
  flaggedCount?: number;
  packVersion?: number;
  originalPdfUrl?: string | null;
  answerPdfUrl?: string | null;
  subject: {
    id: string;
    name: string;
    code: string;
    colorHex: string | null;
    stream?: string;
    grade?: { level: number; name: string };
  };
  questions: InteractiveStudyQuestion[];
}

export interface StudyCheckResult extends EvaluationResult {
  attemptId: string | null;
  checked: boolean;
}

export interface ExamReviewItem {
  number: number;
  questionId: string;
  prompt: string;
  imageUrl?: string | null;
  diagramAssetsJson?: DiagramAsset[] | null;
  difficulty: DifficultyLevel;
  topicTitle: string;
  sourceType?: string;
  sourceDocument?: string | null;
  sourceExplanationDoc?: string | null;
  sourcePageNumber?: number | null;
  explanationPageNumber?: number | null;
  textbookReference?: string | null;
  learningObjective?: string | null;
  prerequisiteTopicIds?: string[];
  marks: number;
  awardedMarks: number;
  selectedOptionId: string | null;
  correctOptionId: string | null;
  correctOptionLabel: string | null;
  isCorrect: boolean;
  timeSpentSec: number;
  explanation: string;
  stepByStepExplanation?: string | null;
  simplifiedExplanation?: string | null;
  options: Array<{
    id: string;
    label: string;
    text: string;
    isCorrect?: boolean;
  }>;
}

export interface ExamTopicBreakdown {
  topic: string;
  total: number;
  correct: number;
  percentage: number;
}

export interface ExamScorecard {
  attemptId: string | null;
  examId: string;
  examTitle: string;
  subjectName: string;
  score: number;
  maxScore: number;
  percentage: number;
  passed: boolean;
  qualificationLevel: string;
  qualificationBadge: string;
  correctCount: number;
  totalQuestions: number;
  timeSpentSec: number;
  deduplicated?: boolean;
  topicBreakdown: ExamTopicBreakdown[];
  reviewItems: ExamReviewItem[];
}

export interface OfflineExamQuestion extends InteractiveStudyQuestion {
  explanation: string;
  stepByStepExplanation?: string | null;
  simplifiedExplanation?: string | null;
  topicId?: string | null;
  options: QuestionOption[];
}

export interface OfflineExamDownloadPack {
  packType: 'EXAM_PAPER';
  packVersion: number;
  downloadedAt: string;
  assetUrls: string[];
  exam: ExamSummary;
  questions: OfflineExamQuestion[];
}

export interface OfflinePracticePack {
  packType: 'PRACTICE_SET';
  generatedAt: string;
  filters: Record<string, any>;
  questionCount: number;
  questions: Array<Question & { explanation?: string; stepByStepExplanation?: string | null; simplifiedExplanation?: string | null }>;
}

export interface SavedQuestionItem {
  savedId: string;
  examId: string | null;
  notes: string | null;
  savedAt: string;
  question: Question & { explanation?: string; stepByStepExplanation?: string | null };
}

export interface PracticeHistoryItem {
  id: string;
  topicId: string | null;
  subjectId: string | null;
  gradeLevel: number | null;
  subjectName: string;
  colorHex: string;
  topicTitle: string | null;
  sourceFilter: QuestionSourceType | null;
  score: number;
  maxScore: number;
  percentage: number;
  timeSpentSec: number;
  completedAt: string;
}

export interface ExamAttemptHistoryItem {
  id: string;
  examId: string;
  mode: 'INTERACTIVE_STUDY' | 'SIMULATED_EXAM';
  status: 'IN_PROGRESS' | 'SUBMITTED';
  examTitle: string;
  examCode: string;
  year: number | null;
  roundLabel: string | null;
  subjectName: string;
  colorHex: string | null;
  score: number;
  maxScore: number;
  percentage: number;
  passed: boolean;
  answeredCount: number;
  timeSpentSec: number;
  completedAt: string | null;
  updatedAt: string;
}

export interface OfflineSyncPayload {
  savedQuestions?: Array<{ questionId: string; examId?: string; notes?: string }>;
  unsavedQuestionIds?: string[];
  practiceSessions?: Array<{
    clientSyncId: string;
    gradeLevel?: number;
    subjectId?: string;
    topicId?: string;
    sourceFilter?: QuestionSourceType;
    answers: Array<{ questionId: string; selectedOptionId: string; timeSpentSec?: number }>;
  }>;
  studyChecks?: Array<{
    examId: string;
    questionId: string;
    selectedOptionId: string;
    timeSpentSec?: number;
    isFlagged?: boolean;
  }>;
  examSubmissions?: Array<{
    examId: string;
    clientSyncId: string;
    totalTimeSpentSec: number;
    answers: Array<{
      questionId: string;
      selectedOptionId?: string;
      timeSpentSec?: number;
      isFlagged?: boolean;
    }>;
  }>;
}
