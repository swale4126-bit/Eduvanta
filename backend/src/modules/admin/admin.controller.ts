// Admin Content Management Controller — Request Handlers for Owner Verification & Extraction CMS

import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { adminService } from './admin.service.js';
import { ContentApprovalStatus, DifficultyLevel, QuestionSourceType } from '@prisma/client';

const reviewQuestionSchema = z.object({
  approvalStatus: z.nativeEnum(ContentApprovalStatus),
  prompt: z.string().min(5).optional(),
  explanation: z.string().min(5).optional(),
  difficulty: z.nativeEnum(DifficultyLevel).optional(),
  learningObjective: z.string().optional(),
  prerequisiteTopicIds: z.array(z.string().uuid()).optional(),
  options: z
    .array(
      z.object({
        label: z.string().min(1),
        text: z.string().min(1),
        isCorrect: z.boolean(),
      })
    )
    .optional(),
  reviewerNotes: z.string().optional(),
});

const matchExplanationSchema = z.object({
  explanation: z.string().min(5),
  sourceExplanationDoc: z.string().optional(),
});

const generateQuestionsSchema = z.object({
  topicId: z.string().uuid(),
  count: z.number().int().min(1).max(10).optional().default(3),
  difficulty: z.nativeEnum(DifficultyLevel).optional(),
  autoApprove: z.boolean().optional().default(false),
});

const batchApproveSchema = z.object({
  questionIds: z.array(z.string().uuid()).min(1),
  reviewerNotes: z.string().optional(),
});

const batchRejectSchema = z.object({
  questionIds: z.array(z.string().uuid()).min(1),
  reason: z.string().optional(),
});

export class AdminController {
  async getStats(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const stats = await adminService.getIngestionStats();
      res.status(200).json({
        success: true,
        message: 'Content management statistics retrieved successfully',
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  }

  async scanExamFiles(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const scan = await adminService.scanExamSources();
      res.status(200).json({
        success: true,
        message: 'Exam source repository scanned successfully',
        data: scan,
      });
    } catch (error) {
      next(error);
    }
  }

  async getPendingQuestions(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const status = typeof req.query.status === 'string' ? (req.query.status as ContentApprovalStatus) : undefined;
      const sourceType = typeof req.query.sourceType === 'string' ? (req.query.sourceType as QuestionSourceType) : undefined;
      const difficulty = typeof req.query.difficulty === 'string' ? (req.query.difficulty as DifficultyLevel) : undefined;
      const gradeLevel = typeof req.query.gradeLevel === 'string' ? parseInt(req.query.gradeLevel, 10) : undefined;
      const subjectId = typeof req.query.subjectId === 'string' ? req.query.subjectId : undefined;
      const topicId = typeof req.query.topicId === 'string' ? req.query.topicId : undefined;
      const page = typeof req.query.page === 'string' ? parseInt(req.query.page, 10) : 1;
      const limit = typeof req.query.limit === 'string' ? parseInt(req.query.limit, 10) : 20;

      const results = await adminService.getPendingQuestions({
        status,
        sourceType,
        difficulty,
        gradeLevel,
        subjectId,
        topicId,
        page,
        limit,
      });

      res.status(200).json({
        success: true,
        message: 'Pending questions retrieved for owner verification',
        data: results,
      });
    } catch (error) {
      next(error);
    }
  }

  async reviewQuestion(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const questionId = String(req.params.questionId);
      const parsed = reviewQuestionSchema.parse(req.body);
      const reviewerName = (req as any).user?.id || 'Platform Owner';

      const updated = await adminService.reviewQuestion(questionId, reviewerName, parsed);

      res.status(200).json({
        success: true,
        message: `Question verification updated to ${parsed.approvalStatus}`,
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }

  async matchExplanation(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const questionId = String(req.params.questionId);
      const parsed = matchExplanationSchema.parse(req.body);
      const reviewerName = (req as any).user?.id || 'Platform Owner';

      const updated = await adminService.matchExplanation(questionId, {
        explanation: parsed.explanation,
        sourceExplanationDoc: parsed.sourceExplanationDoc,
        verifiedBy: reviewerName,
      });

      res.status(200).json({
        success: true,
        message: 'Question explanation matched successfully',
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }

  async generateAiQuestions(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const parsed = generateQuestionsSchema.parse(req.body);
      const reviewerName = (req as any).user?.id || 'Platform Owner';

      const result = await adminService.generateAiQuestions({
        topicId: parsed.topicId,
        count: parsed.count,
        difficulty: parsed.difficulty,
        autoApprove: parsed.autoApprove,
        reviewerName,
      });

      res.status(201).json({
        success: true,
        message: `Generated ${result.countGenerated} questions (Status: ${result.approvalStatus})`,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async batchApproveQuestions(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const parsed = batchApproveSchema.parse(req.body);
      const reviewerName = (req as any).user?.id || 'Platform Owner';

      const result = await adminService.batchApproveQuestions(
        parsed.questionIds,
        reviewerName,
        parsed.reviewerNotes
      );

      res.status(200).json({
        success: true,
        message: `Approved ${result.approvedCount} questions into student question bank`,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async batchRejectQuestions(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const parsed = batchRejectSchema.parse(req.body);
      const reviewerName = (req as any).user?.id || 'Platform Owner';

      const result = await adminService.batchRejectQuestions(
        parsed.questionIds,
        reviewerName,
        parsed.reason
      );

      res.status(200).json({
        success: true,
        message: `Rejected ${result.rejectedCount} questions`,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async extractExam(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const examId = String(req.params.examId);
      const report = await adminService.extractExamPaper(examId);
      res.status(200).json({
        success: true,
        message: `Extracted ${report.savedCount} questions (${report.verifiedCount} verified, ${report.flaggedCount} flagged)`,
        data: report,
      });
    } catch (error) {
      next(error);
    }
  }

  async getExamExtractionStatus(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const exams = await adminService.getExamExtractionStatus();
      res.status(200).json({
        success: true,
        message: 'Exam extraction status retrieved successfully',
        data: exams,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const adminController = new AdminController();
