// Practice Controller — Strict Filter Queries, Interactive Study, Timed Simulation, Bookmarks & Offline Sync

import { Request, Response, NextFunction } from 'express';
import fs from 'fs';
import { z } from 'zod';
import {
  DifficultyLevel,
  ExamType,
  PracticeStyleLevel,
  QuestionSourceType,
  StreamType,
} from '@prisma/client';
import { practiceService } from './practice.service.js';
import { examService } from './exam.service.js';

const evaluateSchema = z.object({
  questionId: z.string().uuid(),
  selectedOptionId: z.string().uuid(),
});

const submitSessionSchema = z.object({
  gradeLevel: z.number().int().optional(),
  topicId: z.string().uuid().optional(),
  subjectId: z.string().uuid().optional(),
  sourceFilter: z.nativeEnum(QuestionSourceType).optional(),
  clientSyncId: z.string().min(1).optional(),
  answers: z
    .array(
      z.object({
        questionId: z.string().uuid(),
        selectedOptionId: z.string().uuid(),
        timeSpentSec: z.number().nonnegative().optional(),
      })
    )
    .min(1, 'Session must have at least one answered question'),
});

const saveQuestionSchema = z.object({
  questionId: z.string().uuid(),
  examId: z.string().uuid().optional(),
  notes: z.string().max(1000).optional(),
});

const studyCheckSchema = z.object({
  questionId: z.string().uuid(),
  selectedOptionId: z.string().uuid(),
  timeSpentSec: z.number().nonnegative().optional(),
});

const studyProgressSchema = z.object({
  lastQuestionIndex: z.number().int().nonnegative().optional(),
  flagQuestionId: z.string().uuid().optional(),
  isFlagged: z.boolean().optional(),
  resetStudy: z.boolean().optional(),
});

const submitExamSchema = z.object({
  totalTimeSpentSec: z.number().nonnegative(),
  clientSyncId: z.string().min(1).optional(),
  answers: z.array(
    z.object({
      questionId: z.string().uuid(),
      selectedOptionId: z.string().uuid().optional(),
      timeSpentSec: z.number().nonnegative().optional(),
      isFlagged: z.boolean().optional(),
    })
  ),
});

const offlineSyncSchema = z.object({
  savedQuestions: z
    .array(
      z.object({
        questionId: z.string().uuid(),
        examId: z.string().uuid().optional(),
        notes: z.string().optional(),
      })
    )
    .optional(),
  unsavedQuestionIds: z.array(z.string().uuid()).optional(),
  practiceSessions: z
    .array(
      z.object({
        clientSyncId: z.string().min(1),
        gradeLevel: z.number().int().optional(),
        subjectId: z.string().uuid().optional(),
        topicId: z.string().uuid().optional(),
        sourceFilter: z.nativeEnum(QuestionSourceType).optional(),
        answers: z.array(
          z.object({
            questionId: z.string().uuid(),
            selectedOptionId: z.string().uuid(),
            timeSpentSec: z.number().nonnegative().optional(),
          })
        ),
      })
    )
    .optional(),
  studyChecks: z
    .array(
      z.object({
        examId: z.string().uuid(),
        questionId: z.string().uuid(),
        selectedOptionId: z.string().uuid(),
        timeSpentSec: z.number().nonnegative().optional(),
        isFlagged: z.boolean().optional(),
      })
    )
    .optional(),
  examSubmissions: z
    .array(
      z.object({
        examId: z.string().uuid(),
        clientSyncId: z.string().min(1),
        totalTimeSpentSec: z.number().nonnegative(),
        answers: z.array(
          z.object({
            questionId: z.string().uuid(),
            selectedOptionId: z.string().uuid().optional(),
            timeSpentSec: z.number().nonnegative().optional(),
            isFlagged: z.boolean().optional(),
          })
        ),
      })
    )
    .optional(),
});

function parseQuestionFilterQuery(req: Request) {
  const gradeLevel =
    typeof req.query.gradeLevel === 'string' && !Number.isNaN(parseInt(req.query.gradeLevel, 10))
      ? parseInt(req.query.gradeLevel, 10)
      : undefined;
  const rawStream = typeof req.query.stream === 'string' ? req.query.stream.toUpperCase() : undefined;
  const stream =
    rawStream && Object.values(StreamType).includes(rawStream as StreamType)
      ? (rawStream as StreamType)
      : undefined;
  const subjectId = typeof req.query.subjectId === 'string' && req.query.subjectId ? req.query.subjectId : undefined;
  const chapterId = typeof req.query.chapterId === 'string' && req.query.chapterId ? req.query.chapterId : undefined;
  const topicId = typeof req.query.topicId === 'string' && req.query.topicId ? req.query.topicId : undefined;
  const difficulty =
    typeof req.query.difficulty === 'string' &&
    Object.values(DifficultyLevel).includes(req.query.difficulty as DifficultyLevel)
      ? (req.query.difficulty as DifficultyLevel)
      : undefined;
  const practiceLevel =
    typeof req.query.practiceLevel === 'string' &&
    Object.values(PracticeStyleLevel).includes(req.query.practiceLevel as PracticeStyleLevel)
      ? (req.query.practiceLevel as PracticeStyleLevel)
      : undefined;
  const sourceType =
    typeof req.query.sourceType === 'string' &&
    Object.values(QuestionSourceType).includes(req.query.sourceType as QuestionSourceType)
      ? (req.query.sourceType as QuestionSourceType)
      : undefined;
  const examYear =
    typeof req.query.examYear === 'string' && !Number.isNaN(parseInt(req.query.examYear, 10))
      ? parseInt(req.query.examYear, 10)
      : undefined;
  const excludeIds =
    typeof req.query.excludeIds === 'string' && req.query.excludeIds.length > 0
      ? req.query.excludeIds.split(',').filter(Boolean)
      : undefined;
  const limit =
    typeof req.query.limit === 'string' && !Number.isNaN(parseInt(req.query.limit, 10))
      ? parseInt(req.query.limit, 10)
      : 15;
  const offset =
    typeof req.query.offset === 'string' && !Number.isNaN(parseInt(req.query.offset, 10))
      ? parseInt(req.query.offset, 10)
      : 0;

  return {
    gradeLevel,
    stream,
    subjectId,
    chapterId,
    topicId,
    difficulty,
    practiceLevel,
    sourceType,
    examYear,
    excludeIds,
    onlySavedForUserId: req.query.onlySaved === 'true' ? req.user?.id : undefined,
    onlyMistakesForUserId: req.query.onlyMistakes === 'true' ? req.user?.id : undefined,
    limit,
    offset,
  };
}

export class PracticeController {
  async getQuestions(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const filters = parseQuestionFilterQuery(req);
      const questions = await practiceService.getQuestions(filters);

      res.status(200).json({
        success: true,
        message: 'Practice questions retrieved successfully',
        data: questions,
      });
    } catch (error) {
      next(error);
    }
  }

  async getFilterAvailability(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const filters = parseQuestionFilterQuery(req);
      const counts = await practiceService.getFilterAvailability(filters);

      res.status(200).json({
        success: true,
        message: 'Filter availability retrieved successfully',
        data: counts,
      });
    } catch (error) {
      next(error);
    }
  }

  async getOfflinePracticePack(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const filters = parseQuestionFilterQuery(req);
      const pack = await practiceService.getOfflinePracticePack(filters);

      res.status(200).json({
        success: true,
        message: 'Offline practice pack ready',
        data: pack,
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
      const userId = req.user?.id || null;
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
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ success: false, message: 'Authentication required' });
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

  async getSavedQuestions(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(200).json({ success: true, data: [] });
        return;
      }
      const items = await practiceService.getSavedQuestions(userId);
      res.status(200).json({ success: true, data: items });
    } catch (error) {
      next(error);
    }
  }

  async saveQuestion(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ success: false, message: 'Sign in to sync saved questions across devices' });
        return;
      }
      const parsed = saveQuestionSchema.parse(req.body);
      const saved = await practiceService.saveQuestion(userId, parsed.questionId, parsed.examId, parsed.notes);
      res.status(200).json({ success: true, data: saved });
    } catch (error) {
      next(error);
    }
  }

  async unsaveQuestion(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }
      const result = await practiceService.unsaveQuestion(userId, String(req.params.questionId));
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  // ==========================================
  // National Entrance Exams: Study & Simulator
  // ==========================================

  async getExams(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const gradeLevel =
        typeof req.query.gradeLevel === 'string' && !Number.isNaN(parseInt(req.query.gradeLevel, 10))
          ? parseInt(req.query.gradeLevel, 10)
          : undefined;
      const stream = typeof req.query.stream === 'string' ? (req.query.stream as StreamType) : undefined;
      const subjectId = typeof req.query.subjectId === 'string' ? req.query.subjectId : undefined;
      const year =
        typeof req.query.year === 'string' && !Number.isNaN(parseInt(req.query.year, 10))
          ? parseInt(req.query.year, 10)
          : undefined;
      const examType = typeof req.query.examType === 'string' ? (req.query.examType as ExamType) : undefined;

      const exams = await examService.getAvailableExams({ gradeLevel, stream, subjectId, year, examType });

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
      const exam = await examService.getExamDetails(String(req.params.examId));
      res.status(200).json({ success: true, data: exam });
    } catch (error) {
      next(error);
    }
  }

  async getExamInteractiveStudy(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const study = await examService.getExamInteractiveStudy(String(req.params.examId), req.user?.id || null);
      res.status(200).json({
        success: true,
        message: 'Interactive study paper loaded successfully',
        data: study,
      });
    } catch (error) {
      next(error);
    }
  }

  async checkStudyQuestion(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const parsed = studyCheckSchema.parse(req.body);
      const result = await examService.checkStudyQuestion(
        req.user?.id || null,
        String(req.params.examId),
        parsed
      );
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async updateStudyProgress(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(200).json({ success: true, data: { updated: false, guest: true } });
        return;
      }
      const parsed = studyProgressSchema.parse(req.body);
      const result = await examService.updateStudyProgress(userId, String(req.params.examId), parsed);
      res.status(200).json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  }

  async startExam(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const booklet = await examService.startExam(String(req.params.examId));
      res.status(200).json({
        success: true,
        message: 'Simulated examination started',
        data: booklet,
      });
    } catch (error) {
      next(error);
    }
  }

  async submitExam(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const parsed = submitExamSchema.parse(req.body);
      const scorecard = await examService.submitExam(req.user?.id || null, String(req.params.examId), parsed);
      res.status(200).json({
        success: true,
        message: 'Exam submitted and evaluated successfully',
        data: scorecard,
      });
    } catch (error) {
      next(error);
    }
  }

  async getExamAttemptReview(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const review = await examService.getExamAttemptReview(
        req.user?.id || null,
        String(req.params.attemptId)
      );
      res.status(200).json({ success: true, data: review });
    } catch (error) {
      next(error);
    }
  }

  async downloadExamPack(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const pack = await examService.getExamOfflinePack(String(req.params.examId));
      res.status(200).json({ success: true, data: pack });
    } catch (error) {
      next(error);
    }
  }

  async syncOffline(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ success: false, message: 'Authentication required for cloud sync' });
        return;
      }
      const parsed = offlineSyncSchema.parse(req.body);
      const summary = await examService.syncOfflineActivities(userId, parsed);
      res.status(200).json({
        success: true,
        message: 'Offline progress synchronized successfully',
        data: summary,
      });
    } catch (error) {
      next(error);
    }
  }

  async getUserExamHistory(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user?.id;
      if (!userId) {
        res.status(401).json({ success: false, message: 'Authentication required to view exam history' });
        return;
      }
      const history = await examService.getUserExamHistory(userId);
      res.status(200).json({ success: true, data: history });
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

        const chunksize = end - start + 1;
        const file = fs.createReadStream(fullPath, { start, end });
        res.writeHead(206, {
          'Content-Range': `bytes ${start}-${end}/${fileSize}`,
          'Accept-Ranges': 'bytes',
          'Content-Length': chunksize,
          'Content-Type': 'application/pdf',
        });
        file.pipe(res);
      } else {
        res.writeHead(200, {
          'Content-Length': fileSize,
          'Content-Type': 'application/pdf',
          'Accept-Ranges': 'bytes',
        });
        fs.createReadStream(fullPath).pipe(res);
      }
    } catch (error) {
      next(error);
    }
  }
}

export const practiceController = new PracticeController();
