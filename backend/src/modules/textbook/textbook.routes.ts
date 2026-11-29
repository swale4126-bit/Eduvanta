import { Router } from 'express';
import { textbookController } from './textbook.controller.js';
import { authenticate, optionalAuthenticate } from '../../middleware/auth.middleware.js';

const router = Router();

// List textbooks (filter by gradeLevel, stream)
router.get('/', (req, res, next) => textbookController.listTextbooks(req, res, next));

// Get textbook by Subject ID
router.get('/subject/:subjectId', optionalAuthenticate, (req, res, next) => textbookController.getTextbookBySubject(req, res, next));

// Get textbook by Textbook ID
router.get('/:textbookId', optionalAuthenticate, (req, res, next) => textbookController.getTextbookById(req, res, next));

// Embedded In-App PDF Viewer HTML endpoint
router.get('/:id/viewer', (req, res, next) => textbookController.renderViewer(req, res, next));

// Stream PDF with HTTP Range support
router.get('/:id/pdf', (req, res, next) => textbookController.streamPdf(req, res, next));
router.get('/:id/pdf/:filename', (req, res, next) => textbookController.streamPdf(req, res, next));
router.get('/:id/file.pdf', (req, res, next) => textbookController.streamPdf(req, res, next));

// Save reading progress
router.post('/:textbookId/progress', authenticate, (req, res, next) => textbookController.saveProgress(req, res, next));

// Bookmarks
router.get('/:textbookId/bookmarks', authenticate, (req, res, next) => textbookController.getBookmarks(req, res, next));
router.post('/:textbookId/bookmarks', authenticate, (req, res, next) => textbookController.addBookmark(req, res, next));
router.delete('/:textbookId/bookmarks/:bookmarkId', authenticate, (req, res, next) => textbookController.deleteBookmark(req, res, next));

// Highlights
router.get('/:textbookId/highlights', authenticate, (req, res, next) => textbookController.getHighlights(req, res, next));
router.post('/:textbookId/highlights', authenticate, (req, res, next) => textbookController.addHighlight(req, res, next));
router.delete('/:textbookId/highlights/:highlightId', authenticate, (req, res, next) => textbookController.deleteHighlight(req, res, next));

export const textbookRoutes = router;
