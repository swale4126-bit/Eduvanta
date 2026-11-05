// Curriculum Controller — Request handling and response formatting

import { Request, Response, NextFunction } from 'express';
import { curriculumService } from './curriculum.service.js';
import { StreamType } from '@prisma/client';

export class CurriculumController {
  async getGrades(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const grades = await curriculumService.getGrades();
      res.status(200).json({
        success: true,
        message: 'Grades retrieved successfully',
        data: grades,
      });
    } catch (error) {
      next(error);
    }
  }

  async getSubjects(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const param = Array.isArray(req.params.gradeLevel) ? req.params.gradeLevel[0] : req.params.gradeLevel;
      const gradeLevel = parseInt(String(param), 10);

      if (isNaN(gradeLevel)) {
        res.status(400).json({
          success: false,
          message: 'Invalid gradeLevel parameter. Must be an integer (e.g. 9, 10, 11, 12).',
        });
        return;
      }

      let stream: StreamType | undefined = undefined;
      if (req.query.stream) {
        const streamStr = String(req.query.stream).toUpperCase();
        if (Object.values(StreamType).includes(streamStr as StreamType)) {
          stream = streamStr as StreamType;
        }
      }

      const subjects = await curriculumService.getSubjectsByGrade(gradeLevel, stream);

      if (!subjects) {
        res.status(404).json({
          success: false,
          message: `Grade level ${gradeLevel} not found.`,
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: `Subjects for Grade ${gradeLevel} retrieved successfully`,
        data: subjects,
      });
    } catch (error) {
      next(error);
    }
  }

  async getSubjectDetails(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const subjectId = Array.isArray(req.params.subjectId) ? req.params.subjectId[0] : req.params.subjectId;
      const subject = await curriculumService.getSubjectDetails(String(subjectId));

      if (!subject) {
        res.status(404).json({
          success: false,
          message: `Subject ${subjectId} not found.`,
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Subject details retrieved successfully',
        data: subject,
      });
    } catch (error) {
      next(error);
    }
  }

  async getChapterDetails(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const chapterId = Array.isArray(req.params.chapterId) ? req.params.chapterId[0] : req.params.chapterId;
      const chapter = await curriculumService.getChapterDetails(String(chapterId));

      if (!chapter) {
        res.status(404).json({
          success: false,
          message: `Chapter ${chapterId} not found.`,
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Chapter details retrieved successfully',
        data: chapter,
      });
    } catch (error) {
      next(error);
    }
  }

  async getTopicLessons(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const topicId = Array.isArray(req.params.topicId) ? req.params.topicId[0] : req.params.topicId;
      const topic = await curriculumService.getTopicLessons(String(topicId));

      if (!topic) {
        res.status(404).json({
          success: false,
          message: `Topic ${topicId} not found.`,
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Topic lessons and questions retrieved successfully',
        data: topic,
      });
    } catch (error) {
      next(error);
    }
  }

  async getLesson(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const lessonId = Array.isArray(req.params.lessonId) ? req.params.lessonId[0] : req.params.lessonId;
      const lesson = await curriculumService.getLessonById(String(lessonId));

      if (!lesson) {
        res.status(404).json({
          success: false,
          message: `Lesson ${lessonId} not found.`,
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Lesson retrieved successfully',
        data: lesson,
      });
    } catch (error) {
      next(error);
    }
  }

  async getVirtualLabs(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const subjectId = typeof req.query.subjectId === 'string' ? req.query.subjectId : undefined;
      const topicId = typeof req.query.topicId === 'string' ? req.query.topicId : undefined;

      const labs = await curriculumService.getVirtualLabs(subjectId, topicId);

      res.status(200).json({
        success: true,
        message: 'Virtual laboratories retrieved successfully',
        data: labs,
      });
    } catch (error) {
      next(error);
    }
  }

  async getVirtualLab(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const labId = Array.isArray(req.params.labId) ? req.params.labId[0] : req.params.labId;
      const lab = await curriculumService.getVirtualLabById(String(labId));

      if (!lab) {
        res.status(404).json({
          success: false,
          message: `Virtual laboratory ${labId} not found.`,
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Virtual laboratory retrieved successfully',
        data: lab,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const curriculumController = new CurriculumController();
