// AI Tutor Controller — Chat Request Handlers, SSE Streaming & Conversations
// Module 16: AI Gateway and Provider Integration

import { Request, Response, NextFunction } from 'express';
import { z } from 'zod';
import { aiService } from './ai.service.js';

const chatRequestSchema = z.object({
  conversationId: z.string().uuid().optional(),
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

const simplifySchema = z.object({
  questionId: z.string().uuid(),
});

const createConversationSchema = z.object({
  title: z.string().min(1).max(120).optional(),
  subjectId: z.string().uuid().optional(),
});

const saveMessageSchema = z.object({
  role: z.enum(['user', 'assistant']),
  content: z.string().min(1),
  sourceCitations: z.any().optional(),
});

const transcribeSchema = z.object({
  audioBase64: z.string().min(1, 'Audio data cannot be empty'),
  mimeType: z.string().optional().default('audio/m4a'),
  context: z
    .object({
      grade: z.union([z.number(), z.string()]).optional(),
      subject: z.string().optional(),
    })
    .optional(),
});

export class AiController {
  /**
   * Standard batch chat response (with MoE RAG citations)
   */
  async chat(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const parsed = chatRequestSchema.parse(req.body);
      const result = await aiService.generateChatResponse(parsed.messages, parsed.context);

      // If conversationId is provided, save messages to database
      if (parsed.conversationId) {
        const lastUser = parsed.messages[parsed.messages.length - 1];
        if (lastUser && lastUser.role === 'user') {
          await aiService.saveMessage(parsed.conversationId, 'user', lastUser.content);
        }
        await aiService.saveMessage(parsed.conversationId, 'assistant', result.content, result.citations);
      }

      res.status(200).json({
        success: true,
        message: 'Response generated successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Real-time Server-Sent Events (SSE) streaming chat endpoint
   */
  async streamChat(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const parsed = chatRequestSchema.parse(req.body);

      // Set headers for SSE streaming
      res.setHeader('Content-Type', 'text/event-stream');
      res.setHeader('Cache-Control', 'no-cache');
      res.setHeader('Connection', 'keep-alive');
      res.flushHeaders?.();

      let clientDisconnected = false;
      req.on('close', () => {
        clientDisconnected = true;
      });

      await aiService.generateChatStream(
        parsed.messages,
        parsed.context,
        (chunk) => {
          if (!clientDisconnected) {
            res.write(`data: ${JSON.stringify({ type: 'chunk', text: chunk })}\n\n`);
          }
        },
        async (fullText, citations) => {
          if (!clientDisconnected) {
            res.write(`data: ${JSON.stringify({ type: 'done', fullText, citations })}\n\n`);
            res.end();
          }

          // Persist messages if conversationId is passed
          if (parsed.conversationId) {
            try {
              const lastUser = parsed.messages[parsed.messages.length - 1];
              if (lastUser && lastUser.role === 'user') {
                await aiService.saveMessage(parsed.conversationId, 'user', lastUser.content);
              }
              await aiService.saveMessage(parsed.conversationId, 'assistant', fullText, citations);
            } catch (saveErr) {
              console.warn('⚠️ Failed to persist streamed chat message:', saveErr);
            }
          }
        },
        (err) => {
          if (!clientDisconnected) {
            res.write(`data: ${JSON.stringify({ type: 'error', message: err?.message || 'Streaming failed' })}\n\n`);
            res.end();
          }
        }
      );
    } catch (error) {
      next(error);
    }
  }

  /**
   * Conversation CRUD Endpoints
   */
  async listConversations(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = (req as any).user?.id || null;
      const list = await aiService.listConversations(userId);
      res.status(200).json({ success: true, data: list });
    } catch (error) {
      next(error);
    }
  }

  async createConversation(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = (req as any).user?.id || null;
      const parsed = createConversationSchema.parse(req.body);
      const conversation = await aiService.createConversation(userId, parsed.title, parsed.subjectId);
      res.status(201).json({ success: true, data: conversation });
    } catch (error) {
      next(error);
    }
  }

  async getConversation(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = (req as any).user?.id || null;
      const conversationId = String(req.params.id);
      const conversation = await aiService.getConversation(userId, conversationId);
      res.status(200).json({ success: true, data: conversation });
    } catch (error) {
      next(error);
    }
  }

  async deleteConversation(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const userId = (req as any).user?.id || null;
      const conversationId = String(req.params.id);
      await aiService.deleteConversation(userId, conversationId);
      res.status(200).json({ success: true, message: 'Conversation deleted successfully' });
    } catch (error) {
      next(error);
    }
  }

  async saveMessage(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const conversationId = String(req.params.id);
      const parsed = saveMessageSchema.parse(req.body);
      const saved = await aiService.saveMessage(conversationId, parsed.role, parsed.content, parsed.sourceCitations);
      res.status(201).json({ success: true, data: saved });
    } catch (error) {
      next(error);
    }
  }

  async simplifyExplanation(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const parsed = simplifySchema.parse(req.body);
      const result = await aiService.simplifyVerifiedExplanation(parsed.questionId);

      res.status(200).json({
        success: true,
        message: 'Simplified explanation generated successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }

  /**
   * Transcribe voice audio from student
   */
  async transcribe(req: Request, res: Response, next: NextFunction): Promise<void> {
    try {
      const parsed = transcribeSchema.parse(req.body);
      const result = await aiService.transcribeAudio(parsed.audioBase64, parsed.mimeType, parsed.context);
      res.status(200).json({
        success: true,
        message: 'Audio transcribed successfully',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  }
}

export const aiController = new AiController();
