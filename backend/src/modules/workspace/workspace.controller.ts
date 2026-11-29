// Workspace Controller — HTTP request handling for Flashcards, Notes & Study Goals
// Module: Step 8 Student Learning Workspace

import { Request, Response, NextFunction } from 'express';
import { workspaceService } from './workspace.service.js';

export class WorkspaceController {
  // ==========================================
  // 1. FLASHCARDS
  // ==========================================

  async getFlashcards(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.id;
      const subjectName = req.query.subjectName ? String(req.query.subjectName) : undefined;
      const dueOnly = req.query.dueOnly === 'true';

      const flashcards = await workspaceService.getFlashcards(userId, {
        subjectName,
        dueOnly,
      });

      res.status(200).json({
        success: true,
        statusCode: 200,
        data: flashcards,
      });
    } catch (error) {
      next(error);
    }
  }

  async createFlashcard(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.id;
      const { frontText, backText, category, subjectName } = req.body;

      if (!frontText || !frontText.trim()) {
        res.status(400).json({
          success: false,
          statusCode: 400,
          message: 'Front text (question or prompt) is required.',
        });
        return;
      }

      if (!backText || !backText.trim()) {
        res.status(400).json({
          success: false,
          statusCode: 400,
          message: 'Back text (answer or explanation) is required.',
        });
        return;
      }

      const flashcard = await workspaceService.createFlashcard(userId, {
        frontText,
        backText,
        category,
        subjectName,
      });

      res.status(201).json({
        success: true,
        statusCode: 201,
        message: 'Flashcard created successfully.',
        data: flashcard,
      });
    } catch (error) {
      next(error);
    }
  }

  async reviewFlashcard(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.id;
      const flashcardId = String(req.params.id);
      const rating = Number(req.body.rating);

      if (!rating || rating < 1 || rating > 4) {
        res.status(400).json({
          success: false,
          statusCode: 400,
          message: 'Review rating must be an integer between 1 (Again) and 4 (Easy).',
        });
        return;
      }

      const updatedCard = await workspaceService.reviewFlashcard(userId, flashcardId, rating);

      res.status(200).json({
        success: true,
        statusCode: 200,
        message: 'Flashcard review recorded via SM-2 algorithm.',
        data: updatedCard,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteFlashcard(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.id;
      const flashcardId = String(req.params.id);

      await workspaceService.deleteFlashcard(userId, flashcardId);

      res.status(200).json({
        success: true,
        statusCode: 200,
        message: 'Flashcard deleted.',
      });
    } catch (error) {
      next(error);
    }
  }

  async generateFlashcardsAi(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.id;
      const { topicTitle, subjectName, gradeLevel, count } = req.body;

      if (!topicTitle || !topicTitle.trim()) {
        res.status(400).json({
          success: false,
          statusCode: 400,
          message: 'Topic title is required for AI flashcard generation.',
        });
        return;
      }

      const cards = await workspaceService.generateFlashcardsFromAi(userId, {
        topicTitle,
        subjectName: subjectName || 'General Curriculum',
        gradeLevel: gradeLevel ? Number(gradeLevel) : 11,
        count: count ? Number(count) : 3,
      });

      res.status(201).json({
        success: true,
        statusCode: 201,
        message: `Generated ${cards.length} curriculum flashcards.`,
        data: cards,
      });
    } catch (error) {
      next(error);
    }
  }

  // ==========================================
  // 2. PERSONAL STUDY NOTES
  // ==========================================

  async getNotes(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.id;
      const subjectName = req.query.subjectName ? String(req.query.subjectName) : undefined;
      const search = req.query.search ? String(req.query.search) : undefined;

      const notes = await workspaceService.getNotes(userId, {
        subjectName,
        search,
      });

      res.status(200).json({
        success: true,
        statusCode: 200,
        data: notes,
      });
    } catch (error) {
      next(error);
    }
  }

  async createNote(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.id;
      const { title, content, subjectName, chapterTitle, lessonId, isAiGen } = req.body;

      if (!title || !title.trim()) {
        res.status(400).json({
          success: false,
          statusCode: 400,
          message: 'Note title is required.',
        });
        return;
      }

      if (!content || !content.trim()) {
        res.status(400).json({
          success: false,
          statusCode: 400,
          message: 'Note content is required.',
        });
        return;
      }

      const note = await workspaceService.createNote(userId, {
        title,
        content,
        subjectName,
        chapterTitle,
        lessonId,
        isAiGen,
      });

      res.status(201).json({
        success: true,
        statusCode: 201,
        message: 'Study note created.',
        data: note,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateNote(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.id;
      const noteId = String(req.params.id);
      const { title, content, subjectName, chapterTitle } = req.body;

      const updated = await workspaceService.updateNote(userId, noteId, {
        title,
        content,
        subjectName,
        chapterTitle,
      });

      res.status(200).json({
        success: true,
        statusCode: 200,
        message: 'Study note updated.',
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteNote(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.id;
      const noteId = String(req.params.id);

      await workspaceService.deleteNote(userId, noteId);

      res.status(200).json({
        success: true,
        statusCode: 200,
        message: 'Study note deleted.',
      });
    } catch (error) {
      next(error);
    }
  }

  // ==========================================
  // 3. DAILY STUDY PLANNER & GOALS
  // ==========================================

  async getStudyGoals(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.id;
      const date = req.query.date ? String(req.query.date) : undefined;

      const goals = await workspaceService.getStudyGoals(userId, date);

      res.status(200).json({
        success: true,
        statusCode: 200,
        data: goals,
      });
    } catch (error) {
      next(error);
    }
  }

  async createStudyGoal(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.id;
      const { title, targetMinutes, subjectName, date } = req.body;

      if (!title || !title.trim()) {
        res.status(400).json({
          success: false,
          statusCode: 400,
          message: 'Study goal title is required.',
        });
        return;
      }

      const goal = await workspaceService.createStudyGoal(userId, {
        title,
        targetMinutes: targetMinutes ? Number(targetMinutes) : 30,
        subjectName,
        date,
      });

      res.status(201).json({
        success: true,
        statusCode: 201,
        message: 'Study goal added to planner.',
        data: goal,
      });
    } catch (error) {
      next(error);
    }
  }

  async updateStudyGoal(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.id;
      const goalId = String(req.params.id);
      const { completedMinutes, isCompleted } = req.body;

      const updated = await workspaceService.updateStudyGoal(userId, goalId, {
        completedMinutes: completedMinutes !== undefined ? Number(completedMinutes) : undefined,
        isCompleted: isCompleted !== undefined ? Boolean(isCompleted) : undefined,
      });

      res.status(200).json({
        success: true,
        statusCode: 200,
        message: 'Study goal progress updated.',
        data: updated,
      });
    } catch (error) {
      next(error);
    }
  }

  async deleteStudyGoal(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.id;
      const goalId = String(req.params.id);

      await workspaceService.deleteStudyGoal(userId, goalId);

      res.status(200).json({
        success: true,
        statusCode: 200,
        message: 'Study goal deleted.',
      });
    } catch (error) {
      next(error);
    }
  }

  // ==========================================
  // 4. WORKSPACE DASHBOARD OVERVIEW & STATS
  // ==========================================

  async getWorkspaceStats(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = req.user!.id;
      const stats = await workspaceService.getWorkspaceStats(userId);

      res.status(200).json({
        success: true,
        statusCode: 200,
        data: stats,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const workspaceController = new WorkspaceController();
