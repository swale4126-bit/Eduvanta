// Exam Service — Past National Examinations: Interactive Study, Timed Simulation, Offline Packs & Sync

import fs from 'fs';
import path from 'path';
import { prisma } from '../../config/prisma.js';
import {
  AttemptStatus,
  ExamMode,
  ExamType,
  QuestionSourceType,
  StreamType,
} from '@prisma/client';
import { practiceService } from './practice.service.js';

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
  isFlagged?: boolean;
}

export interface ExamSubmissionPayload {
  answers: ExamSubmissionAnswer[];
  totalTimeSpentSec: number;
  clientSyncId?: string;
}

export interface StudyCheckPayload {
  questionId: string;
  selectedOptionId: string;
  timeSpentSec?: number;
}

export interface StudyProgressPayload {
  lastQuestionIndex?: number;
  flagQuestionId?: string;
  isFlagged?: boolean;
  resetStudy?: boolean;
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
    answers: ExamSubmissionAnswer[];
  }>;
}

function resolveQualification(percentage: number): { level: string; badge: string } {
  if (percentage >= 80) {
    return {
      level: 'Highly Competitive (Top University Programs: Medicine, Engineering, Law)',
      badge: 'Exceptional',
    };
  }
  if (percentage >= 65) {
    return {
      level: 'Standard Admission (Public University Entrance Qualified)',
      badge: 'Distinction',
    };
  }
  if (percentage >= 50) {
    return { level: 'Qualifying Cut-off Met', badge: 'Qualified' };
  }
  return { level: 'Below Threshold', badge: 'Needs Revision' };
}

export class ExamService {
  private async findExamByIdOrCode(examIdOrCode: string) {
    return prisma.exam.findFirst({
      where: { OR: [{ id: examIdOrCode }, { code: examIdOrCode }] },
      include: {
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
        examQuestions: {
          orderBy: { orderIndex: 'asc' },
          include: {
            question: {
              include: {
                options: { orderBy: { label: 'asc' } },
                topic: {
                  select: {
                    id: true,
                    title: true,
                    chapter: { select: { id: true, title: true } },
                  },
                },
              },
            },
          },
        },
      },
    });
  }

  /**
   * List published national examinations & mock simulators
   */
  async getAvailableExams(filters: ExamListFilters) {
    const { gradeLevel, stream, subjectId, year, examType } = filters;
    const where: any = { isPublished: true };

    if (year) where.year = year;
    if (examType) where.examType = examType;

    if (stream && stream !== StreamType.GENERAL) {
      where.AND = [
        ...(where.AND || []),
        { OR: [{ stream }, { stream: StreamType.GENERAL }] },
      ];
    }

    if (subjectId) {
      where.subjectId = subjectId;
    } else {
      const subjectWhere: any = {};
      if (gradeLevel) subjectWhere.grade = { level: gradeLevel };
      if (stream && stream !== StreamType.GENERAL) {
        subjectWhere.OR = [{ stream }, { stream: StreamType.GENERAL }];
      }
      if (Object.keys(subjectWhere).length > 0) {
        where.subject = subjectWhere;
      }
    }

    const exams = await prisma.exam.findMany({
      where,
      orderBy: [{ year: 'desc' }, { subject: { name: 'asc' } }, { createdAt: 'desc' }],
      include: {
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
        _count: {
          select: { examQuestions: true, attempts: true },
        },
      },
    });

    return exams.map((exam) => ({
      id: exam.id,
      title: exam.title,
      code: exam.code,
      year: exam.year,
      roundLabel: exam.roundLabel,
      versionLabel: exam.versionLabel,
      examType: exam.examType,
      stream: exam.stream,
      durationMinutes: exam.durationMinutes,
      totalMarks: exam.totalMarks,
      passMarks: exam.passMarks,
      instructions: exam.instructions,
      isNationalExam: exam.isNationalExam,
      extractionStatus: exam.extractionStatus,
      totalOriginalQuestions: exam.totalOriginalQuestions,
      verifiedCount: exam.verifiedCount,
      flaggedCount: exam.flaggedCount,
      packVersion: exam.packVersion,
      originalPdfUrl: exam.originalPdfUrl,
      answerPdfUrl: exam.answerPdfUrl,
      questionCount: exam._count.examQuestions,
      attemptsCount: exam._count.attempts,
      subject: exam.subject,
    }));
  }

  /**
   * Detailed exam metadata (used when inspecting details or offline readiness)
   */
  async getExamDetails(examIdOrCode: string) {
    const exam = await prisma.exam.findFirst({
      where: { OR: [{ id: examIdOrCode }, { code: examIdOrCode }] },
      include: {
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
        _count: { select: { examQuestions: true, attempts: true } },
      },
    });

    if (!exam) throw new Error(`Examination '${examIdOrCode}' not found`);

    return {
      id: exam.id,
      title: exam.title,
      code: exam.code,
      year: exam.year,
      roundLabel: exam.roundLabel,
      versionLabel: exam.versionLabel,
      examType: exam.examType,
      stream: exam.stream,
      durationMinutes: exam.durationMinutes,
      totalMarks: exam.totalMarks,
      passMarks: exam.passMarks,
      instructions: exam.instructions,
      isNationalExam: exam.isNationalExam,
      extractionStatus: exam.extractionStatus,
      totalOriginalQuestions: exam.totalOriginalQuestions,
      verifiedCount: exam.verifiedCount,
      flaggedCount: exam.flaggedCount,
      packVersion: exam.packVersion,
      originalPdfUrl: exam.originalPdfUrl,
      answerPdfUrl: exam.answerPdfUrl,
      questionCount: exam._count.examQuestions,
      attemptsCount: exam._count.attempts,
      subject: exam.subject,
    };
  }

  /**
   * INTERACTIVE STUDY MODE (§2 & §3):
   * Returns complete exam booklet in a single scrollable order.
   * Previously checked questions include their verified explanation & correct option so students can revisit seamlessly;
   * unchecked questions hold back spoilers until the student taps "Check Answer".
   */
  async getExamInteractiveStudy(examIdOrCode: string, userId?: string | null) {
    const exam = await this.findExamByIdOrCode(examIdOrCode);
    if (!exam) throw new Error(`Examination '${examIdOrCode}' not found`);

    let activeAttempt: {
      id: string;
      lastQuestionIndex: number;
      timeSpentSec: number;
      answers: Array<{
        questionId: string;
        selectedOptionId: string | null;
        isCorrect: boolean;
        isFlagged: boolean;
        checkedAt: Date | null;
      }>;
    } | null = null;
    let savedIds = new Set<string>();

    if (userId) {
      const [attempt, saves] = await Promise.all([
        prisma.examAttempt.findFirst({
          where: {
            userId,
            examId: exam.id,
            mode: ExamMode.INTERACTIVE_STUDY,
            status: AttemptStatus.IN_PROGRESS,
          },
          orderBy: { updatedAt: 'desc' },
          include: { answers: true },
        }),
        prisma.savedQuestion.findMany({
          where: { userId },
          select: { questionId: true },
        }),
      ]);
      activeAttempt = attempt;
      savedIds = new Set(saves.map((s) => s.questionId));
    }

    const answerMap = new Map((activeAttempt?.answers || []).map((a) => [a.questionId, a]));

    const questions = exam.examQuestions.map((eq, index) => {
      const q = eq.question;
      const ans = answerMap.get(q.id);
      const isChecked = Boolean(ans?.checkedAt);
      const correctOpt = q.options.find((o) => o.isCorrect);

      return {
        index: index + 1,
        questionNumber: q.questionNumber ?? index + 1,
        id: q.id,
        sectionTitle: q.sectionTitle,
        passageText: q.passageText,
        prompt: q.prompt,
        imageUrl: q.imageUrl,
        diagramAssetsJson: q.diagramAssetsJson,
        difficulty: q.difficulty,
        practiceLevel: q.practiceLevel,
        sourceType: q.sourceType,
        sourceDocument: q.sourceDocument,
        sourceExplanationDoc: q.sourceExplanationDoc,
        sourcePageNumber: q.sourcePageNumber,
        explanationPageNumber: q.explanationPageNumber,
        textbookReference: q.textbookReference,
        learningObjective: q.learningObjective,
        prerequisiteTopicIds: q.prerequisiteTopicIds,
        approvalStatus: q.approvalStatus,
        reviewFlagReason: q.reviewFlagReason,
        marks: eq.marks,
        topicId: q.topic?.id || null,
        topicTitle: q.topic?.title || null,
        chapterTitle: q.topic?.chapter?.title || null,
        isSaved: savedIds.has(q.id),
        isFlagged: ans?.isFlagged || false,
        options: q.options.map((o) => ({ id: o.id, label: o.label, text: o.text })),
        // Populate study evaluation state if previously checked
        studyState: isChecked
          ? {
              checked: true,
              selectedOptionId: ans?.selectedOptionId || null,
              isCorrect: ans?.isCorrect || false,
              correctOptionId: correctOpt?.id || null,
              correctOptionLabel: correctOpt?.label || null,
              explanation: q.explanation,
              stepByStepExplanation: q.stepByStepExplanation,
              simplifiedExplanation: q.simplifiedExplanation,
            }
          : {
              checked: false,
              selectedOptionId: ans?.selectedOptionId || null,
              isCorrect: null,
              correctOptionId: null,
              correctOptionLabel: null,
              explanation: null,
              stepByStepExplanation: null,
              simplifiedExplanation: null,
            },
      };
    });

    return {
      mode: ExamMode.INTERACTIVE_STUDY,
      attemptId: activeAttempt?.id || null,
      lastQuestionIndex: activeAttempt?.lastQuestionIndex || 0,
      timeSpentSec: activeAttempt?.timeSpentSec || 0,
      examId: exam.id,
      title: exam.title,
      code: exam.code,
      year: exam.year,
      roundLabel: exam.roundLabel,
      stream: exam.stream,
      durationMinutes: exam.durationMinutes,
      totalMarks: exam.totalMarks,
      instructions: exam.instructions,
      extractionStatus: exam.extractionStatus,
      totalOriginalQuestions: exam.totalOriginalQuestions,
      verifiedCount: exam.verifiedCount,
      flaggedCount: exam.flaggedCount,
      packVersion: exam.packVersion,
      originalPdfUrl: exam.originalPdfUrl,
      answerPdfUrl: exam.answerPdfUrl,
      subject: exam.subject,
      questions,
    };
  }

  /**
   * Check a single question inside INTERACTIVE_STUDY mode & persist progress.
   */
  async checkStudyQuestion(userId: string | null, examIdOrCode: string, payload: StudyCheckPayload) {
    const exam = await prisma.exam.findFirst({
      where: { OR: [{ id: examIdOrCode }, { code: examIdOrCode }] },
      select: { id: true, totalMarks: true, passMarks: true, _count: { select: { examQuestions: true } } },
    });
    if (!exam) throw new Error(`Examination '${examIdOrCode}' not found`);

    const evaluation = await practiceService.evaluateQuestion(payload.questionId, payload.selectedOptionId);

    let attemptId: string | null = null;
    if (userId) {
      let attempt = await prisma.examAttempt.findFirst({
        where: {
          userId,
          examId: exam.id,
          mode: ExamMode.INTERACTIVE_STUDY,
          status: AttemptStatus.IN_PROGRESS,
        },
        orderBy: { updatedAt: 'desc' },
      });

      if (!attempt) {
        attempt = await prisma.examAttempt.create({
          data: {
            userId,
            examId: exam.id,
            mode: ExamMode.INTERACTIVE_STUDY,
            status: AttemptStatus.IN_PROGRESS,
            maxScore: exam._count.examQuestions,
          },
        });
      }

      await prisma.examAttemptAnswer.upsert({
        where: { attemptId_questionId: { attemptId: attempt.id, questionId: payload.questionId } },
        create: {
          attemptId: attempt.id,
          questionId: payload.questionId,
          selectedOptionId: payload.selectedOptionId,
          isCorrect: evaluation.isCorrect,
          checkedAt: new Date(),
          timeSpentSec: payload.timeSpentSec || 0,
        },
        update: {
          selectedOptionId: payload.selectedOptionId,
          isCorrect: evaluation.isCorrect,
          checkedAt: new Date(),
          timeSpentSec: { increment: payload.timeSpentSec || 0 },
        },
      });

      const allAnswers = await prisma.examAttemptAnswer.findMany({
        where: { attemptId: attempt.id, checkedAt: { not: null } },
      });
      const correctCount = allAnswers.filter((a) => a.isCorrect).length;
      const totalQ = Math.max(exam._count.examQuestions, 1);
      const pct = Math.round((correctCount / totalQ) * 100);

      await prisma.examAttempt.update({
        where: { id: attempt.id },
        data: {
          score: correctCount,
          maxScore: totalQ,
          percentage: pct,
          passed: pct >= 50,
          timeSpentSec: { increment: payload.timeSpentSec || 0 },
        },
      });

      attemptId = attempt.id;
    }

    return {
      ...evaluation,
      attemptId,
      checked: true,
    };
  }

  /**
   * Update Interactive Study navigation position, flag difficulty, or reset session.
   */
  async updateStudyProgress(userId: string, examIdOrCode: string, payload: StudyProgressPayload) {
    const exam = await prisma.exam.findFirst({
      where: { OR: [{ id: examIdOrCode }, { code: examIdOrCode }] },
      select: { id: true, _count: { select: { examQuestions: true } } },
    });
    if (!exam) throw new Error(`Examination '${examIdOrCode}' not found`);

    if (payload.resetStudy) {
      await prisma.examAttempt.deleteMany({
        where: {
          userId,
          examId: exam.id,
          mode: ExamMode.INTERACTIVE_STUDY,
          status: AttemptStatus.IN_PROGRESS,
        },
      });
      return { reset: true };
    }

    let attempt = await prisma.examAttempt.findFirst({
      where: {
        userId,
        examId: exam.id,
        mode: ExamMode.INTERACTIVE_STUDY,
        status: AttemptStatus.IN_PROGRESS,
      },
      orderBy: { updatedAt: 'desc' },
    });

    if (!attempt) {
      attempt = await prisma.examAttempt.create({
        data: {
          userId,
          examId: exam.id,
          mode: ExamMode.INTERACTIVE_STUDY,
          status: AttemptStatus.IN_PROGRESS,
          maxScore: exam._count.examQuestions,
        },
      });
    }

    if (typeof payload.lastQuestionIndex === 'number') {
      await prisma.examAttempt.update({
        where: { id: attempt.id },
        data: { lastQuestionIndex: payload.lastQuestionIndex },
      });
    }

    if (payload.flagQuestionId && typeof payload.isFlagged === 'boolean') {
      await prisma.examAttemptAnswer.upsert({
        where: { attemptId_questionId: { attemptId: attempt.id, questionId: payload.flagQuestionId } },
        create: {
          attemptId: attempt.id,
          questionId: payload.flagQuestionId,
          isFlagged: payload.isFlagged,
        },
        update: { isFlagged: payload.isFlagged },
      });
    }

    return { attemptId: attempt.id, updated: true };
  }

  /**
   * SIMULATED EXAM MODE (§3):
   * Clean test booklet — NEVER includes answers or explanations prior to submission.
   */
  async startExam(examIdOrCode: string) {
    const exam = await this.findExamByIdOrCode(examIdOrCode);
    if (!exam) throw new Error(`Examination '${examIdOrCode}' not found`);

    const questions = exam.examQuestions.map((eq, index) => ({
      index: index + 1,
      questionNumber: eq.question.questionNumber ?? index + 1,
      id: eq.question.id,
      sectionTitle: eq.question.sectionTitle,
      passageText: eq.question.passageText,
      prompt: eq.question.prompt,
      imageUrl: eq.question.imageUrl,
      diagramAssetsJson: eq.question.diagramAssetsJson,
      difficulty: eq.question.difficulty,
      practiceLevel: eq.question.practiceLevel,
      sourceType: eq.question.sourceType,
      sourceDocument: eq.question.sourceDocument,
      marks: eq.marks,
      topicTitle: eq.question.topic?.title,
      options: eq.question.options.map((o) => ({ id: o.id, label: o.label, text: o.text })),
    }));

    return {
      mode: ExamMode.SIMULATED_EXAM,
      examId: exam.id,
      title: exam.title,
      code: exam.code,
      year: exam.year,
      roundLabel: exam.roundLabel,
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
   * Submit SIMULATED EXAM answers -> lock submission -> compute official scorecard & reveal review
   */
  async submitExam(userId: string | null, examIdOrCode: string, submission: ExamSubmissionPayload) {
    const { answers, totalTimeSpentSec, clientSyncId } = submission;

    if (userId && clientSyncId) {
      const existing = await prisma.examAttempt.findUnique({ where: { clientSyncId } });
      if (existing) {
        return this.getExamAttemptReview(userId, existing.id);
      }
    }

    const exam = await this.findExamByIdOrCode(examIdOrCode);
    if (!exam) throw new Error(`Examination '${examIdOrCode}' not found`);

    const studentAnswerMap = new Map(answers.map((a) => [a.questionId, a]));
    let totalAwardedMarks = 0;
    let correctCount = 0;
    let totalPossibleMarks = 0;
    const topicStats: Record<string, { total: number; correct: number }> = {};

    const reviewItems = exam.examQuestions.map((eq, index) => {
      const q = eq.question;
      const studentAns = studentAnswerMap.get(q.id);
      const selectedOptionId = studentAns?.selectedOptionId || null;
      const timeSpentSec = studentAns?.timeSpentSec || 0;
      totalPossibleMarks += eq.marks;

      const correctOpt = q.options.find((o) => o.isCorrect);
      const isCorrect = Boolean(selectedOptionId && correctOpt && correctOpt.id === selectedOptionId);

      const topicName = q.topic?.title || 'General';
      if (!topicStats[topicName]) topicStats[topicName] = { total: 0, correct: 0 };
      topicStats[topicName].total += 1;

      if (isCorrect) {
        totalAwardedMarks += eq.marks;
        correctCount += 1;
        topicStats[topicName].correct += 1;
      }

      return {
        number: index + 1,
        questionNumber: q.questionNumber ?? index + 1,
        questionId: q.id,
        sectionTitle: q.sectionTitle,
        passageText: q.passageText,
        prompt: q.prompt,
        imageUrl: q.imageUrl,
        diagramAssetsJson: q.diagramAssetsJson,
        difficulty: q.difficulty,
        topicTitle: topicName,
        sourceType: q.sourceType,
        sourceDocument: q.sourceDocument,
        sourceExplanationDoc: q.sourceExplanationDoc,
        sourcePageNumber: q.sourcePageNumber,
        explanationPageNumber: q.explanationPageNumber,
        textbookReference: q.textbookReference,
        learningObjective: q.learningObjective,
        prerequisiteTopicIds: q.prerequisiteTopicIds,
        marks: eq.marks,
        awardedMarks: isCorrect ? eq.marks : 0,
        selectedOptionId,
        correctOptionId: correctOpt?.id || null,
        correctOptionLabel: correctOpt?.label || null,
        isCorrect,
        isFlagged: studentAns?.isFlagged || false,
        timeSpentSec,
        explanation: q.explanation,
        stepByStepExplanation: q.stepByStepExplanation,
        simplifiedExplanation: q.simplifiedExplanation,
        options: q.options.map((opt) => ({
          id: opt.id,
          label: opt.label,
          text: opt.text,
          isCorrect: opt.isCorrect,
        })),
      };
    });

    const totalQuestions = exam.examQuestions.length;
    const maxScore = totalPossibleMarks > 0 ? totalPossibleMarks : exam.totalMarks;
    const percentage = maxScore > 0 ? Math.round((totalAwardedMarks / maxScore) * 100) : 0;
    const passThresholdPct = exam.totalMarks > 0 ? (exam.passMarks / exam.totalMarks) * 100 : 50;
    const passed = percentage >= passThresholdPct;
    const { level: qualificationLevel, badge: qualificationBadge } = resolveQualification(percentage);

    const topicBreakdown = Object.entries(topicStats).map(([topic, stats]) => ({
      topic,
      total: stats.total,
      correct: stats.correct,
      percentage: Math.round((stats.correct / stats.total) * 100),
    }));

    let attemptId: string | null = null;
    if (userId) {
      const attempt = await prisma.examAttempt.create({
        data: {
          userId,
          examId: exam.id,
          mode: ExamMode.SIMULATED_EXAM,
          status: AttemptStatus.SUBMITTED,
          score: totalAwardedMarks,
          maxScore,
          percentage,
          passed,
          timeSpentSec: totalTimeSpentSec,
          clientSyncId: clientSyncId || null,
          answers: {
            create: reviewItems.map((r) => ({
              questionId: r.questionId,
              selectedOptionId: r.selectedOptionId,
              isCorrect: r.isCorrect,
              isFlagged: r.isFlagged,
              timeSpentSec: r.timeSpentSec,
            })),
          },
        },
      });
      attemptId = attempt.id;
    }

    return {
      attemptId,
      mode: ExamMode.SIMULATED_EXAM,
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
   * Revisit any submitted exam attempt for Post-Exam Review
   */
  async getExamAttemptReview(userId: string | null, attemptId: string) {
    const attempt = await prisma.examAttempt.findUnique({
      where: { id: attemptId },
      include: {
        answers: true,
        exam: {
          include: {
            subject: { select: { name: true } },
            examQuestions: {
              orderBy: { orderIndex: 'asc' },
              include: {
                question: {
                  include: {
                    options: { orderBy: { label: 'asc' } },
                    topic: { select: { title: true } },
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!attempt) throw new Error(`Exam attempt '${attemptId}' not found`);
    if (userId && attempt.userId !== userId) throw new Error('Access denied to exam attempt');

    const ansMap = new Map(attempt.answers.map((a) => [a.questionId, a]));
    let correctCount = 0;
    const topicStats: Record<string, { total: number; correct: number }> = {};

    const reviewItems = attempt.exam.examQuestions.map((eq, index) => {
      const q = eq.question;
      const ans = ansMap.get(q.id);
      const correctOpt = q.options.find((o) => o.isCorrect);
      const isCorrect = Boolean(ans?.isCorrect);
      if (isCorrect) correctCount++;

      const topicName = q.topic?.title || 'General';
      if (!topicStats[topicName]) topicStats[topicName] = { total: 0, correct: 0 };
      topicStats[topicName].total += 1;
      if (isCorrect) topicStats[topicName].correct += 1;

      return {
        number: index + 1,
        questionNumber: q.questionNumber ?? index + 1,
        questionId: q.id,
        sectionTitle: q.sectionTitle,
        passageText: q.passageText,
        prompt: q.prompt,
        imageUrl: q.imageUrl,
        diagramAssetsJson: q.diagramAssetsJson,
        difficulty: q.difficulty,
        topicTitle: topicName,
        sourceType: q.sourceType,
        sourceDocument: q.sourceDocument,
        sourceExplanationDoc: q.sourceExplanationDoc,
        sourcePageNumber: q.sourcePageNumber,
        explanationPageNumber: q.explanationPageNumber,
        textbookReference: q.textbookReference,
        marks: eq.marks,
        awardedMarks: isCorrect ? eq.marks : 0,
        selectedOptionId: ans?.selectedOptionId || null,
        correctOptionId: correctOpt?.id || null,
        correctOptionLabel: correctOpt?.label || null,
        isCorrect,
        timeSpentSec: ans?.timeSpentSec || 0,
        explanation: q.explanation,
        stepByStepExplanation: q.stepByStepExplanation,
        simplifiedExplanation: q.simplifiedExplanation,
        options: q.options.map((o) => ({ id: o.id, label: o.label, text: o.text, isCorrect: o.isCorrect })),
      };
    });

    const { level: qualificationLevel, badge: qualificationBadge } = resolveQualification(attempt.percentage);

    return {
      attemptId: attempt.id,
      mode: attempt.mode,
      examId: attempt.examId,
      examTitle: attempt.exam.title,
      subjectName: attempt.exam.subject.name,
      score: attempt.score,
      maxScore: attempt.maxScore,
      percentage: attempt.percentage,
      passed: attempt.passed,
      qualificationLevel,
      qualificationBadge,
      correctCount,
      totalQuestions: reviewItems.length,
      timeSpentSec: attempt.timeSpentSec,
      topicBreakdown: Object.entries(topicStats).map(([topic, s]) => ({
        topic,
        total: s.total,
        correct: s.correct,
        percentage: Math.round((s.correct / s.total) * 100),
      })),
      reviewItems,
    };
  }

  /**
   * Download complete exam pack for offline Interactive Study & local Timed Simulation (§7)
   */
  async getExamOfflinePack(examIdOrCode: string) {
    const exam = await this.findExamByIdOrCode(examIdOrCode);
    if (!exam) throw new Error(`Examination '${examIdOrCode}' not found`);

    const assetUrls = new Set<string>();
    const questions = exam.examQuestions.map((eq, index) => {
      const q = eq.question;
      if (q.imageUrl) assetUrls.add(q.imageUrl);
      if (Array.isArray(q.diagramAssetsJson)) {
        for (const item of q.diagramAssetsJson as Array<{ url?: string }>) {
          if (item?.url) assetUrls.add(item.url);
        }
      }
      return {
        index: index + 1,
        questionNumber: q.questionNumber ?? index + 1,
        id: q.id,
        sectionTitle: q.sectionTitle,
        passageText: q.passageText,
        prompt: q.prompt,
        imageUrl: q.imageUrl,
        diagramAssetsJson: q.diagramAssetsJson,
        difficulty: q.difficulty,
        practiceLevel: q.practiceLevel,
        sourceType: q.sourceType,
        sourceDocument: q.sourceDocument,
        sourceExplanationDoc: q.sourceExplanationDoc,
        sourcePageNumber: q.sourcePageNumber,
        explanationPageNumber: q.explanationPageNumber,
        textbookReference: q.textbookReference,
        learningObjective: q.learningObjective,
        prerequisiteTopicIds: q.prerequisiteTopicIds,
        explanation: q.explanation,
        stepByStepExplanation: q.stepByStepExplanation,
        simplifiedExplanation: q.simplifiedExplanation,
        marks: eq.marks,
        topicId: q.topic?.id || null,
        topicTitle: q.topic?.title || null,
        chapterTitle: q.topic?.chapter?.title || null,
        options: q.options.map((o) => ({
          id: o.id,
          label: o.label,
          text: o.text,
          isCorrect: o.isCorrect,
        })),
      };
    });

    return {
      packType: 'EXAM_PAPER',
      packVersion: exam.packVersion,
      downloadedAt: new Date().toISOString(),
      assetUrls: Array.from(assetUrls),
      exam: {
        id: exam.id,
        title: exam.title,
        code: exam.code,
        year: exam.year,
        roundLabel: exam.roundLabel,
        examType: exam.examType,
        stream: exam.stream,
        durationMinutes: exam.durationMinutes,
        totalMarks: exam.totalMarks,
        passMarks: exam.passMarks,
        instructions: exam.instructions,
        extractionStatus: exam.extractionStatus,
        subject: exam.subject,
      },
      questions,
    };
  }

  /**
   * Idempotently synchronize offline practice sessions, exam simulations, study checks, and saved questions
   */
  async syncOfflineActivities(userId: string, payload: OfflineSyncPayload) {
    const summary = {
      savedAdded: 0,
      savedRemoved: 0,
      practiceSessionsSynced: 0,
      studyChecksSynced: 0,
      examsSubmitted: 0,
    };

    if (payload.savedQuestions?.length) {
      for (const s of payload.savedQuestions) {
        await practiceService.saveQuestion(userId, s.questionId, s.examId, s.notes);
        summary.savedAdded += 1;
      }
    }

    if (payload.unsavedQuestionIds?.length) {
      for (const qId of payload.unsavedQuestionIds) {
        await practiceService.unsaveQuestion(userId, qId);
        summary.savedRemoved += 1;
      }
    }

    if (payload.practiceSessions?.length) {
      for (const sess of payload.practiceSessions) {
        if (sess.answers?.length) {
          await practiceService.submitPracticeSession(userId, sess);
          summary.practiceSessionsSynced += 1;
        }
      }
    }

    if (payload.studyChecks?.length) {
      for (const chk of payload.studyChecks) {
        await this.checkStudyQuestion(userId, chk.examId, {
          questionId: chk.questionId,
          selectedOptionId: chk.selectedOptionId,
          timeSpentSec: chk.timeSpentSec,
        });
        if (typeof chk.isFlagged === 'boolean') {
          await this.updateStudyProgress(userId, chk.examId, {
            flagQuestionId: chk.questionId,
            isFlagged: chk.isFlagged,
          });
        }
        summary.studyChecksSynced += 1;
      }
    }

    if (payload.examSubmissions?.length) {
      for (const sub of payload.examSubmissions) {
        await this.submitExam(userId, sub.examId, {
          answers: sub.answers,
          totalTimeSpentSec: sub.totalTimeSpentSec,
          clientSyncId: sub.clientSyncId,
        });
        summary.examsSubmitted += 1;
      }
    }

    return summary;
  }

  /**
   * Get user previous exam attempts (both Interactive Study progress and Simulated Exams)
   */
  async getUserExamHistory(userId: string) {
    const attempts = await prisma.examAttempt.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
      take: 30,
      include: {
        exam: {
          select: {
            title: true,
            code: true,
            year: true,
            roundLabel: true,
            subject: {
              select: { name: true, colorHex: true },
            },
          },
        },
        _count: { select: { answers: true } },
      },
    });

    return attempts.map((a) => ({
      id: a.id,
      examId: a.examId,
      mode: a.mode,
      status: a.status,
      examTitle: a.exam.title,
      examCode: a.exam.code,
      year: a.exam.year,
      roundLabel: a.exam.roundLabel,
      subjectName: a.exam.subject.name,
      colorHex: a.exam.subject.colorHex,
      score: a.score,
      maxScore: a.maxScore,
      percentage: a.percentage,
      passed: a.passed,
      answeredCount: a._count.answers,
      timeSpentSec: a.timeSpentSec,
      completedAt: a.completedAt,
      updatedAt: a.updatedAt,
    }));
  }

  async getExamPdfPath(examIdOrCode: string, type: 'paper' | 'solution' = 'paper'): Promise<string> {
    const exam = await prisma.exam.findFirst({
      where: { OR: [{ id: examIdOrCode }, { code: examIdOrCode }] },
      select: { originalPdfUrl: true, answerPdfUrl: true },
    });

    if (!exam) throw new Error(`Exam not found: ${examIdOrCode}`);

    const relPath =
      type === 'solution'
        ? exam.answerPdfUrl || exam.originalPdfUrl
        : exam.originalPdfUrl || exam.answerPdfUrl;

    if (!relPath) {
      throw new Error(`No PDF document registered for exam ${examIdOrCode} (type: ${type})`);
    }

    const fullPath = path.resolve(relPath);
    if (!fs.existsSync(fullPath)) {
      throw new Error(`Exam PDF file not found at ${fullPath}`);
    }

    return fullPath;
  }
}

export const examService = new ExamService();
