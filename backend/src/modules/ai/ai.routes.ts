// AI Gateway Routes — Endpoint declarations
// Module 16: AI Gateway and Provider Integration

import { Router } from 'express';
import { aiController } from './ai.controller.js';
import { optionalAuthenticate } from '../../middleware/auth.middleware.js';

const router = Router();

// POST /api/v1/ai/chat (Standard Batch Response)
router.post('/chat', optionalAuthenticate, (req, res, next) => aiController.chat(req, res, next));

// POST /api/v1/ai/chat/stream (Server-Sent Events Streaming)
router.post('/chat/stream', optionalAuthenticate, (req, res, next) => aiController.streamChat(req, res, next));

// Conversations Management
router.get('/conversations', optionalAuthenticate, (req, res, next) => aiController.listConversations(req, res, next));
router.post('/conversations', optionalAuthenticate, (req, res, next) => aiController.createConversation(req, res, next));
router.get('/conversations/:id', optionalAuthenticate, (req, res, next) => aiController.getConversation(req, res, next));
router.delete('/conversations/:id', optionalAuthenticate, (req, res, next) => aiController.deleteConversation(req, res, next));
router.post('/conversations/:id/messages', optionalAuthenticate, (req, res, next) => aiController.saveMessage(req, res, next));

// POST /api/v1/ai/simplify-explanation — Simplify verified explanation without altering historical answer
router.post('/simplify-explanation', (req, res, next) => aiController.simplifyExplanation(req, res, next));

// POST /api/v1/ai/transcribe — Transcribe student voice question
router.post('/transcribe', optionalAuthenticate, (req, res, next) => aiController.transcribe(req, res, next));

export const aiRoutes = router;
