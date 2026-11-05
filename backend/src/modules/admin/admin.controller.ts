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
      const subjectId = typeof req.query.subjectId === 'string' ? req.query.subjectId : undefined;
      const topicId = typeof req.query.topicId === 'string' ? req.query.topicId : undefined;
      const page = typeof req.query.page === 'string' ? parseInt(req.query.page, 10) : 1;
      const limit = typeof req.query.limit === 'string' ? parseInt(req.query.limit, 10) : 20;

      const results = await adminService.getPendingQuestions({
        status,
        sourceType,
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
}

export const adminController = new AdminController();
