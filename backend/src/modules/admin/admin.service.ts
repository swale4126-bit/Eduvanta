// Admin Content Management Service — Question Ingestion, Provenance Tracking & Verification

import fs from 'fs';
import path from 'path';
import { prisma } from '../../config/prisma.js';
import {
  ContentApprovalStatus,
  DifficultyLevel,
  ExamType,
  QuestionSourceType,
  StreamType,
} from '@prisma/client';
import { aiQuestionGeneratorService, GenerateQuestionsRequest } from '../ai/aiQuestionGenerator.service.js';

export interface PendingQuestionFilters {
  status?: ContentApprovalStatus;
  sourceType?: QuestionSourceType;
  subjectId?: string;
  topicId?: string;
  gradeLevel?: number;
  difficulty?: DifficultyLevel;
  page?: number;
  limit?: number;
}

export interface ReviewQuestionPayload {
  approvalStatus: ContentApprovalStatus;
  prompt?: string;
  explanation?: string;
  difficulty?: DifficultyLevel;
  learningObjective?: string;
  prerequisiteTopicIds?: string[];
  options?: Array<{
    id?: string;
    label: string;
    text: string;
    isCorrect: boolean;
  }>;
  reviewerNotes?: string;
}

export interface ExamFileScanResult {
  year: number;
  subjectName: string;
  stream: StreamType;
  questionPaperPath: string;
  answerKeyPath: string;
  isPaired: boolean;
}

export class AdminService {
  /**
   * Scans content_sources/entrance_exams to discover all available question papers and answer keys
   */
  async scanExamSources(): Promise<{
    totalPairs: number;
    naturalScience: ExamFileScanResult[];
    socialScience: ExamFileScanResult[];
  }> {
    const baseDir = fs.existsSync(path.resolve('content_sources/entrance_exams'))
      ? path.resolve('content_sources/entrance_exams')
      : path.resolve('backend/content_sources/entrance_exams');
    const naturalDir = path.join(baseDir, 'Natural_Science');
    const socialDir = path.join(baseDir, 'Social_Science');

    const scanDir = (dir: string, stream: StreamType): ExamFileScanResult[] => {
      if (!fs.existsSync(dir)) return [];
      const files = fs.readdirSync(dir);

      const questionPapers = files.filter((f) => f.includes('Question-Paper'));
      const answerKeys = files.filter((f) => f.includes('Answer-Key'));

      const results: ExamFileScanResult[] = [];

      for (const qp of questionPapers) {
        // Example: Grade-12-Physics_2016-EC-Round-1_Entrance-Exam_Question-Paper.pdf
        const matchYear = qp.match(/201[4-8]/);
        const year = matchYear ? parseInt(matchYear[0], 10) : 2016;

        const subjectMatch = qp.match(/Grade-12-([A-Za-z]+)/);
        const subjectName = subjectMatch ? subjectMatch[1] : 'Unknown';

        // Find corresponding answer key
        const baseKey = qp.replace('Question-Paper', '').replace('.pdf', '');
        const matchingAk = answerKeys.find((ak) => ak.includes(subjectName) && ak.includes(String(year)));

        results.push({
          year,
          subjectName,
          stream,
          questionPaperPath: path.join(dir, qp),
          answerKeyPath: matchingAk ? path.join(dir, matchingAk) : '',
          isPaired: !!matchingAk,
        });
      }

      return results;
    };

    const naturalScience = scanDir(naturalDir, StreamType.NATURAL_SCIENCE);
    const socialScience = scanDir(socialDir, StreamType.SOCIAL_SCIENCE);

    return {
      totalPairs: naturalScience.filter((r) => r.isPaired).length + socialScience.filter((r) => r.isPaired).length,
      naturalScience,
      socialScience,
    };
  }

  /**
   * Get content management statistics for the owner dashboard
   */
  async getIngestionStats() {
    const totalQuestions = await prisma.question.count();

    const bySource = await prisma.question.groupBy({
      by: ['sourceType'],
      _count: { _all: true },
    });

    const byStatus = await prisma.question.groupBy({
      by: ['approvalStatus'],
      _count: { _all: true },
    });

    const totalExams = await prisma.exam.count();
    const pastExams = await prisma.exam.count({ where: { examType: ExamType.PAST_NATIONAL_EXAM } });
    const mockExams = await prisma.exam.count({ where: { examType: ExamType.FULL_MOCK_SIMULATOR } });

    const totalVirtualLabs = await prisma.virtualLab.count();

    const scanData = await this.scanExamSources();

    return {
      totalQuestions,
      bySource: bySource.reduce((acc, curr) => ({ ...acc, [curr.sourceType]: curr._count._all }), {}),
      byStatus: byStatus.reduce((acc, curr) => ({ ...acc, [curr.approvalStatus]: curr._count._all }), {}),
      exams: {
        total: totalExams,
        pastNationalExams: pastExams,
        fullMockSimulators: mockExams,
      },
      virtualLabsCount: totalVirtualLabs,
      scannedRawExamPairsCount: scanData.totalPairs,
    };
  }

  /**
   * Get paginated list of pending/draft questions for manual inspection and verification
   */
  async getPendingQuestions(filters: PendingQuestionFilters) {
    const { status, sourceType, subjectId, topicId, gradeLevel, difficulty, page = 1, limit = 20 } = filters;

    const where: any = {};
    if (status) {
      where.approvalStatus = status;
    } else {
      where.approvalStatus = {
        in: [ContentApprovalStatus.PENDING_REVIEW, ContentApprovalStatus.DRAFT],
      };
    }

    if (sourceType) where.sourceType = sourceType;
    if (difficulty) where.difficulty = difficulty;
    if (topicId) where.topicId = topicId;

    if (subjectId || gradeLevel) {
      where.topic = {
        ...(where.topic || {}),
        chapter: {
          ...(subjectId ? { subjectId } : {}),
          ...(gradeLevel
            ? {
                subject: {
                  grade: { level: gradeLevel },
                },
              }
            : {}),
        },
      };
    }

    const skip = (page - 1) * limit;

    const [total, questions] = await Promise.all([
      prisma.question.count({ where }),
      prisma.question.findMany({
        where,
        skip,
        take: limit,
        orderBy: [{ approvalStatus: 'asc' }, { createdAt: 'desc' }],
        include: {
          options: {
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
        },
      }),
    ]);

    return {
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
      questions,
    };
  }

  /**
   * Review, edit, approve, or reject an extracted question
   */
  async reviewQuestion(questionId: string, reviewerName: string, payload: ReviewQuestionPayload) {
    const question = await prisma.question.findUnique({
      where: { id: questionId },
      include: { options: true },
    });

    if (!question) {
      throw new Error(`Question ${questionId} not found`);
    }

    const {
      approvalStatus,
      prompt,
      explanation,
      difficulty,
      learningObjective,
      prerequisiteTopicIds,
      options,
    } = payload;

    // Update main question fields
    const updated = await prisma.question.update({
      where: { id: questionId },
      data: {
        approvalStatus,
        verifiedBy: reviewerName,
        ...(prompt ? { prompt } : {}),
        ...(explanation ? { explanation } : {}),
        ...(difficulty ? { difficulty } : {}),
        ...(learningObjective ? { learningObjective } : {}),
        ...(prerequisiteTopicIds ? { prerequisiteTopicIds } : {}),
      },
      include: {
        options: true,
        topic: true,
      },
    });

    // Update options if provided
    if (options && options.length > 0) {
      await prisma.questionOption.deleteMany({
        where: { questionId },
      });

      await prisma.questionOption.createMany({
        data: options.map((opt) => ({
          questionId,
          label: opt.label,
          text: opt.text,
          isCorrect: opt.isCorrect,
        })),
      });
    }

    return updated;
  }

  /**
   * Match or update official worked-out explanation for a question
   */
  async matchExplanation(
    questionId: string,
    payload: { explanation: string; sourceExplanationDoc?: string; verifiedBy?: string }
  ) {
    return prisma.question.update({
      where: { id: questionId },
      data: {
        explanation: payload.explanation,
        sourceExplanationDoc: payload.sourceExplanationDoc,
        approvalStatus: ContentApprovalStatus.PENDING_REVIEW,
        verifiedBy: payload.verifiedBy || 'Matcher Tool',
      },
      include: {
        options: true,
      },
    });
  }

  /**
   * AI Question Generation Pipeline (Requirement §5)
   * Synthesizes questions grounded in textbook curriculum & historical entrance exam patterns
   */
  async generateAiQuestions(payload: GenerateQuestionsRequest) {
    return aiQuestionGeneratorService.generateQuestionsForTopic(payload);
  }

  /**
   * Batch approve verified AI-generated questions
   */
  async batchApproveQuestions(questionIds: string[], reviewerName: string, notes?: string) {
    return aiQuestionGeneratorService.batchApproveQuestions(questionIds, reviewerName, notes);
  }

  /**
   * Batch reject defective AI-generated questions
   */
  async batchRejectQuestions(questionIds: string[], reviewerName: string, reason?: string) {
    return aiQuestionGeneratorService.batchRejectQuestions(questionIds, reviewerName, reason);
  }
}

export const adminService = new AdminService();
