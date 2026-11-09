// Practice Routes — Question Bank, Assessments & National Mock Exam Endpoints

import { Router } from 'express';
import { practiceController } from './practice.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';

const router = Router();

// ==========================================
// Question Bank & Practice Mode
// ==========================================

// GET /api/v1/practice/questions
router.get('/questions', (req, res, next) => practiceController.getQuestions(req, res, next));

// POST /api/v1/practice/evaluate
router.post('/evaluate', (req, res, next) => practiceController.evaluateQuestion(req, res, next));

// POST /api/v1/practice/submit
router.post('/submit', (req, res, next) => practiceController.submitSession(req, res, next));

// GET /api/v1/practice/history
router.get('/history', authenticate, (req, res, next) => practiceController.getUserHistory(req, res, next));

// ==========================================
// National Entrance Exams & Timed Mock Tests
// ==========================================

// GET /api/v1/practice/exams
router.get('/exams', (req, res, next) => practiceController.getExams(req, res, next));

// GET /api/v1/practice/exams/user/history
router.get('/exams/user/history', authenticate, (req, res, next) => practiceController.getUserExamHistory(req, res, next));

// GET /api/v1/practice/exams/:examId
router.get('/exams/:examId', (req, res, next) => practiceController.getExamDetails(req, res, next));

// GET /api/v1/practice/exams/:examId/pdf (Stream original exam paper or solution booklet)
router.get('/exams/:examId/pdf', (req, res, next) => practiceController.streamExamPdf(req, res, next));

// POST /api/v1/practice/exams/:examId/start
router.post('/exams/:examId/start', (req, res, next) => practiceController.startExam(req, res, next));

// POST /api/v1/practice/exams/:examId/submit
router.post('/exams/:examId/submit', (req, res, next) => practiceController.submitExam(req, res, next));

export const practiceRoutes = router;
