// Curriculum Routes — Endpoint declarations

import { Router } from 'express';
import { curriculumController } from './curriculum.controller.js';

const router = Router();

// /api/v1/curriculum/grades
router.get('/grades', (req, res, next) => curriculumController.getGrades(req, res, next));

// /api/v1/curriculum/grades/:gradeLevel/subjects
router.get('/grades/:gradeLevel/subjects', (req, res, next) => curriculumController.getSubjects(req, res, next));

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

export const curriculumRoutes = router;
