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
      const rawGrade = param || req.query.gradeLevel || '9';
      const gradeLevel = parseInt(String(rawGrade), 10);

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

  async getPracticalActivities(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const gradeLevel = req.query.gradeLevel ? parseInt(String(req.query.gradeLevel), 10) : undefined;
      const chapterNumber = req.query.chapterNumber ? parseInt(String(req.query.chapterNumber), 10) : undefined;
      const subject = typeof req.query.subject === 'string' ? req.query.subject : undefined;
      const format = typeof req.query.format === 'string' ? req.query.format : undefined;
      const search = typeof req.query.search === 'string' ? req.query.search : undefined;
      const limit = req.query.limit ? parseInt(String(req.query.limit), 10) : 50;
      const offset = req.query.offset ? parseInt(String(req.query.offset), 10) : 0;

      const result = await curriculumService.getPracticalActivities({
        gradeLevel,
        chapterNumber,
        subject,
        format,
        search,
        limit,
        offset,
      });

      res.status(200).json({
        success: true,
        message: 'Practical activities inventory retrieved successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  async getPracticalActivity(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const id = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
      const activity = await curriculumService.getPracticalActivityById(String(id));

      if (!activity) {
        res.status(404).json({
          success: false,
          message: `Practical activity ${id} not found.`,
        });
        return;
      }

      res.status(200).json({
        success: true,
        message: 'Practical activity retrieved successfully',
        data: activity,
      });
    } catch (error) {
      next(error);
    }
  }

  async getTopicPrerequisites(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const topicId = Array.isArray(req.params.topicId) ? req.params.topicId[0] : req.params.topicId;
      const data = await curriculumService.getTopicPrerequisites(String(topicId));

      res.status(200).json({
        success: true,
        message: 'Topic prerequisites retrieved successfully',
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  async getQuestionPrerequisites(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const questionId = Array.isArray(req.params.questionId) ? req.params.questionId[0] : req.params.questionId;
      const data = await curriculumService.getQuestionPrerequisites(String(questionId));

      res.status(200).json({
        success: true,
        message: 'Question foundational prerequisites retrieved successfully',
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  async checkReadiness(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const { userGradeLevel, questionId } = req.body;
      if (!userGradeLevel || !questionId) {
        res.status(400).json({
          success: false,
          message: 'userGradeLevel (number) and questionId (string) are required in request body.',
        });
        return;
      }

      const data = await curriculumService.checkQuestionReadiness(Number(userGradeLevel), String(questionId));

      res.status(200).json({
        success: true,
        message: 'Readiness check completed',
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  async getProgressionGraph(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const subject = typeof req.query.subject === 'string' ? req.query.subject : undefined;
      const data = await curriculumService.getProgressionGraph(subject);

      res.status(200).json({
        success: true,
        message: 'Concept progression graph retrieved successfully',
        data,
      });
    } catch (error) {
      next(error);
    }
  }

  async saveLabReport(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }
      const labId = String(req.params.labId);
      const { title, hypothesis, variablesData, observations, conclusions } = req.body;

      const report = await curriculumService.saveLabExperimentReport(userId, labId, {
        title: title || 'Experiment Report',
        hypothesis,
        variablesData: variablesData || {},
        observations: observations || '',
        conclusions
      });

      res.status(201).json({
        success: true,
        message: 'Lab experiment report saved to personal workspace',
        data: report
      });
    } catch (error) {
      next(error);
    }
  }

  async getLabReports(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }
      const labId = req.params.labId ? String(req.params.labId) : undefined;
      const reports = await curriculumService.getLabExperimentReports(userId, labId);

      res.status(200).json({
        success: true,
        data: reports
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteLabReport(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = (req as any).user?.id;
      if (!userId) {
        res.status(401).json({ success: false, message: 'Authentication required' });
        return;
      }
      const reportId = String(req.params.reportId);
      await curriculumService.deleteLabExperimentReport(userId, reportId);

      res.status(200).json({
        success: true,
        message: 'Lab experiment report deleted'
      });
    } catch (error) {
      next(error);
    }
  }
}

export const curriculumController = new CurriculumController();
