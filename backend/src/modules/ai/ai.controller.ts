// AI Tutor Controller — Chat Request Handlers

import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { aiService } from './ai.service.js';

const chatRequestSchema = z.object({
  messages: z.array(
    z.object({
      role: z.enum(['user', 'assistant']),
      content: z.string().min(1, 'Message content cannot be empty'),
    })
  ).min(1, 'Conversation must contain at least one message'),
  context: z
    .object({
      grade: z.union([z.number(), z.string()]).optional(),
      stream: z.string().optional(),
      subject: z.string().optional(),
      chapterTitle: z.string().optional(),
      topicTitle: z.string().optional(),
      lessonTitle: z.string().optional(),
      sourceRef: z.string().optional(),
      questionPrompt: z.string().optional(),
      userAnswer: z.string().optional(),
      correctAnswer: z.string().optional(),
      explanation: z.string().optional(),
    })
    .optional(),
});

export class AiController {
  async chat(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const parsed = chatRequestSchema.parse(req.body);
      const result = await aiService.generateChatResponse(parsed.messages, parsed.context);

      res.status(200).json({
        success: true,
        message: 'Response generated successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const aiController = new AiController();
