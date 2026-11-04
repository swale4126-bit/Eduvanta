// AI Gateway Routes — Endpoint declarations

import { Router } from 'express';
import { aiController } from './ai.controller.js';

const router = Router();

// POST /api/v1/ai/chat
router.post('/chat', (req, res, next) => aiController.chat(req, res, next));

export const aiRoutes = router;
