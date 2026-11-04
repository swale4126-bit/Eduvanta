// Practice Controller — Request Handlers for Assessments & Practice Sessions

import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { practiceService } from './practice.service.js';
import { DifficultyLevel } from '@prisma/client';

const evaluateSchema = z.object({
  questionId: z.string().uuid(),
  selectedOptionId: z.string().uuid(),
});

const submitSessionSchema = z.object({
  topicId: z.string().uuid().optional(),
  subjectId: z.string().uuid().optional(),
  answers: z.array(
    z.object({
      questionId: z.string().uuid(),
      selectedOptionId: z.string().uuid(),
      timeSpentSec: z.number().nonnegative().optional(),
    })
  ).min(1, 'Session must have at least one answered question'),
});

export class PracticeController {
  async getQuestions(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const topicId = typeof req.query.topicId === 'string' ? req.query.topicId : undefined;
      const chapterId = typeof req.query.chapterId === 'string' ? req.query.chapterId : undefined;
      const subjectId = typeof req.query.subjectId === 'string' ? req.query.subjectId : undefined;
      const difficulty = typeof req.query.difficulty === 'string' ? (req.query.difficulty as DifficultyLevel) : undefined;
      const limit = typeof req.query.limit === 'string' ? parseInt(req.query.limit, 10) : 10;

      const questions = await practiceService.getQuestions({
        topicId,
        chapterId,
        subjectId,
        difficulty,
        limit,
      });

      res.status(200).json({
        success: true,
        message: 'Practice questions retrieved successfully',
        data: questions,
      });
    } catch (error) {
      next(error);
    }
  }

  async evaluateQuestion(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const parsed = evaluateSchema.parse(req.body);
      const result = await practiceService.evaluateQuestion(parsed.questionId, parsed.selectedOptionId);

      res.status(200).json({
        success: true,
        message: 'Question evaluated successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async submitSession(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const parsed = submitSessionSchema.parse(req.body);
      const userId = (req as any).user?.id || null;

      const result = await practiceService.submitPracticeSession(userId, parsed);

      res.status(200).json({
        success: true,
        message: 'Practice session submitted successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getUserHistory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        res.status(401).json({
          success: false,
          message: 'Authentication required to view practice history',
        });
        return;
      }

      const history = await practiceService.getUserHistory(userId);

      res.status(200).json({
        success: true,
        message: 'Practice history retrieved successfully',
        data: history,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const practiceController = new PracticeController();
