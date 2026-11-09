// Practice Controller — Request Handlers for Assessments, Mock Exams & Practice Sessions

import { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import { z } from 'zod';
import { practiceService } from './practice.service.js';
import { examService } from './exam.service.js';
import { DifficultyLevel, StreamType, QuestionSourceType, ExamType } from '@prisma/client';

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

const submitExamSchema = z.object({
  totalTimeSpentSec: z.number().nonnegative(),
  answers: z.array(
    z.object({
      questionId: z.string().uuid(),
      selectedOptionId: z.string().uuid().optional(),
      timeSpentSec: z.number().nonnegative().optional(),
    })
  ),
});

export class PracticeController {
  async getQuestions(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const topicId = typeof req.query.topicId === 'string' ? req.query.topicId : undefined;
      const chapterId = typeof req.query.chapterId === 'string' ? req.query.chapterId : undefined;
      const subjectId = typeof req.query.subjectId === 'string' ? req.query.subjectId : undefined;
      const difficulty = typeof req.query.difficulty === 'string' ? (req.query.difficulty as DifficultyLevel) : undefined;
      const sourceType = typeof req.query.sourceType === 'string' ? (req.query.sourceType as QuestionSourceType) : undefined;
      const limit = typeof req.query.limit === 'string' ? parseInt(req.query.limit, 10) : 10;

      const questions = await practiceService.getQuestions({
        topicId,
        chapterId,
        subjectId,
        difficulty,
        sourceType,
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

  // ==========================================
  // Mock Exams & National Entrance Examination
  // ==========================================

  async getExams(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const gradeLevel = typeof req.query.gradeLevel === 'string' ? parseInt(req.query.gradeLevel, 10) : undefined;
      const stream = typeof req.query.stream === 'string' ? (req.query.stream as StreamType) : undefined;
      const subjectId = typeof req.query.subjectId === 'string' ? req.query.subjectId : undefined;
      const year = typeof req.query.year === 'string' ? parseInt(req.query.year, 10) : undefined;
      const examType = typeof req.query.examType === 'string' ? (req.query.examType as ExamType) : undefined;

      const exams = await examService.getAvailableExams({
        gradeLevel,
        stream,
        subjectId,
        year,
        examType,
      });

      res.status(200).json({
        success: true,
        message: 'Available examinations retrieved successfully',
        data: exams,
      });
    } catch (error) {
      next(error);
    }
  }

  async getExamDetails(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const examId = String(req.params.examId);
      const exam = await examService.getExamDetails(examId);

      res.status(200).json({
        success: true,
        message: 'Exam details retrieved successfully',
        data: exam,
      });
    } catch (error) {
      next(error);
    }
  }

  async startExam(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const examId = String(req.params.examId);
      const booklet = await examService.startExam(examId);

      res.status(200).json({
        success: true,
        message: 'Exam started successfully',
        data: booklet,
      });
    } catch (error) {
      next(error);
    }
  }

  async submitExam(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const examId = String(req.params.examId);
      const parsed = submitExamSchema.parse(req.body);
      const userId = (req as any).user?.id || null;

      const scorecard = await examService.submitExam(userId, examId, parsed);

      res.status(200).json({
        success: true,
        message: 'Exam submitted and evaluated successfully',
        data: scorecard,
      });
    } catch (error) {
      next(error);
    }
  }

  async getUserExamHistory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        res.status(401).json({
          success: false,
          message: 'Authentication required to view exam history',
        });
        return;
      }

      const history = await examService.getUserExamHistory(userId);

      res.status(200).json({
        success: true,
        message: 'Exam history retrieved successfully',
        data: history,
      });
    } catch (error) {
      next(error);
    }
  }

  async streamExamPdf(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const examId = String(req.params.examId);
      const type = req.query.type === 'solution' ? 'solution' : 'paper';

      const fullPath = await examService.getExamPdfPath(examId, type);
      const stat = fs.statSync(fullPath);
      const fileSize = stat.size;
      const range = req.headers.range;

      if (range) {
        const parts = range.replace(/bytes=/, '').split('-');
        const start = parseInt(parts[0], 10);
        const end = parts[1] ? parseInt(parts[1], 10) : fileSize - 1;

        if (start >= fileSize) {
          res.status(416).send('Requested range not satisfiable\n' + start + ' >= ' + fileSize);
          return;
        }

        const chunksize = (end - start) + 1;
        const file = fs.createReadStream(fullPath, { start, end });
        const head = {
          'Content-Range': `bytes ${start}-${end}/${fileSize}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': chunksize,
          'Content-Type': 'application/pdf',
        };

        res.writeHead(206, head);
        file.pipe(res);
      } else {
        const head = {
          'Content-Length': fileSize,
          'Content-Type': 'application/pdf',
          'Accept-Ranges': 'bytes',
        };
        res.writeHead(200, head);
        fs.createReadStream(fullPath).pipe(res);
      }
    } catch (error) {
      next(error);
    }
  }
}

export const practiceController = new PracticeController();
