// Practice Routes — Question Bank, Interactive Study, Timed CBT, Bookmarks & Offline Sync

import { Router } from 'express';
import { practiceController } from './practice.controller.js';
import { authenticate, optionalAuthenticate } from '../../middleware/auth.middleware.js';

const router = Router();

// ==========================================
// Question Bank & Topic Practice Mode
// ==========================================

// GET /api/v1/practice/questions
router.get('/questions', optionalAuthenticate, (req, res, next) =>
  practiceController.getQuestions(req, res, next)
);

// GET /api/v1/practice/filters
router.get('/filters', optionalAuthenticate, (req, res, next) =>
  practiceController.getFilterAvailability(req, res, next)
);

// GET /api/v1/practice/offline-pack
router.get('/offline-pack', optionalAuthenticate, (req, res, next) =>
  practiceController.getOfflinePracticePack(req, res, next)
);

// POST /api/v1/practice/evaluate
router.post('/evaluate', (req, res, next) => practiceController.evaluateQuestion(req, res, next));

// POST /api/v1/practice/submit
router.post('/submit', optionalAuthenticate, (req, res, next) =>
  practiceController.submitSession(req, res, next)
);

// GET /api/v1/practice/history
router.get('/history', authenticate, (req, res, next) =>
  practiceController.getUserHistory(req, res, next)
);

// Saved / Bookmarked Questions
router.get('/saved', optionalAuthenticate, (req, res, next) =>
  practiceController.getSavedQuestions(req, res, next)
);
router.post('/saved', optionalAuthenticate, (req, res, next) =>
  practiceController.saveQuestion(req, res, next)
);
router.delete('/saved/:questionId', optionalAuthenticate, (req, res, next) =>
  practiceController.unsaveQuestion(req, res, next)
);

// Batch Offline Sync
router.post('/sync', authenticate, (req, res, next) => practiceController.syncOffline(req, res, next));

// ==========================================
// National Entrance Exams: Study & Simulator
// ==========================================

// GET /api/v1/practice/exams
router.get('/exams', (req, res, next) => practiceController.getExams(req, res, next));

// GET /api/v1/practice/exams/user/history
router.get('/exams/user/history', authenticate, (req, res, next) =>
  practiceController.getUserExamHistory(req, res, next)
);

// GET /api/v1/practice/exams/attempts/:attemptId/review
router.get('/exams/attempts/:attemptId/review', optionalAuthenticate, (req, res, next) =>
  practiceController.getExamAttemptReview(req, res, next)
);

// GET /api/v1/practice/exams/:examId
router.get('/exams/:examId', (req, res, next) => practiceController.getExamDetails(req, res, next));

// GET /api/v1/practice/exams/:examId/study (Interactive Study Mode - Full Scrollable Paper)
router.get('/exams/:examId/study', optionalAuthenticate, (req, res, next) =>
  practiceController.getExamInteractiveStudy(req, res, next)
);

// POST /api/v1/practice/exams/:examId/study/check
router.post('/exams/:examId/study/check', optionalAuthenticate, (req, res, next) =>
  practiceController.checkStudyQuestion(req, res, next)
);

// PATCH /api/v1/practice/exams/:examId/study/progress
router.patch('/exams/:examId/study/progress', optionalAuthenticate, (req, res, next) =>
  practiceController.updateStudyProgress(req, res, next)
);

// GET /api/v1/practice/exams/:examId/download (Offline downloadable exam pack)
router.get('/exams/:examId/download', (req, res, next) =>
  practiceController.downloadExamPack(req, res, next)
);

// GET /api/v1/practice/exams/:examId/pdf (Optional original QP/AK PDF reference)
router.get('/exams/:examId/pdf', (req, res, next) => practiceController.streamExamPdf(req, res, next));

// POST /api/v1/practice/exams/:examId/start (Simulated Exam Mode - No answers revealed)
router.post('/exams/:examId/start', (req, res, next) => practiceController.startExam(req, res, next));

// POST /api/v1/practice/exams/:examId/submit
router.post('/exams/:examId/submit', optionalAuthenticate, (req, res, next) =>
  practiceController.submitExam(req, res, next)
);

export const practiceRoutes = router;
