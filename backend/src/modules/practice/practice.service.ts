// Practice & Assessment Service

import { prisma } from '../../config/prisma.js';
import { DifficultyLevel, QuestionSourceType, ContentApprovalStatus } from '@prisma/client';

export interface QuestionFilters {
  topicId?: string;
  chapterId?: string;
  subjectId?: string;
  difficulty?: DifficultyLevel;
  sourceType?: QuestionSourceType;
  limit?: number;
}

export interface SessionAnswerSubmission {
  questionId: string;
  selectedOptionId: string;
  timeSpentSec?: number;
}

export interface PracticeSessionSubmission {
  topicId?: string;
  subjectId?: string;
  answers: SessionAnswerSubmission[];
}

export class PracticeService {
  /**
   * Fetch practice questions matching filter criteria.
   * Note: Option `isCorrect` is intentionally hidden so clients cannot inspect answers in advance.
   */
  async getQuestions(filters: QuestionFilters) {
    const { topicId, chapterId, subjectId, difficulty, sourceType, limit = 10 } = filters;

    // Build where clause — only serve verified approved questions to learners
    const where: any = {
      approvalStatus: ContentApprovalStatus.VERIFIED_APPROVED,
    };

    if (sourceType) {
      where.sourceType = sourceType;
    }

    if (difficulty) {
      where.difficulty = difficulty;
    }

    if (topicId) {
      where.topicId = topicId;
    } else if (chapterId) {
      where.topic = { chapterId };
    } else if (subjectId) {
      where.topic = {
        chapter: {
          subjectId,
        },
      };
    }

    const questions = await prisma.question.findMany({
      where,
      take: Math.min(limit, 50),
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        prompt: true,
        imageUrl: true,
        difficulty: true,
        sourceType: true,
        sourceDocument: true,
        sourceExplanationDoc: true,
        learningObjective: true,
        prerequisiteTopicIds: true,
        options: {
          select: {
            id: true,
            label: true,
            text: true,
          },
          orderBy: { label: 'asc' },
        },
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
                  },
                },
              },
            },
          },
        },
      },
    });

    return questions;
  }

  /**
   * Evaluate a single question immediately (Instant Feedback Mode)
   */
  async evaluateQuestion(questionId: string, selectedOptionId: string) {
    const question = await prisma.question.findUnique({
      where: { id: questionId },
      include: {
        options: true,
      },
    });

    if (!question) {
      throw new Error(`Question ${questionId} not found`);
    }

    const correctOption = question.options.find((opt) => opt.isCorrect);
    const selectedOption = question.options.find((opt) => opt.id === selectedOptionId);
    const isCorrect = correctOption?.id === selectedOptionId;

    return {
      questionId,
      isCorrect,
      selectedOptionId,
      selectedOptionLabel: selectedOption?.label || null,
      correctOptionId: correctOption?.id || null,
      correctOptionLabel: correctOption?.label || null,
      explanation: question.explanation,
      sourceType: question.sourceType,
      sourceDocument: question.sourceDocument,
      sourceExplanationDoc: question.sourceExplanationDoc,
      learningObjective: question.learningObjective,
      prerequisiteTopicIds: question.prerequisiteTopicIds,
    };
  }

  /**
   * Submit and evaluate an entire practice session, recording results
   */
  async submitPracticeSession(userId: string | null, submission: PracticeSessionSubmission) {
    const { answers, topicId, subjectId } = submission;
    const questionIds = answers.map((a) => a.questionId);

    const questions = await prisma.question.findMany({
      where: { id: { in: questionIds } },
      include: {
        options: true,
        topic: {
          select: {
            title: true,
            chapter: {
              select: {
                title: true,
                subject: { select: { name: true, colorHex: true } },
              },
            },
          },
        },
      },
    });

    let correctCount = 0;
    let totalTimeSpent = 0;

    const reviewItems = answers.map((ans) => {
      const q = questions.find((item) => item.id === ans.questionId);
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
          options: [],
        };
      }

      const correctOpt = q.options.find((o) => o.isCorrect);
      const isCorrect = correctOpt?.id === ans.selectedOptionId;
      if (isCorrect) correctCount++;

      return {
        questionId: q.id,
        prompt: q.prompt,
        difficulty: q.difficulty,
        topicTitle: q.topic?.title,
        subjectName: q.topic?.chapter?.subject?.name,
        selectedOptionId: ans.selectedOptionId,
        correctOptionId: correctOpt?.id || null,
        isCorrect,
        explanation: q.explanation,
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

    // Save attempt if user is authenticated
    let attemptId: string | null = null;
    if (userId) {
      try {
        const attempt = await prisma.assessmentAttempt.create({
          data: {
            userId,
            topicId: topicId || null,
            subjectId: subjectId || null,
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
      } catch (err) {
        console.warn('Unable to persist assessment attempt:', err);
      }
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
   * Get user practice history
   */
  async getUserHistory(userId: string) {
    return prisma.assessmentAttempt.findMany({
      where: { userId },
      orderBy: { completedAt: 'desc' },
      take: 10,
    });
  }
}

export const practiceService = new PracticeService();
