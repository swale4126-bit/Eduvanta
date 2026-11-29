// Admin Content Management Routes — Owner Verification & Ingestion Endpoints

import { Router } from 'express';
import { adminController } from './admin.controller.js';

const router = Router();

// GET /api/v1/admin/stats — Overall content provenance & approval status dashboard
router.get('/stats', (req, res, next) => adminController.getStats(req, res, next));

// GET /api/v1/admin/scan — Scan raw PDF question papers & answer key pairs in content_sources
router.get('/scan', (req, res, next) => adminController.scanExamFiles(req, res, next));

// GET /api/v1/admin/questions/pending — Retrieve questions pending verification
router.get('/questions/pending', (req, res, next) => adminController.getPendingQuestions(req, res, next));

// PATCH /api/v1/admin/questions/:questionId/review — Manual review, approval, or rejection
router.patch('/questions/:questionId/review', (req, res, next) => adminController.reviewQuestion(req, res, next));

// POST /api/v1/admin/questions/:questionId/match-explanation — Match question with worked-out solutions
router.post('/questions/:questionId/match-explanation', (req, res, next) => adminController.matchExplanation(req, res, next));

// POST /api/v1/admin/generate-questions — AI-powered question generator grounded in textbooks & past exams
router.post('/generate-questions', (req, res, next) => adminController.generateAiQuestions(req, res, next));

// POST /api/v1/admin/questions/batch-approve — Batch approve verified AI-generated questions into student bank
router.post('/questions/batch-approve', (req, res, next) => adminController.batchApproveQuestions(req, res, next));

// POST /api/v1/admin/questions/batch-reject — Batch reject substandard AI-generated questions
router.post('/questions/batch-reject', (req, res, next) => adminController.batchRejectQuestions(req, res, next));

// GET /api/v1/admin/exams/status — Extraction & verification ledger for all Past National Exams
router.get('/exams/status', (req, res, next) => adminController.getExamExtractionStatus(req, res, next));

// POST /api/v1/admin/exams/:examId/extract — Run hybrid QP + Answer Key extraction on an exam
router.post('/exams/:examId/extract', (req, res, next) => adminController.extractExam(req, res, next));

export const adminRoutes = router;
