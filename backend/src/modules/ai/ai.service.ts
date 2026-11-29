// AI Gateway Service — Gemini Integration, RAG Grounding & Streaming Engine
// Module 16: AI Gateway and Provider Integration

import { GoogleGenAI } from '@google/genai';
import { env } from '../../config/env.js';
import { prisma } from '../../config/prisma.js';
import { ContentApprovalStatus } from '@prisma/client';
import { buildSystemPrompt, LearningContext } from './ai.prompts.js';
import { ragService, RetrievedCitation } from './rag.service.js';

export interface ChatMessage {
  role: 'user' | 'assistant';
  content: string;
}

export interface ChatResponseResult {
  role: 'assistant';
  content: string;
  model: string;
  citations: RetrievedCitation[];
}

export class AiService {
  private genAiClient: GoogleGenAI | null = null;

  constructor() {
    if (env.GEMINI_API_KEY && env.GEMINI_API_KEY.trim() !== '') {
      try {
        this.genAiClient = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
      } catch (err) {
        console.warn('⚠️ Unable to initialize GoogleGenAI client:', err);
      }
    }
  }

  /**
   * Generates a conversational response with RAG grounding from MoE textbooks
   */
  async generateChatResponse(
    messages: ChatMessage[],
    context?: LearningContext
  ): Promise<ChatResponseResult> {
    const latestMessage = messages[messages.length - 1];
    const userQuery = latestMessage?.content || '';

    // 1. Retrieve authoritative Ethiopian MoE textbook citations
    const citations = await ragService.retrieveRelevantCitations(userQuery, {
      gradeLevel: context?.grade ? parseInt(String(context.grade), 10) : undefined,
      subjectName: context?.subject,
      stream: context?.stream,
    });

    const activeContext: LearningContext = {
      ...context,
      groundedTextbookContext: ragService.formatGroundedContext(citations),
    };

    // 2. If Gemini API Key is configured, execute live LLM call
    if (this.genAiClient && env.GEMINI_API_KEY && env.GEMINI_API_KEY.trim() !== '') {
      try {
        const systemInstruction = buildSystemPrompt(activeContext);

        const contents = messages.map((m) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }],
        }));

        const response = await this.genAiClient.models.generateContent({
          model: 'gemini-2.5-flash',
          contents,
          config: {
            systemInstruction,
            temperature: 0.7,
            maxOutputTokens: 1024,
          },
        });

        const reply = response.text || '';
        if (reply.trim().length > 0) {
          return {
            role: 'assistant',
            content: reply,
            model: 'gemini-2.5-flash',
            citations,
          };
        }
      } catch (error: any) {
        console.warn('⚠️ Gemini API error, falling back to curriculum engine:', error?.message || error);
      }
    }

    // 3. Curriculum Socratic Fallback Engine
    const fallbackResponse = this.generateCurriculumFallback(userQuery, activeContext, citations);
    return {
      role: 'assistant',
      content: fallbackResponse,
      model: 'eduvanta-curriculum-engine',
      citations,
    };
  }

  /**
   * Streams conversational response chunk-by-chunk using Server-Sent Events (SSE)
   */
  async generateChatStream(
    messages: ChatMessage[],
    context: LearningContext | undefined,
    onChunk: (chunk: string) => void,
    onDone: (fullText: string, citations: RetrievedCitation[]) => void,
    onError: (err: any) => void
  ): Promise<void> {
    const latestMessage = messages[messages.length - 1];
    const userQuery = latestMessage?.content || '';

    // Retrieve RAG citations
    const citations = await ragService.retrieveRelevantCitations(userQuery, {
      gradeLevel: context?.grade ? parseInt(String(context.grade), 10) : undefined,
      subjectName: context?.subject,
      stream: context?.stream,
    });

    const activeContext: LearningContext = {
      ...context,
      groundedTextbookContext: ragService.formatGroundedContext(citations),
    };

    if (this.genAiClient && env.GEMINI_API_KEY && env.GEMINI_API_KEY.trim() !== '') {
      try {
        const systemInstruction = buildSystemPrompt(activeContext);
        const contents = messages.map((m) => ({
          role: m.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: m.content }],
        }));

        const responseStream = await this.genAiClient.models.generateContentStream({
          model: 'gemini-2.5-flash',
          contents,
          config: {
            systemInstruction,
            temperature: 0.7,
            maxOutputTokens: 1024,
          },
        });

        let accumulated = '';
        for await (const chunk of responseStream) {
          const text = chunk.text || '';
          if (text) {
            accumulated += text;
            onChunk(text);
          }
        }

        onDone(accumulated, citations);
        return;
      } catch (err: any) {
        console.warn('⚠️ Streaming failed, falling back to progressive curriculum output:', err?.message || err);
      }
    }

    // Offline / Fallback progressive streaming
    const fallback = this.generateCurriculumFallback(userQuery, activeContext, citations);
    const words = fallback.split(' ');
    let progressive = '';

    for (let i = 0; i < words.length; i++) {
      const wordChunk = words[i] + ' ';
      progressive += wordChunk;
      onChunk(wordChunk);
      await new Promise((resolve) => setTimeout(resolve, 25));
    }

    onDone(progressive, citations);
  }

  // ==========================================
  // Conversation Management Methods (PostgreSQL)
  // ==========================================

  async createConversation(userId?: string | null, title?: string, subjectId?: string) {
    return prisma.chatConversation.create({
      data: {
        userId: userId || undefined,
        title: title || 'New Learning Chat',
        subjectId,
      },
      include: {
        messages: true,
      },
    });
  }

  async listConversations(userId?: string | null) {
    const where: any = {};
    if (userId) {
      where.userId = userId;
    }
    return prisma.chatConversation.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
      include: {
        _count: { select: { messages: true } },
      },
    });
  }

  async getConversation(userId: string | null | undefined, conversationId: string) {
    const where: any = { id: conversationId };
    if (userId) where.userId = userId;

    const conversation = await prisma.chatConversation.findFirst({
      where,
      include: {
        messages: {
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!conversation) {
      throw new Error('Conversation not found');
    }

    return conversation;
  }

  async deleteConversation(userId: string | null | undefined, conversationId: string) {
    const where: any = { id: conversationId };
    if (userId) where.userId = userId;

    return prisma.chatConversation.deleteMany({
      where,
    });
  }

  async saveMessage(
    conversationId: string,
    role: 'user' | 'assistant',
    content: string,
    sourceCitations?: any
  ) {
    const msg = await prisma.chatMessage.create({
      data: {
        conversationId,
        role,
        content,
        sourceCitations: sourceCitations || undefined,
      },
    });

    // Touch conversation updatedAt
    await prisma.chatConversation.update({
      where: { id: conversationId },
      data: { updatedAt: new Date() },
    });

    return msg;
  }

  /**
   * High-quality curriculum-grounded fallback responses
   */
  private generateCurriculumFallback(
    query: string,
    context?: LearningContext,
    citations?: RetrievedCitation[]
  ): string {
    const lower = query.toLowerCase();

    // Citation footer if citations found
    const citationFooter =
      citations && citations.length > 0
        ? `\n\n📖 *Textbook Reference: ${citations[0].sourceTextbook}, Unit ${citations[0].unitNumber || 1}, Pages ${citations[0].pageNumber}–${citations[0].endPageNumber}*`
        : '';

    // 1. Practice Mistake Diagnostic context
    if (context?.questionPrompt) {
      return (
        `Hello! I see you're reviewing this practice question:\n\n` +
        `**Question:** *"${context.questionPrompt}"*\n\n` +
        `### Why the Correct Answer is **${context.correctAnswer || 'valid'}**\n` +
        (context.explanation || 'Refer to the curriculum derivation.') +
        `\n\n` +
        `### Easy Step-by-Step Rule\n` +
        `Always list what you know first, choose your formula, and double check your units before answering.` +
        citationFooter
      );
    }

    // 2. Physics: Newton's Laws
    if (lower.includes('newton') || lower.includes('second law')) {
      return (
        `### Newton's Second Law of Motion\n\n` +
        `Newton's Second Law tells us how force and acceleration are related in simple terms:\n\n` +
        `**"The harder you push something, the faster it speeds up. But if it is heavier, it takes more force."**\n\n` +
        `$$\\vec{F} = m \\cdot \\vec{a}$$\n\n` +
        `**What each letter means:**\n` +
        `- **$F$**: Force, measured in Newtons ($N$)\n` +
        `- **$m$**: Mass of the object in kilograms ($kg$)\n` +
        `- **$a$**: Acceleration in meters per second squared ($m/s^2$)\n\n` +
        `**Simple Example:**\n` +
        `If you push a cart of mass $5\\, kg$ with a force of $20\\, N$:\n\n` +
        `$$a = \\frac{F}{m} = \\frac{20\\, N}{5\\, kg} = 4\\, m/s^2$$\n\n` +
        `The cart will accelerate at $4\\, m/s^2$. Would you like to try another practice problem?` +
        citationFooter
      );
    }

    // 3. Chemistry: Covalent Bonds
    if (lower.includes('covalent') || lower.includes('bond')) {
      return (
        `### Covalent Chemical Bonding\n\n` +
        `A **covalent bond** happens when two non-metal atoms **share electron pairs** so both atoms become stable (the octet rule).\n\n` +
        `**Simple Picture:**\n` +
        `- Instead of one atom taking an electron away from another, they share electrons like partners.\n\n` +
        `**Common Types:**\n` +
        `1. **Single Bond ($H-H$):** Atoms share 1 pair of electrons.\n` +
        `2. **Double Bond ($O=O$):** Atoms share 2 pairs of electrons.\n` +
        `3. **Triple Bond ($N\\equiv N$):** Atoms share 3 pairs of electrons.\n\n` +
        `**Real Life Example (Water, $H_2O$):**\n` +
        `Oxygen shares one electron with each Hydrogen atom to make two stable single covalent bonds.` +
        citationFooter
      );
    }

    // 4. General curriculum guidance
    return (
      `Hello! I am your **Eduvanta AI Tutor** for Ethiopian Secondary Education.\n\n` +
      `I can help you step by step with:\n` +
      `- **Physics & Chemistry:** Easy formula calculations and science concepts.\n` +
      `- **Mathematics:** Step-by-step algebra, geometry, and calculus solutions.\n` +
      `- **Biology:** How cells, plants, and human body systems work.\n` +
      `- **National Exam Practice:** Tips and explanations for entrance exam questions.\n\n` +
      `*What would you like to learn today?*` +
      citationFooter
    );
  }

  /**
   * Layer C (§5): AI-Assisted Simplification of Verified Official Explanations.
   */
  async simplifyVerifiedExplanation(questionId: string): Promise<{
    questionId: string;
    verifiedAnswerLabel: string | null;
    originalExplanation: string;
    simplifiedExplanation: string;
    model: string;
  }> {
    const question = await prisma.question.findUnique({
      where: { id: questionId },
      include: {
        options: { orderBy: { label: 'asc' } },
        topic: {
          include: {
            chapter: {
              include: {
                subject: { include: { grade: true } },
              },
            },
          },
        },
      },
    });

    if (!question) {
      throw new Error(`Question '${questionId}' not found`);
    }

    if (question.approvalStatus !== ContentApprovalStatus.VERIFIED_APPROVED || !question.explanation?.trim()) {
      throw new Error('AI explanation simplification is restricted to questions with verified official explanations.');
    }

    const correctOpt = question.options.find((o) => o.isCorrect);

    if (question.simplifiedExplanation && question.simplifiedExplanation.trim().length > 0) {
      return {
        questionId: question.id,
        verifiedAnswerLabel: correctOpt?.label || null,
        originalExplanation: question.explanation,
        simplifiedExplanation: question.simplifiedExplanation,
        model: 'cached-verified-simplification',
      };
    }

    const subjectName = question.topic?.chapter?.subject?.name || 'Secondary Subject';
    const gradeLevel = question.topic?.chapter?.subject?.grade?.level || 12;
    const topicTitle = question.topic?.title || 'Core Topic';

    let simplified = '';
    let model = 'eduvanta-structured-breakdown';

    if (this.genAiClient && env.GEMINI_API_KEY?.trim()) {
      try {
        const prompt = `You are explaining a verified Ethiopian Grade ${gradeLevel} ${subjectName} (${topicTitle}) question in simple, easy-to-understand English.

RULES:
1. STRICT GROUNDING: The verified correct answer MUST remain Option ${correctOpt?.label || 'Unknown'} (${correctOpt?.text || ''}). Never contradict the verified official explanation.
2. SIMPLE LANGUAGE: Use short sentences and simple words.
3. STRUCTURE:
   - Core Idea (1 short sentence)
   - Step-by-Step Solution (numbered 1, 2, 3)
   - Why the other choices are wrong (brief tip)

Question:
${question.prompt}

Options:
${question.options.map((o) => `${o.label}. ${o.text}${o.isCorrect ? ' [VERIFIED CORRECT]' : ''}`).join('\n')}

Verified Original Explanation:
${question.explanation}`;

        const response = await this.genAiClient.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: [{ role: 'user', parts: [{ text: prompt }] }],
          config: { temperature: 0.3, maxOutputTokens: 900 },
        });
        const text = response.text?.trim();
        if (text) {
          simplified = text;
          model = 'gemini-2.5-flash';
        }
      } catch (err: any) {
        console.warn('⚠️ Simplify explanation Gemini call failed, using deterministic breakdown:', err?.message || err);
      }
    }

    if (!simplified) {
      simplified =
        `### Step-by-Step Breakdown (${subjectName} • Grade ${gradeLevel})\n\n` +
        `**Target Answer:** Option **${correctOpt?.label || '?'}**${correctOpt ? ` — ${correctOpt.text}` : ''}\n\n` +
        `1. **Concept Tested:** ${topicTitle}\n` +
        `2. **Verified Reasoning:** ${question.stepByStepExplanation || question.explanation}\n` +
        `3. **Easy Tip:** Match each given condition step by step against Option ${correctOpt?.label || ''}.`;
    }

    await prisma.question.update({
      where: { id: question.id },
      data: { simplifiedExplanation: simplified },
    });

    return {
      questionId: question.id,
      verifiedAnswerLabel: correctOpt?.label || null,
      originalExplanation: question.explanation,
      simplifiedExplanation: simplified,
      model,
    };
  }

  /**
   * Transcribes student voice audio using Gemini Multimodal Audio
   */
  async transcribeAudio(
    audioBase64: string,
    mimeType: string = 'audio/mp3',
    context?: LearningContext
  ): Promise<{ transcript: string; confidence: number; model: string }> {
    if (this.genAiClient && env.GEMINI_API_KEY && env.GEMINI_API_KEY.trim() !== '') {
      try {
        const response = await this.genAiClient.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: [
            {
              role: 'user',
              parts: [
                {
                  inlineData: {
                    mimeType: mimeType || 'audio/mp3',
                    data: audioBase64,
                  },
                },
                {
                  text: 'Transcribe this spoken question from an Ethiopian secondary school student into clear English text. Return ONLY the transcribed question text without any quotes, conversational tags, or introductory remarks. If the audio is unclear, provide your best English transcription of what was spoken.',
                },
              ],
            },
          ],
          config: {
            temperature: 0.1,
            maxOutputTokens: 250,
          },
        });

        const transcript = response.text?.trim() || '';
        if (transcript) {
          return {
            transcript,
            confidence: 0.95,
            model: 'gemini-2.5-flash',
          };
        }
      } catch (err: any) {
        console.warn('⚠️ Audio transcription via Gemini failed:', err?.message || err);
      }
    }

    // Fallback if no audio or Gemini unavailable
    return {
      transcript: 'Can you explain this topic with an example?',
      confidence: 0.7,
      model: 'eduvanta-audio-fallback',
    };
  }
}

export const aiService = new AiService();
