// Workspace Service — Flashcards (SM-2 Spaced Repetition), Notes & Daily Study Goals
// Module: Step 8 Student Learning Workspace

import { prisma } from '../../config/prisma.js';
import { env } from '../../config/env.js';
import { GoogleGenAI } from '@google/genai';
import { calculateSm2 } from './sm2.js';

export interface CreateFlashcardDto {
  frontText: string;
  backText: string;
  category?: string;
  subjectName?: string;
}

export interface CreateNoteDto {
  title: string;
  content: string;
  subjectName?: string;
  chapterTitle?: string;
  lessonId?: string;
  isAiGen?: boolean;
}

export interface CreateStudyGoalDto {
  title: string;
  targetMinutes?: number;
  subjectName?: string;
  date?: string;
}

export class WorkspaceService {
  private genAiClient: GoogleGenAI | null = null;

  constructor() {
    if (env.GEMINI_API_KEY && env.GEMINI_API_KEY.trim() !== '') {
      try {
        this.genAiClient = new GoogleGenAI({ apiKey: env.GEMINI_API_KEY });
      } catch (err) {
        console.warn('⚠️ Unable to initialize GoogleGenAI for Workspace:', err);
      }
    }
  }

  // ==========================================
  // 1. FLASHCARDS (SM-2 SPACED REPETITION)
  // ==========================================

  async getFlashcards(
    userId: string,
    options?: { subjectName?: string; dueOnly?: boolean }
  ) {
    const where: any = { userId };

    if (options?.subjectName && options.subjectName !== 'ALL') {
      where.subjectName = options.subjectName;
    }

    if (options?.dueOnly) {
      where.nextReviewAt = { lte: new Date() };
    }

    return prisma.flashcard.findMany({
      where,
      orderBy: [{ nextReviewAt: 'asc' }, { createdAt: 'desc' }],
    });
  }

  async getFlashcardById(userId: string, flashcardId: string) {
    return prisma.flashcard.findFirst({
      where: { id: flashcardId, userId },
    });
  }

  async createFlashcard(userId: string, data: CreateFlashcardDto) {
    return prisma.flashcard.create({
      data: {
        userId,
        frontText: data.frontText.trim(),
        backText: data.backText.trim(),
        category: data.category?.trim() || null,
        subjectName: data.subjectName?.trim() || null,
        easeFactor: 2.5,
        interval: 0,
        repetition: 0,
        nextReviewAt: new Date(), // Due immediately for initial learning
      },
    });
  }

  async reviewFlashcard(userId: string, flashcardId: string, rating: number) {
    const card = await prisma.flashcard.findFirst({
      where: { id: flashcardId, userId },
    });

    if (!card) {
      throw { statusCode: 404, message: 'Flashcard not found or access denied.' };
    }

    const sm2Result = calculateSm2(
      {
        repetition: card.repetition,
        interval: card.interval,
        easeFactor: card.easeFactor,
      },
      rating
    );

    return prisma.flashcard.update({
      where: { id: card.id },
      data: {
        repetition: sm2Result.repetition,
        interval: sm2Result.interval,
        easeFactor: sm2Result.easeFactor,
        nextReviewAt: sm2Result.nextReviewAt,
      },
    });
  }

  async deleteFlashcard(userId: string, flashcardId: string) {
    const card = await prisma.flashcard.findFirst({
      where: { id: flashcardId, userId },
    });

    if (!card) {
      throw { statusCode: 404, message: 'Flashcard not found or access denied.' };
    }

    return prisma.flashcard.delete({
      where: { id: flashcardId },
    });
  }

  /**
   * Generates curriculum-aligned flashcards from topic concepts using Gemini AI or textbook knowledge chunks
   */
  async generateFlashcardsFromAi(
    userId: string,
    params: {
      topicTitle: string;
      subjectName: string;
      gradeLevel?: number;
      count?: number;
    }
  ) {
    const count = Math.min(6, Math.max(2, params.count || 3));
    let cardsData: Array<{ frontText: string; backText: string }> = [];

    if (this.genAiClient && env.GEMINI_API_KEY) {
      try {
        const prompt = `You are an expert Ethiopian secondary curriculum tutor.
Create exactly ${count} concise, high-yield flashcards for secondary school Grade ${params.gradeLevel || 11} ${params.subjectName} on the topic "${params.topicTitle}".
Each flashcard must focus on a core curriculum concept, formula, or definition.
Return ONLY a valid JSON array of objects with keys "frontText" (the question, term, or prompt) and "backText" (the concise answer, explanation, or formula). No markdown fences, no commentary.`;

        const response = await this.genAiClient.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
        });

        const rawText = response.text || '';
        const cleaned = rawText.replace(/```json/gi, '').replace(/```/g, '').trim();
        cardsData = JSON.parse(cleaned);
      } catch (err) {
        console.warn('AI Flashcard generation error, falling back to curated template:', err);
      }
    }

    // Curated educational fallback if AI unavailable
    if (!cardsData || cardsData.length === 0) {
      cardsData = [
        {
          frontText: `What is the core definition of ${params.topicTitle}?`,
          backText: `${params.topicTitle} is a fundamental concept in ${params.subjectName} covered in the Ethiopian national curriculum syllabus.`,
        },
        {
          frontText: `Key formula or law governing ${params.topicTitle}:`,
          backText: `Review your Grade ${params.gradeLevel || 11} ${params.subjectName} textbook for standard derivations and solved practice problems.`,
        },
        {
          frontText: `Why is understanding ${params.topicTitle} critical for the National Entrance Exam (EUEE)?`,
          backText: `Questions on ${params.topicTitle} frequently test conceptual distinction and quantitative problem solving in national university entrance exams.`,
        },
      ];
    }

    const createdCards = [];
    for (const c of cardsData.slice(0, count)) {
      const card = await prisma.flashcard.create({
        data: {
          userId,
          frontText: c.frontText,
          backText: c.backText,
          category: params.topicTitle,
          subjectName: params.subjectName,
          easeFactor: 2.5,
          interval: 0,
          repetition: 0,
          nextReviewAt: new Date(),
        },
      });
      createdCards.push(card);
    }

    return createdCards;
  }

  // ==========================================
  // 2. PERSONAL STUDY NOTES
  // ==========================================

  async getNotes(
    userId: string,
    options?: { subjectName?: string; search?: string }
  ) {
    const where: any = { userId };

    if (options?.subjectName && options.subjectName !== 'ALL') {
      where.subjectName = options.subjectName;
    }

    if (options?.search && options.search.trim() !== '') {
      const term = options.search.trim();
      where.OR = [
        { title: { contains: term, mode: 'insensitive' } },
        { content: { contains: term, mode: 'insensitive' } },
      ];
    }

    return prisma.userNote.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
    });
  }

  async getNoteById(userId: string, noteId: string) {
    return prisma.userNote.findFirst({
      where: { id: noteId, userId },
    });
  }

  async createNote(userId: string, data: CreateNoteDto) {
    return prisma.userNote.create({
      data: {
        userId,
        title: data.title.trim(),
        content: data.content.trim(),
        subjectName: data.subjectName?.trim() || null,
        chapterTitle: data.chapterTitle?.trim() || null,
        lessonId: data.lessonId || null,
        isAiGen: Boolean(data.isAiGen),
      },
    });
  }

  async updateNote(
    userId: string,
    noteId: string,
    data: {
      title?: string;
      content?: string;
      subjectName?: string;
      chapterTitle?: string;
    }
  ) {
    const existing = await prisma.userNote.findFirst({
      where: { id: noteId, userId },
    });

    if (!existing) {
      throw { statusCode: 404, message: 'Note not found or access denied.' };
    }

    return prisma.userNote.update({
      where: { id: noteId },
      data: {
        ...(data.title ? { title: data.title.trim() } : {}),
        ...(data.content ? { content: data.content.trim() } : {}),
        ...(data.subjectName !== undefined ? { subjectName: data.subjectName } : {}),
        ...(data.chapterTitle !== undefined ? { chapterTitle: data.chapterTitle } : {}),
      },
    });
  }

  async deleteNote(userId: string, noteId: string) {
    const existing = await prisma.userNote.findFirst({
      where: { id: noteId, userId },
    });

    if (!existing) {
      throw { statusCode: 404, message: 'Note not found or access denied.' };
    }

    return prisma.userNote.delete({
      where: { id: noteId },
    });
  }

  // ==========================================
  // 3. DAILY STUDY PLANNER & GOALS
  // ==========================================

  async getStudyGoals(userId: string, dateString?: string) {
    const targetDate = dateString ? new Date(dateString) : new Date();
    const startOfDay = new Date(targetDate);
    startOfDay.setHours(0, 0, 0, 0);

    const endOfDay = new Date(targetDate);
    endOfDay.setHours(23, 59, 59, 999);

    return prisma.studyGoal.findMany({
      where: {
        userId,
        date: {
          gte: startOfDay,
          lte: endOfDay,
        },
      },
      orderBy: { createdAt: 'asc' },
    });
  }

  async createStudyGoal(userId: string, data: CreateStudyGoalDto) {
    const goalDate = data.date ? new Date(data.date) : new Date();

    return prisma.studyGoal.create({
      data: {
        userId,
        title: data.title.trim(),
        targetMinutes: data.targetMinutes && data.targetMinutes > 0 ? data.targetMinutes : 30,
        completedMinutes: 0,
        isCompleted: false,
        subjectName: data.subjectName?.trim() || null,
        date: goalDate,
      },
    });
  }

  async updateStudyGoal(
    userId: string,
    goalId: string,
    data: {
      completedMinutes?: number;
      isCompleted?: boolean;
    }
  ) {
    const existing = await prisma.studyGoal.findFirst({
      where: { id: goalId, userId },
    });

    if (!existing) {
      throw { statusCode: 404, message: 'Study goal not found or access denied.' };
    }

    const updatedMinutes =
      data.completedMinutes !== undefined ? data.completedMinutes : existing.completedMinutes;
    const isCompleted =
      data.isCompleted !== undefined
        ? data.isCompleted
        : updatedMinutes >= existing.targetMinutes;

    return prisma.studyGoal.update({
      where: { id: goalId },
      data: {
        completedMinutes: updatedMinutes,
        isCompleted,
      },
    });
  }

  async deleteStudyGoal(userId: string, goalId: string) {
    const existing = await prisma.studyGoal.findFirst({
      where: { id: goalId, userId },
    });

    if (!existing) {
      throw { statusCode: 404, message: 'Study goal not found or access denied.' };
    }

    return prisma.studyGoal.delete({
      where: { id: goalId },
    });
  }

  // ==========================================
  // 4. WORKSPACE DASHBOARD OVERVIEW & STATS
  // ==========================================

  async getWorkspaceStats(userId: string) {
    const now = new Date();
    const startOfToday = new Date(now);
    startOfToday.setHours(0, 0, 0, 0);

    const endOfToday = new Date(now);
    endOfToday.setHours(23, 59, 59, 999);

    const [
      totalFlashcards,
      dueFlashcards,
      masteredFlashcards,
      totalNotes,
      todayGoals,
    ] = await Promise.all([
      prisma.flashcard.count({ where: { userId } }),
      prisma.flashcard.count({
        where: {
          userId,
          nextReviewAt: { lte: now },
        },
      }),
      prisma.flashcard.count({
        where: {
          userId,
          interval: { gte: 21 }, // Spaced repetition interval >= 21 days indicates long-term memory mastery
        },
      }),
      prisma.userNote.count({ where: { userId } }),
      prisma.studyGoal.findMany({
        where: {
          userId,
          date: { gte: startOfToday, lte: endOfToday },
        },
      }),
    ]);

    const targetMinutesTotal = todayGoals.reduce((sum, g) => sum + g.targetMinutes, 0);
    const completedMinutesTotal = todayGoals.reduce((sum, g) => sum + g.completedMinutes, 0);
    const completedGoalsCount = todayGoals.filter((g) => g.isCompleted).length;

    // Approximate days to national Ethiopian University Entrance Exam (typically Hamle / July)
    const currentYear = now.getFullYear();
    let examDate = new Date(currentYear, 6, 1); // July 1st
    if (now > examDate) {
      examDate = new Date(currentYear + 1, 6, 1);
    }
    const daysUntilExam = Math.max(0, Math.ceil((examDate.getTime() - now.getTime()) / (1000 * 60 * 60 * 24)));

    return {
      flashcards: {
        total: totalFlashcards,
        dueToday: dueFlashcards,
        mastered: masteredFlashcards,
      },
      notes: {
        total: totalNotes,
      },
      dailyStudyPlan: {
        totalGoals: todayGoals.length,
        completedGoals: completedGoalsCount,
        targetMinutes: targetMinutesTotal,
        completedMinutes: completedMinutesTotal,
        progressPercent:
          targetMinutesTotal > 0
            ? Math.min(100, Math.round((completedMinutesTotal / targetMinutesTotal) * 100))
            : 0,
      },
      entranceExamCountdown: {
        daysRemaining: daysUntilExam,
        targetDate: examDate.toISOString(),
      },
    };
  }
}

export const workspaceService = new WorkspaceService();
