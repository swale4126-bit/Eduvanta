import { PrismaClient, StreamType } from '@prisma/client';
import fs from 'fs';
import path from 'path';

const prisma = new PrismaClient();

export class TextbookService {
  async listTextbooks(gradeLevel?: number, stream?: StreamType) {
    const whereClause: any = {};
    if (gradeLevel) whereClause.gradeLevel = gradeLevel;
    if (stream && stream !== 'GENERAL') {
      whereClause.subject = {
        stream: { in: [stream, 'GENERAL'] }
      };
    }

    return await prisma.textbook.findMany({
      where: whereClause,
      include: {
        subject: {
          select: {
            id: true,
            name: true,
            code: true,
            colorHex: true,
            stream: true,
            grade: { select: { level: true, name: true } }
          }
        }
      },
      orderBy: [
        { gradeLevel: 'asc' },
        { title: 'asc' }
      ]
    });
  }

  async getTextbookBySubject(subjectId: string, userId?: string) {
    const textbook = await prisma.textbook.findUnique({
      where: { subjectId },
      include: {
        subject: {
          select: {
            id: true,
            name: true,
            code: true,
            colorHex: true,
            stream: true,
            grade: { select: { level: true, name: true } }
          }
        },
        readingProgress: userId ? { where: { userId } } : false,
        bookmarks: userId ? { where: { userId }, orderBy: { pageNumber: 'asc' } } : false,
        highlights: userId ? { where: { userId }, orderBy: { pageNumber: 'asc' } } : false,
      }
    });

    if (!textbook) {
      throw new Error(`No student textbook registered for subject ID ${subjectId}`);
    }

    return {
      ...textbook,
      userProgress: textbook.readingProgress?.[0] || null,
      bookmarks: textbook.bookmarks || [],
      highlights: textbook.highlights || []
    };
  }

  async getTextbookById(textbookId: string, userId?: string) {
    const textbook = await prisma.textbook.findUnique({
      where: { id: textbookId },
      include: {
        subject: {
          select: {
            id: true,
            name: true,
            code: true,
            colorHex: true,
            stream: true,
            grade: { select: { level: true, name: true } }
          }
        },
        readingProgress: userId ? { where: { userId } } : false,
        bookmarks: userId ? { where: { userId }, orderBy: { pageNumber: 'asc' } } : false,
        highlights: userId ? { where: { userId }, orderBy: { pageNumber: 'asc' } } : false,
      }
    });

    if (!textbook) {
      throw new Error(`Textbook not found with ID ${textbookId}`);
    }

    return {
      ...textbook,
      userProgress: textbook.readingProgress?.[0] || null,
      bookmarks: textbook.bookmarks || [],
      highlights: textbook.highlights || []
    };
  }

  async getPdfPath(textbookIdOrSubjectId: string): Promise<string> {
    const cleanId = textbookIdOrSubjectId.replace(/^tb-offline-/, '').trim();
    let textbook = await prisma.textbook.findFirst({
      where: {
        OR: [
          { id: cleanId },
          { subjectId: cleanId },
          { subject: { code: { equals: cleanId, mode: 'insensitive' } } },
          { subject: { name: { contains: cleanId, mode: 'insensitive' } } },
          { title: { contains: cleanId, mode: 'insensitive' } },
        ]
      }
    });

    if (!textbook) {
      throw new Error(`Textbook not found for identifier: ${textbookIdOrSubjectId}`);
    }

    const possiblePaths = [
      path.resolve(textbook.filePath),
      path.resolve(process.cwd(), textbook.filePath),
      path.resolve(process.cwd(), 'backend', textbook.filePath),
      path.resolve('c:/Users/hp/Documents/Main_PROJECTS/Eduvanta/backend', textbook.filePath),
    ];

    for (const p of possiblePaths) {
      if (fs.existsSync(p)) {
        return p;
      }
    }

    throw new Error(`Textbook PDF file not found at ${textbook.filePath}`);
  }

  async saveProgress(userId: string, textbookId: string, data: {
    lastReadPage: number;
    preferredTheme?: string;
    zoomLevel?: number;
  }) {
    const textbook = await prisma.textbook.findUnique({
      where: { id: textbookId }
    });

    if (!textbook) {
      throw new Error(`Textbook not found: ${textbookId}`);
    }

    const totalPages = textbook.totalPages || 1;
    const clampedPage = Math.max(1, Math.min(data.lastReadPage, totalPages));
    const percentComplete = Math.min(100, Math.round((clampedPage / totalPages) * 100 * 10) / 10);

    return await prisma.textbookReadingProgress.upsert({
      where: {
        userId_textbookId: {
          userId,
          textbookId
        }
      },
      create: {
        userId,
        textbookId,
        lastReadPage: clampedPage,
        totalPages,
        percentComplete,
        preferredTheme: data.preferredTheme || 'original',
        zoomLevel: data.zoomLevel || 1.0,
      },
      update: {
        lastReadPage: clampedPage,
        totalPages,
        percentComplete,
        preferredTheme: data.preferredTheme,
        zoomLevel: data.zoomLevel,
      }
    });
  }

  async addBookmark(userId: string, textbookId: string, pageNumber: number, title?: string) {
    return await prisma.textbookBookmark.create({
      data: {
        userId,
        textbookId,
        pageNumber,
        title: title || `Page ${pageNumber}`
      }
    });
  }

  async getBookmarks(userId: string, textbookId: string) {
    return await prisma.textbookBookmark.findMany({
      where: { userId, textbookId },
      orderBy: { pageNumber: 'asc' }
    });
  }

  async deleteBookmark(userId: string, bookmarkId: string) {
    return await prisma.textbookBookmark.deleteMany({
      where: { id: bookmarkId, userId }
    });
  }

  async addHighlight(userId: string, textbookId: string, data: {
    pageNumber: number;
    colorHex?: string;
    selectedText?: string;
    noteText?: string;
  }) {
    return await prisma.textbookHighlight.create({
      data: {
        userId,
        textbookId,
        pageNumber: data.pageNumber,
        colorHex: data.colorHex || '#FDE047',
        selectedText: data.selectedText,
        noteText: data.noteText
      }
    });
  }

  async getHighlights(userId: string, textbookId: string) {
    return await prisma.textbookHighlight.findMany({
      where: { userId, textbookId },
      orderBy: { pageNumber: 'asc' }
    });
  }

  async deleteHighlight(userId: string, highlightId: string) {
    return await prisma.textbookHighlight.deleteMany({
      where: { id: highlightId, userId }
    });
  }
}

export const textbookService = new TextbookService();
