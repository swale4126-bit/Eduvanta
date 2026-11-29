// Practice & Assessment Service — Strict Subject Isolation, Question Evaluation & Offline Sync

import { prisma } from '../../config/prisma.js';
import {
  ContentApprovalStatus,
  DifficultyLevel,
  PracticeStyleLevel,
  Prisma,
  QuestionSourceType,
  StreamType,
} from '@prisma/client';

export interface QuestionFilters {
  gradeLevel?: number;
  stream?: StreamType;
  subjectId?: string;
  chapterId?: string;
  topicId?: string;
  difficulty?: DifficultyLevel;
  practiceLevel?: PracticeStyleLevel;
  sourceType?: QuestionSourceType;
  examYear?: number;
  excludeIds?: string[];
  onlySavedForUserId?: string;
  onlyMistakesForUserId?: string;
  limit?: number;
  offset?: number;
}

export interface SessionAnswerSubmission {
  questionId: string;
  selectedOptionId: string;
  timeSpentSec?: number;
}

export interface PracticeSessionSubmission {
  gradeLevel?: number;
  subjectId?: string;
  topicId?: string;
  sourceFilter?: QuestionSourceType;
  clientSyncId?: string;
  answers: SessionAnswerSubmission[];
}

const QUESTION_CARD_SELECT = {
  id: true,
  questionNumber: true,
  sectionTitle: true,
  passageText: true,
  prompt: true,
  imageUrl: true,
  diagramAssetsJson: true,
  difficulty: true,
  practiceLevel: true,
  sourceType: true,
  sourceDocument: true,
  sourceExplanationDoc: true,
  examYear: true,
  examRound: true,
  sourcePageNumber: true,
  explanationPageNumber: true,
  textbookReference: true,
  learningObjective: true,
  prerequisiteTopicIds: true,
  options: {
    select: {
      id: true,
      label: true,
      text: true,
    },
    orderBy: { label: 'asc' as const },
  },
  topic: {
    select: {
      id: true,
      title: true,
      chapter: {
        select: {
          id: true,
          title: true,
          number: true,
          subject: {
            select: {
              id: true,
              name: true,
              code: true,
              colorHex: true,
              stream: true,
              grade: {
                select: {
                  level: true,
                  name: true,
                },
              },
            },
          },
        },
      },
    },
  },
} satisfies Prisma.QuestionSelect;

function buildSubjectScope(
  filters: Pick<QuestionFilters, 'gradeLevel' | 'stream' | 'subjectId'>
): Prisma.SubjectWhereInput | undefined {
  const scope: Prisma.SubjectWhereInput = {};
  if (filters.subjectId) scope.id = filters.subjectId;
  if (filters.gradeLevel) scope.grade = { level: filters.gradeLevel };
  if (filters.stream) {
    if (filters.stream === StreamType.GENERAL) {
      scope.stream = StreamType.GENERAL;
    } else if (!filters.gradeLevel || filters.gradeLevel >= 11) {
      scope.stream = { in: [filters.stream, StreamType.GENERAL] };
    }
  }
  return Object.keys(scope).length > 0 ? scope : undefined;
}

function buildQuestionWhere(filters: QuestionFilters): Prisma.QuestionWhereInput {
  const andClauses: Prisma.QuestionWhereInput[] = [
    { approvalStatus: ContentApprovalStatus.VERIFIED_APPROVED },
  ];

  if (filters.sourceType) andClauses.push({ sourceType: filters.sourceType });
  if (filters.difficulty) andClauses.push({ difficulty: filters.difficulty });
  if (filters.practiceLevel) andClauses.push({ practiceLevel: filters.practiceLevel });
  if (filters.examYear) andClauses.push({ examYear: filters.examYear });
  if (filters.excludeIds?.length) andClauses.push({ id: { notIn: filters.excludeIds } });

  if (filters.topicId) {
    andClauses.push({ topicId: filters.topicId });
  }
  if (filters.chapterId) {
    andClauses.push({ topic: { chapterId: filters.chapterId } });
  }

  const subjectScope = buildSubjectScope(filters);
  if (subjectScope) {
    andClauses.push({ topic: { chapter: { subject: subjectScope } } });
  }

  if (filters.onlySavedForUserId) {
    andClauses.push({ savedBy: { some: { userId: filters.onlySavedForUserId } } });
  }

  if (filters.onlyMistakesForUserId) {
    andClauses.push({
      OR: [
        {
          assessmentAnswers: {
            some: { attempt: { userId: filters.onlyMistakesForUserId }, isCorrect: false },
          },
        },
        {
          examAnswers: {
            some: { attempt: { userId: filters.onlyMistakesForUserId }, isCorrect: false },
          },
        },
      ],
    });
  }

  return { AND: andClauses };
}

export class PracticeService {
  /**
   * Fetch verified practice questions strictly matching all supplied curriculum filters.
   * Answer keys and explanations remain hidden until evaluated.
   */
  async getQuestions(filters: QuestionFilters) {
    const { limit = 15, offset = 0 } = filters;
    const where = buildQuestionWhere(filters);

    return prisma.question.findMany({
      where,
      skip: Math.max(0, offset),
      take: Math.min(Math.max(1, limit), 100),
      orderBy: [{ sourceType: 'asc' }, { examYear: 'desc' }, { questionNumber: 'asc' }, { createdAt: 'desc' }],
      select: QUESTION_CARD_SELECT,
    });
  }

  /**
   * Compute live verified question availability across filters, sources, and chapters/topics.
   */
  async getFilterAvailability(filters: Pick<QuestionFilters, 'gradeLevel' | 'stream' | 'subjectId' | 'chapterId' | 'topicId' | 'sourceType' | 'practiceLevel'>) {
    const where = buildQuestionWhere(filters);
    const baseWithoutSource = buildQuestionWhere({ ...filters, sourceType: undefined });

    const [totalMatching, bySource, byStyle] = await Promise.all([
      prisma.question.count({ where }),
      prisma.question.groupBy({
        by: ['sourceType'],
        where: baseWithoutSource,
        _count: { _all: true },
      }),
      prisma.question.groupBy({
        by: ['practiceLevel'],
        where: baseWithoutSource,
        _count: { _all: true },
      }),
    ]);

    return {
      totalMatching,
      bySource: bySource.reduce<Record<string, number>>((acc, row) => {
        acc[row.sourceType] = row._count._all;
        return acc;
      }, {}),
      byPracticeLevel: byStyle.reduce<Record<string, number>>((acc, row) => {
        acc[row.practiceLevel] = row._count._all;
        return acc;
      }, {}),
    };
  }

  /**
   * Evaluate a single question immediately (Practice Instant Feedback).
   */
  async evaluateQuestion(questionId: string, selectedOptionId: string) {
    const question = await prisma.question.findUnique({
      where: { id: questionId },
      include: {
        options: true,
        topic: {
          select: {
            id: true,
            title: true,
            chapter: {
              select: {
                id: true,
                title: true,
                subject: {
                  select: { id: true, name: true, code: true, grade: { select: { level: true } } },
                },
              },
            },
          },
        },
      },
    });

    if (!question) {
      throw new Error(`Question ${questionId} not found`);
    }

    const correctOption = question.options.find((opt) => opt.isCorrect);
    const selectedOption = question.options.find((opt) => opt.id === selectedOptionId);
    const isCorrect = Boolean(correctOption && correctOption.id === selectedOptionId);

    return {
      questionId,
      isCorrect,
      selectedOptionId,
      selectedOptionLabel: selectedOption?.label || null,
      correctOptionId: correctOption?.id || null,
      correctOptionLabel: correctOption?.label || null,
      explanation: question.explanation,
      stepByStepExplanation: question.stepByStepExplanation,
      simplifiedExplanation: question.simplifiedExplanation,
      sourceType: question.sourceType,
      sourceDocument: question.sourceDocument,
      sourceExplanationDoc: question.sourceExplanationDoc,
      examYear: question.examYear,
      examRound: question.examRound,
      sourcePageNumber: question.sourcePageNumber,
      explanationPageNumber: question.explanationPageNumber,
      textbookReference: question.textbookReference,
      diagramAssetsJson: question.diagramAssetsJson,
      learningObjective: question.learningObjective,
      prerequisiteTopicIds: question.prerequisiteTopicIds,
      topicTitle: question.topic?.title || null,
      chapterTitle: question.topic?.chapter?.title || null,
      subjectName: question.topic?.chapter?.subject?.name || null,
      gradeLevel: question.topic?.chapter?.subject?.grade?.level || null,
    };
  }

  /**
   * Submit and grade an entire practice session, idempotently persisting telemetry for analytics & sync.
   */
  async submitPracticeSession(userId: string | null, submission: PracticeSessionSubmission) {
    const { answers, topicId, subjectId, gradeLevel, sourceFilter, clientSyncId } = submission;

    if (userId && clientSyncId) {
      const existing = await prisma.assessmentAttempt.findUnique({
        where: { clientSyncId },
        include: { answers: true },
      });
      if (existing) {
        return {
          attemptId: existing.id,
          score: existing.totalScore,
          totalQuestions: existing.maxScore,
          percentage: existing.maxScore > 0 ? Math.round((existing.totalScore / existing.maxScore) * 100) : 0,
          timeSpentSec: existing.timeSpentSec,
          deduplicated: true,
          reviewItems: [],
        };
      }
    }

    const questionIds = answers.map((a) => a.questionId);
    const questions = await prisma.question.findMany({
      where: { id: { in: questionIds } },
      include: {
        options: { orderBy: { label: 'asc' } },
        topic: {
          select: {
            id: true,
            title: true,
            chapter: {
              select: {
                title: true,
                subject: {
                  select: {
                    id: true,
                    name: true,
                    colorHex: true,
                    grade: { select: { level: true } },
                  },
                },
              },
            },
          },
        },
      },
    });

    const questionMap = new Map(questions.map((q) => [q.id, q]));
    let correctCount = 0;
    let totalTimeSpent = 0;
    let inferredSubjectId = subjectId;
    let inferredTopicId = topicId;
    let inferredGradeLevel = gradeLevel;

    const reviewItems = answers.map((ans) => {
      const q = questionMap.get(ans.questionId);
      const timeSpent = ans.timeSpentSec || 0;
      totalTimeSpent += timeSpent;

      if (!q) {
        return {
          questionId: ans.questionId,
          prompt: 'Question not found',
          selectedOptionId: ans.selectedOptionId,
          correctOptionId: null,
          isCorrect: false,
          explanation: '',
          stepByStepExplanation: null,
          textbookReference: null,
          options: [],
        };
      }

      if (!inferredSubjectId) inferredSubjectId = q.topic?.chapter?.subject?.id;
      if (!inferredTopicId) inferredTopicId = q.topic?.id;
      if (!inferredGradeLevel) inferredGradeLevel = q.topic?.chapter?.subject?.grade?.level;

      const correctOpt = q.options.find((o) => o.isCorrect);
      const isCorrect = Boolean(correctOpt && correctOpt.id === ans.selectedOptionId);
      if (isCorrect) correctCount++;

      return {
        questionId: q.id,
        prompt: q.prompt,
        difficulty: q.difficulty,
        practiceLevel: q.practiceLevel,
        topicTitle: q.topic?.title,
        subjectName: q.topic?.chapter?.subject?.name,
        selectedOptionId: ans.selectedOptionId,
        correctOptionId: correctOpt?.id || null,
        isCorrect,
        explanation: q.explanation,
        stepByStepExplanation: q.stepByStepExplanation,
        textbookReference: q.textbookReference,
        sourceDocument: q.sourceDocument,
        sourceExplanationDoc: q.sourceExplanationDoc,
        options: q.options.map((opt) => ({
          id: opt.id,
          label: opt.label,
          text: opt.text,
          isCorrect: opt.isCorrect,
        })),
      };
    });

    const totalQuestions = answers.length;
    const scorePercentage = totalQuestions > 0 ? Math.round((correctCount / totalQuestions) * 100) : 0;

    let attemptId: string | null = null;
    if (userId) {
      const attempt = await prisma.assessmentAttempt.create({
        data: {
          userId,
          topicId: inferredTopicId || null,
          subjectId: inferredSubjectId || null,
          gradeLevel: inferredGradeLevel || null,
          sourceFilter: sourceFilter || null,
          clientSyncId: clientSyncId || null,
          totalScore: correctCount,
          maxScore: totalQuestions,
          timeSpentSec: totalTimeSpent,
          answers: {
            create: reviewItems.map((r) => {
              const submitted = answers.find((a) => a.questionId === r.questionId);
              return {
                questionId: r.questionId,
                selectedOptionId: r.selectedOptionId,
                isCorrect: r.isCorrect,
                timeSpentSec: submitted?.timeSpentSec || 0,
              };
            }),
          },
        },
      });
      attemptId = attempt.id;
    }

    return {
      attemptId,
      score: correctCount,
      totalQuestions,
      percentage: scorePercentage,
      timeSpentSec: totalTimeSpent,
      reviewItems,
    };
  }

  /**
   * Build downloadable subject/topic question pack (only verified items matching filters).
   */
  async getOfflinePracticePack(filters: QuestionFilters) {
    const where = buildQuestionWhere(filters);
    const questions = await prisma.question.findMany({
      where,
      take: Math.min(filters.limit || 50, 120),
      orderBy: [{ examYear: 'desc' }, { questionNumber: 'asc' }, { createdAt: 'desc' }],
      include: {
        options: { orderBy: { label: 'asc' } },
        topic: {
          select: {
            id: true,
            title: true,
            chapter: {
              select: {
                id: true,
                title: true,
                subject: {
                  select: {
                    id: true,
                    name: true,
                    code: true,
                    colorHex: true,
                    stream: true,
                    grade: { select: { level: true, name: true } },
                  },
                },
              },
            },
          },
        },
      },
    });

    return {
      packType: 'PRACTICE_SET',
      generatedAt: new Date().toISOString(),
      filters,
      questionCount: questions.length,
      questions,
    };
  }

  /**
   * Saved / Bookmarked Questions CRUD
   */
  async getSavedQuestions(userId: string) {
    const rows = await prisma.savedQuestion.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      include: {
        question: {
          include: {
            options: { orderBy: { label: 'asc' } },
            topic: {
              select: {
                id: true,
                title: true,
                chapter: {
                  select: {
                    id: true,
                    title: true,
                    subject: {
                      select: {
                        id: true,
                        name: true,
                        code: true,
                        colorHex: true,
                        stream: true,
                        grade: { select: { level: true, name: true } },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    return rows.map((r) => ({
      savedId: r.id,
      examId: r.examId,
      notes: r.notes,
      savedAt: r.createdAt,
      question: r.question,
    }));
  }

  async saveQuestion(userId: string, questionId: string, examId?: string, notes?: string) {
    return prisma.savedQuestion.upsert({
      where: { userId_questionId: { userId, questionId } },
      create: { userId, questionId, examId: examId || null, notes: notes || null },
      update: { examId: examId || undefined, notes: notes ?? undefined },
    });
  }

  async unsaveQuestion(userId: string, questionId: string) {
    await prisma.savedQuestion.deleteMany({
      where: { userId, questionId },
    });
    return { questionId, removed: true };
  }

  /**
   * Enriched user practice history (recent sessions with subject & topic context).
   */
  async getUserHistory(userId: string) {
    const attempts = await prisma.assessmentAttempt.findMany({
      where: { userId },
      orderBy: { completedAt: 'desc' },
      take: 20,
      include: {
        answers: {
          take: 1,
          include: {
            question: {
              select: {
                topic: {
                  select: {
                    title: true,
                    chapter: {
                      select: {
                        subject: {
                          select: { name: true, colorHex: true, grade: { select: { level: true } } },
                        },
                      },
                    },
                  },
                },
              },
            },
          },
        },
      },
    });

    return attempts.map((a) => {
      const sampleTopic = a.answers[0]?.question?.topic;
      const subj = sampleTopic?.chapter?.subject;
      return {
        id: a.id,
        topicId: a.topicId,
        subjectId: a.subjectId,
        gradeLevel: a.gradeLevel ?? subj?.grade?.level ?? null,
        subjectName: subj?.name ?? 'Practice Session',
        colorHex: subj?.colorHex ?? '#2563EB',
        topicTitle: sampleTopic?.title ?? null,
        sourceFilter: a.sourceFilter,
        score: a.totalScore,
        maxScore: a.maxScore,
        percentage: a.maxScore > 0 ? Math.round((a.totalScore / a.maxScore) * 100) : 0,
        timeSpentSec: a.timeSpentSec,
        completedAt: a.completedAt,
      };
    });
  }
}

export const practiceService = new PracticeService();
