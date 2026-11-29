// Workspace Routes — Flashcards (SM-2), Notes & Study Planner
// Module: Step 8 Student Learning Workspace

import { Router } from 'express';
import { workspaceController } from './workspace.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';

const router = Router();

// 1. Flashcards (SM-2)
router.get('/flashcards', authenticate, (req, res, next) =>
  workspaceController.getFlashcards(req, res, next)
);
router.post('/flashcards', authenticate, (req, res, next) =>
  workspaceController.createFlashcard(req, res, next)
);
router.post('/flashcards/:id/review', authenticate, (req, res, next) =>
  workspaceController.reviewFlashcard(req, res, next)
);
router.delete('/flashcards/:id', authenticate, (req, res, next) =>
  workspaceController.deleteFlashcard(req, res, next)
);
router.post('/flashcards/generate-ai', authenticate, (req, res, next) =>
  workspaceController.generateFlashcardsAi(req, res, next)
);

// 2. Personal Notes
router.get('/notes', authenticate, (req, res, next) =>
  workspaceController.getNotes(req, res, next)
);
router.post('/notes', authenticate, (req, res, next) =>
  workspaceController.createNote(req, res, next)
);
router.put('/notes/:id', authenticate, (req, res, next) =>
  workspaceController.updateNote(req, res, next)
);
router.delete('/notes/:id', authenticate, (req, res, next) =>
  workspaceController.deleteNote(req, res, next)
);

// 3. Daily Study Planner & Goals
router.get('/study-goals', authenticate, (req, res, next) =>
  workspaceController.getStudyGoals(req, res, next)
);
router.post('/study-goals', authenticate, (req, res, next) =>
  workspaceController.createStudyGoal(req, res, next)
);
router.patch('/study-goals/:id', authenticate, (req, res, next) =>
  workspaceController.updateStudyGoal(req, res, next)
);
router.delete('/study-goals/:id', authenticate, (req, res, next) =>
  workspaceController.deleteStudyGoal(req, res, next)
);

// 4. Workspace Statistics & Exam Countdown
router.get('/stats', authenticate, (req, res, next) =>
  workspaceController.getWorkspaceStats(req, res, next)
);

export const workspaceRoutes = router;
