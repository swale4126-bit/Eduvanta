// Exam Service — Ethiopian National Entrance Examination (EUEE / ESLCE) & Mock Exam Simulator

import { prisma } from '../../config/prisma.js';
import { StreamType, ExamType } from '@prisma/client';

export interface ExamListFilters {
  gradeLevel?: number;
  stream?: StreamType;
  subjectId?: string;
  year?: number;
  examType?: ExamType;
}

export interface ExamSubmissionAnswer {
  questionId: string;
  selectedOptionId?: string;
  timeSpentSec?: number;
}

export interface ExamSubmissionPayload {
  answers: ExamSubmissionAnswer[];
  totalTimeSpentSec: number;
}

export class ExamService {
  /**
   * Get list of national examinations and model tests
   */
  async getAvailableExams(filters: ExamListFilters) {
    const { gradeLevel, stream, subjectId, year, examType } = filters;

    const where: any = {};

    if (year) {
      where.year = year;
    }

    if (examType) {
      where.examType = examType;
    }

    if (stream && stream !== StreamType.GENERAL) {
      where.AND = [
        ...(where.AND || []),
        {
          OR: [
            { stream: stream },
            { stream: null },
            { stream: StreamType.GENERAL },
          ],
        },
      ];
    }

    if (subjectId) {
      where.subjectId = subjectId;
    } else {
      const subjectWhere: any = {};
      if (gradeLevel) {
        subjectWhere.grade = { level: gradeLevel };
      }
      if (stream && stream !== StreamType.GENERAL) {
        subjectWhere.OR = [
          { stream: stream },
          { stream: StreamType.GENERAL }
        ];
      }
      if (Object.keys(subjectWhere).length > 0) {
        where.subject = subjectWhere;
      }
    }

    const exams = await prisma.exam.findMany({
      where,
      orderBy: [{ year: 'desc' }, { createdAt: 'desc' }],
      include: {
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
        _count: {
          select: {
            examQuestions: true,
            attempts: true,
          },
        },
      },
    });

    return exams.map((exam) => ({
      id: exam.id,
      title: exam.title,
      code: exam.code,
      year: exam.year,
      examType: exam.examType,
      stream: exam.stream,
      durationMinutes: exam.durationMinutes,
      totalMarks: exam.totalMarks,
      passMarks: exam.passMarks,
      instructions: exam.instructions,
      isNationalExam: exam.isNationalExam,
      originalPdfUrl: exam.originalPdfUrl,
      answerPdfUrl: exam.answerPdfUrl,
      questionCount: exam._count.examQuestions,
      attemptsCount: exam._count.attempts,
      subject: exam.subject,
    }));
  }

  /**
   * Get detailed exam information and rules
   */
  async getExamDetails(examIdOrCode: string) {
    const exam = await prisma.exam.findFirst({
      where: {
        OR: [{ id: examIdOrCode }, { code: examIdOrCode }],
      },
      include: {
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
        _count: {
          select: {
            examQuestions: true,
            attempts: true,
          },
        },
      },
    });

    if (!exam) {
      throw new Error(`Examination '${examIdOrCode}' not found`);
    }

    return {
      id: exam.id,
      title: exam.title,
      code: exam.code,
      year: exam.year,
      examType: exam.examType,
      stream: exam.stream,
      durationMinutes: exam.durationMinutes,
      totalMarks: exam.totalMarks,
      passMarks: exam.passMarks,
      instructions: exam.instructions,
      isNationalExam: exam.isNationalExam,
      originalPdfUrl: exam.originalPdfUrl,
      answerPdfUrl: exam.answerPdfUrl,
      questionCount: exam._count.examQuestions,
      attemptsCount: exam._count.attempts,
      subject: exam.subject,
    };
  }

  /**
   * Start exam session — generates clean test booklet with no answer spoilers
   */
  async startExam(examIdOrCode: string) {
    const exam = await prisma.exam.findFirst({
      where: {
        OR: [{ id: examIdOrCode }, { code: examIdOrCode }],
      },
      include: {
        subject: {
          select: {
            id: true,
            name: true,
            code: true,
            colorHex: true,
          },
        },
        examQuestions: {
          orderBy: { orderIndex: 'asc' },
          include: {
            question: {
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
                topic: {
                  select: {
                    id: true,
                    title: true,
                  },
                },
                options: {
                  select: {
                    id: true,
                    label: true,
                    text: true,
                    // isCorrect is omitted intentionally for strict testing
                  },
                  orderBy: { label: 'asc' },
                },
              },
            },
          },
        },
      },
    });

    if (!exam) {
      throw new Error(`Examination '${examIdOrCode}' not found`);
    }

    const questions = exam.examQuestions.map((eq, index) => ({
      index: index + 1,
      id: eq.question.id,
      prompt: eq.question.prompt,
      imageUrl: eq.question.imageUrl,
      difficulty: eq.question.difficulty,
      sourceType: eq.question.sourceType,
      sourceDocument: eq.question.sourceDocument,
      sourceExplanationDoc: eq.question.sourceExplanationDoc,
      learningObjective: eq.question.learningObjective,
      prerequisiteTopicIds: eq.question.prerequisiteTopicIds,
      marks: eq.marks,
      topicTitle: eq.question.topic?.title,
      options: eq.question.options,
    }));

    return {
      examId: exam.id,
      title: exam.title,
      code: exam.code,
      year: exam.year,
      examType: exam.examType,
      stream: exam.stream,
      durationMinutes: exam.durationMinutes,
      totalMarks: exam.totalMarks,
      passMarks: exam.passMarks,
      instructions: exam.instructions,
      originalPdfUrl: exam.originalPdfUrl,
      answerPdfUrl: exam.answerPdfUrl,
      subject: exam.subject,
      questions,
    };
  }

  /**
   * Submit exam answers and compute official scorecard
   */
  async submitExam(userId: string | null, examId: string, submission: ExamSubmissionPayload) {
    const { answers, totalTimeSpentSec } = submission;

    const exam = await prisma.exam.findUnique({
      where: { id: examId },
      include: {
        subject: {
          select: {
            id: true,
            name: true,
            code: true,
          },
        },
        examQuestions: {
          include: {
            question: {
              include: {
                options: true,
                topic: {
                  select: {
                    id: true,
                    title: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!exam) {
      throw new Error(`Examination '${examId}' not found`);
    }

    const questionMap = new Map(exam.examQuestions.map((eq) => [eq.questionId, eq]));
    const studentAnswerMap = new Map(answers.map((a) => [a.questionId, a]));

    let totalAwardedMarks = 0;
    let correctCount = 0;
    const topicStats: Record<string, { total: number; correct: number }> = {};

    const reviewItems = exam.examQuestions.map((eq, index) => {
      const q = eq.question;
      const studentAns = studentAnswerMap.get(q.id);
      const selectedOptionId = studentAns?.selectedOptionId || null;
      const timeSpentSec = studentAns?.timeSpentSec || 0;

      const correctOpt = q.options.find((o) => o.isCorrect);
      const isCorrect = selectedOptionId ? correctOpt?.id === selectedOptionId : false;

      const topicName = q.topic?.title || 'General';
      if (!topicStats[topicName]) {
        topicStats[topicName] = { total: 0, correct: 0 };
      }
      topicStats[topicName].total += 1;

      if (isCorrect) {
        totalAwardedMarks += eq.marks;
        correctCount += 1;
        topicStats[topicName].correct += 1;
      }

      return {
        number: index + 1,
        questionId: q.id,
        prompt: q.prompt,
        difficulty: q.difficulty,
        topicTitle: topicName,
        sourceType: q.sourceType,
        sourceDocument: q.sourceDocument,
        sourceExplanationDoc: q.sourceExplanationDoc,
        learningObjective: q.learningObjective,
        prerequisiteTopicIds: q.prerequisiteTopicIds,
        marks: eq.marks,
        awardedMarks: isCorrect ? eq.marks : 0,
        selectedOptionId,
        correctOptionId: correctOpt?.id || null,
        correctOptionLabel: correctOpt?.label || null,
        isCorrect,
        timeSpentSec,
        explanation: q.explanation,
        options: q.options.map((opt) => ({
          id: opt.id,
          label: opt.label,
          text: opt.text,
          isCorrect: opt.isCorrect,
        })),
      };
    });

    const totalQuestions = exam.examQuestions.length;
    const maxScore = exam.totalMarks;
    const percentage = maxScore > 0 ? Math.round((totalAwardedMarks / maxScore) * 100) : 0;
    const passed = totalAwardedMarks >= exam.passMarks;

    // Ethiopian University Entrance Qualification Determination
    let qualificationLevel = 'Below Threshold';
    let qualificationBadge = 'Needs Revision';
    if (percentage >= 80) {
      qualificationLevel = 'Highly Competitive (Top University Programs: Medicine, Engineering, Law)';
      qualificationBadge = 'Exceptional';
    } else if (percentage >= 65) {
      qualificationLevel = 'Standard Admission (Public University Entrance Qualified)';
      qualificationBadge = 'Distinction';
    } else if (percentage >= 50) {
      qualificationLevel = 'Qualifying Cut-off Met';
      qualificationBadge = 'Qualified';
    }

    // Topic mastery breakdown
    const topicBreakdown = Object.entries(topicStats).map(([topic, stats]) => ({
      topic,
      total: stats.total,
      correct: stats.correct,
      percentage: Math.round((stats.correct / stats.total) * 100),
    }));

    // Persist attempt if user is authenticated
    let attemptId: string | null = null;
    if (userId) {
      try {
        const attempt = await prisma.examAttempt.create({
          data: {
            userId,
            examId: exam.id,
            score: totalAwardedMarks,
            maxScore,
            percentage,
            passed,
            timeSpentSec: totalTimeSpentSec,
            answers: {
              create: reviewItems.map((r) => ({
                questionId: r.questionId,
                selectedOptionId: r.selectedOptionId,
                isCorrect: r.isCorrect,
                timeSpentSec: r.timeSpentSec,
              })),
            },
          },
        });
        attemptId = attempt.id;
      } catch (err) {
        console.warn('Unable to persist exam attempt:', err);
      }
    }

    return {
      attemptId,
      examId: exam.id,
      examTitle: exam.title,
      subjectName: exam.subject.name,
      score: totalAwardedMarks,
      maxScore,
      percentage,
      passed,
      qualificationLevel,
      qualificationBadge,
      correctCount,
      totalQuestions,
      timeSpentSec: totalTimeSpentSec,
      topicBreakdown,
      reviewItems,
    };
  }

  /**
   * Get user previous exam attempts
   */
  async getUserExamHistory(userId: string) {
    const attempts = await prisma.examAttempt.findMany({
      where: { userId },
      orderBy: { completedAt: 'desc' },
      take: 20,
      include: {
        exam: {
          select: {
            title: true,
            code: true,
            year: true,
            subject: {
              select: {
                name: true,
                colorHex: true,
              },
            },
          },
        },
      },
    });

    return attempts.map((a) => ({
      id: a.id,
      examId: a.examId,
      examTitle: a.exam.title,
      examCode: a.exam.code,
      year: a.exam.year,
      subjectName: a.exam.subject.name,
      colorHex: a.exam.subject.colorHex,
      score: a.score,
      maxScore: a.maxScore,
      percentage: a.percentage,
      passed: a.passed,
      timeSpentSec: a.timeSpentSec,
      completedAt: a.completedAt,
    }));
  }

  async getExamPdfPath(examId: string, type: 'paper' | 'solution' = 'paper'): Promise<string> {
    const exam = await prisma.exam.findUnique({
      where: { id: examId },
      select: { originalPdfUrl: true, answerPdfUrl: true }
    });

    if (!exam) {
      throw new Error(`Exam not found: ${examId}`);
    }

    const relPath = type === 'solution'
      ? (exam.answerPdfUrl || exam.originalPdfUrl)
      : (exam.originalPdfUrl || exam.answerPdfUrl);

    if (!relPath) {
      throw new Error(`No PDF document registered for exam ${examId} (type: ${type})`);
    }

    const fullPath = (await import('path')).default.resolve(relPath);
    const fs = (await import('fs')).default;
    if (!fs.existsSync(fullPath)) {
      throw new Error(`Exam PDF file not found at ${fullPath}`);
    }

    return fullPath;
  }
}

export const examService = new ExamService();
