// Practice Routes — Question Bank & Practice Session Endpoints

import { Router } from 'express';
import { practiceController } from './practice.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';

const router = Router();

// /api/v1/practice/questions
router.get('/questions', (req, res, next) => practiceController.getQuestions(req, res, next));

// /api/v1/practice/evaluate
router.post('/evaluate', (req, res, next) => practiceController.evaluateQuestion(req, res, next));

// /api/v1/practice/submit
router.post('/submit', (req, res, next) => practiceController.submitSession(req, res, next));

// /api/v1/practice/history
router.get('/history', authenticate, (req, res, next) => practiceController.getUserHistory(req, res, next));

export const practiceRoutes = router;
