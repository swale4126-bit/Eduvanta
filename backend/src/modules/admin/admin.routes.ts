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

export const adminRoutes = router;
