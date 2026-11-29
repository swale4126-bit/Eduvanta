// Curriculum Routes — Endpoint declarations

import { Router } from 'express';
import { curriculumController } from './curriculum.controller.js';
import { authenticate } from '../../middleware/auth.middleware.js';

const router = Router();

// /api/v1/curriculum/grades
router.get('/grades', (req, res, next) => curriculumController.getGrades(req, res, next));

// /api/v1/curriculum/grades/:gradeLevel/subjects
router.get('/grades/:gradeLevel/subjects', (req, res, next) => curriculumController.getSubjects(req, res, next));

// /api/v1/curriculum/subjects (support ?gradeLevel=9)
router.get('/subjects', (req, res, next) => curriculumController.getSubjects(req, res, next));

// /api/v1/curriculum/subjects/:subjectId
router.get('/subjects/:subjectId', (req, res, next) => curriculumController.getSubjectDetails(req, res, next));

// /api/v1/curriculum/chapters/:chapterId
router.get('/chapters/:chapterId', (req, res, next) => curriculumController.getChapterDetails(req, res, next));

// /api/v1/curriculum/topics/:topicId/lessons
router.get('/topics/:topicId/lessons', (req, res, next) => curriculumController.getTopicLessons(req, res, next));

// /api/v1/curriculum/lessons/:lessonId
router.get('/lessons/:lessonId', (req, res, next) => curriculumController.getLesson(req, res, next));

// /api/v1/curriculum/labs
router.get('/labs', (req, res, next) => curriculumController.getVirtualLabs(req, res, next));

// /api/v1/curriculum/labs/:labId
router.get('/labs/:labId', (req, res, next) => curriculumController.getVirtualLab(req, res, next));

// /api/v1/curriculum/practical-activities
router.get('/practical-activities', (req, res, next) => curriculumController.getPracticalActivities(req, res, next));

// /api/v1/curriculum/practical-activities/:id
router.get('/practical-activities/:id', (req, res, next) => curriculumController.getPracticalActivity(req, res, next));

// Lab Experiment Reports & Student Workspace
router.post('/labs/:labId/reports', authenticate, (req, res, next) => curriculumController.saveLabReport(req, res, next));
router.get('/labs/:labId/reports', authenticate, (req, res, next) => curriculumController.getLabReports(req, res, next));
router.get('/reports/my-workspace', authenticate, (req, res, next) => curriculumController.getLabReports(req, res, next));
router.delete('/reports/:reportId', authenticate, (req, res, next) => curriculumController.deleteLabReport(req, res, next));

// ==========================================
// Grade 9-12 Concept Progression & Prerequisites
// ==========================================

// /api/v1/curriculum/progression/graph
router.get('/progression/graph', (req, res, next) => curriculumController.getProgressionGraph(req, res, next));

// /api/v1/curriculum/topics/:topicId/prerequisites
router.get('/topics/:topicId/prerequisites', (req, res, next) => curriculumController.getTopicPrerequisites(req, res, next));

// /api/v1/curriculum/questions/:questionId/prerequisites
router.get('/questions/:questionId/prerequisites', (req, res, next) => curriculumController.getQuestionPrerequisites(req, res, next));

// /api/v1/curriculum/check-readiness
router.post('/check-readiness', (req, res, next) => curriculumController.checkReadiness(req, res, next));

export const curriculumRoutes = router;
