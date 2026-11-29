// RAG Retrieval Service — Ethiopian MoE Curriculum Knowledge Grounding
// Module 16: AI Gateway and Knowledge Retrieval Pipeline

import { prisma } from '../../config/prisma.js';
import { StreamType } from '@prisma/client';

export interface RetrievedCitation {
  sourceTextbook: string;
  unitNumber?: number;
  chapterTitle: string;
  topicTitle: string;
  pageNumber: number;
  endPageNumber: number;
  excerpt: string;
  relevanceScore: number;
}

export interface RagSearchFilters {
  gradeLevel?: number;
  subjectName?: string;
  stream?: string;
  limit?: number;
}

const STOP_WORDS = new Set([
  'what', 'is', 'the', 'how', 'does', 'do', 'can', 'you', 'explain', 'tell', 'me', 'about',
  'why', 'in', 'and', 'or', 'of', 'for', 'to', 'with', 'on', 'at', 'from', 'by', 'an', 'a',
  'please', 'define', 'solve', 'calculate', 'formula', 'difference', 'between'
]);

export class RagService {
  /**
   * Tokenizes and extracts meaningful keywords from a student question
   */
  extractKeywords(query: string): string[] {
    return query
      .toLowerCase()
      .replace(/[^a-z0-9\s]/g, ' ')
      .split(/\s+/)
      .filter((term) => term.length >= 3 && !STOP_WORDS.has(term));
  }

  /**
   * Retrieves verified Ethiopian MoE textbook citations matching student question
   */
  async retrieveRelevantCitations(
    query: string,
    filters?: RagSearchFilters
  ): Promise<RetrievedCitation[]> {
    const keywords = this.extractKeywords(query);
    const limit = filters?.limit || 3;

    // 1. Search in KnowledgeChunk table first
    const chunkWhere: any = { isApproved: true };
    if (filters?.gradeLevel) chunkWhere.gradeLevel = filters.gradeLevel;
    if (filters?.subjectName) {
      chunkWhere.subjectName = { contains: filters.subjectName, mode: 'insensitive' };
    }

    const chunks = await prisma.knowledgeChunk.findMany({
      where: chunkWhere,
      take: 20,
    });

    const scoredCitations: RetrievedCitation[] = [];

    for (const chunk of chunks) {
      let score = 0;
      const lowerContent = `${chunk.topicTitle} ${chunk.chapterTitle} ${chunk.content} ${chunk.keywords.join(' ')}`.toLowerCase();

      for (const kw of keywords) {
        if (lowerContent.includes(kw)) {
          score += 2;
        }
      }

      if (score > 0) {
        scoredCitations.push({
          sourceTextbook: chunk.sourceTextbook,
          unitNumber: chunk.unitNumber || undefined,
          chapterTitle: chunk.chapterTitle,
          topicTitle: chunk.topicTitle,
          pageNumber: chunk.startPage,
          endPageNumber: chunk.endPage,
          excerpt: chunk.content.slice(0, 450),
          relevanceScore: score,
        });
      }
    }

    // 2. If chunk matches are few, search approved Lessons in PostgreSQL
    if (scoredCitations.length < limit) {
      const lessonWhere: any = { status: 'PUBLISHED' };
      if (filters?.subjectName) {
        lessonWhere.topic = {
          chapter: {
            subject: {
              name: { contains: filters.subjectName, mode: 'insensitive' },
            },
          },
        };
      }

      const lessons = await prisma.lesson.findMany({
        where: lessonWhere,
        include: {
          topic: {
            include: {
              chapter: {
                include: {
                  subject: {
                    include: {
                      grade: true,
                    },
                  },
                },
              },
            },
          },
        },
        take: 30,
      });

      for (const lesson of lessons) {
        let score = 0;
        const textToSearch = `${lesson.title} ${lesson.contentBody} ${lesson.topic.title}`.toLowerCase();

        for (const kw of keywords) {
          if (textToSearch.includes(kw)) {
            score += 1.5;
          }
        }

        if (score > 0) {
          const subject = lesson.topic.chapter.subject;
          const gradeLevel = subject.grade?.level || 11;
          const sourceRef = lesson.sourceRef || `MoE Grade ${gradeLevel} ${subject.name} Student Textbook`;

          // Parse page range from sourceRef if present (e.g. "pp. 45-52")
          const pageMatch = sourceRef.match(/pp?\.?\s*(\d+)(?:-(\d+))?/i);
          const startPage = pageMatch ? parseInt(pageMatch[1], 10) : 1;
          const endPage = pageMatch && pageMatch[2] ? parseInt(pageMatch[2], 10) : startPage + 4;

          scoredCitations.push({
            sourceTextbook: sourceRef,
            unitNumber: lesson.topic.chapter.number,
            chapterTitle: lesson.topic.chapter.title,
            topicTitle: lesson.topic.title,
            pageNumber: startPage,
            endPageNumber: endPage,
            excerpt: lesson.contentBody.replace(/[#*`]/g, '').slice(0, 450),
            relevanceScore: score,
          });
        }
      }
    }

    // Sort by relevance score descending and return top matches
    return scoredCitations
      .sort((a, b) => b.relevanceScore - a.relevanceScore)
      .slice(0, limit);
  }

  /**
   * Formats retrieved textbook citations into grounded prompt instructions
   */
  formatGroundedContext(citations: RetrievedCitation[]): string {
    if (citations.length === 0) return '';

    let context = '\n\n### AUTHORITATIVE ETHIOPIAN MINISTRY OF EDUCATION TEXTBOOK SOURCES:\n';
    citations.forEach((c, i) => {
      context += `[Source ${i + 1}]: ${c.sourceTextbook}\n`;
      context += `- Chapter / Unit: ${c.unitNumber ? `Unit ${c.unitNumber} - ` : ''}"${c.chapterTitle}"\n`;
      context += `- Topic: "${c.topicTitle}" (Textbook Pages: ${c.pageNumber}–${c.endPageNumber})\n`;
      context += `- Official Excerpt: "${c.excerpt}"\n\n`;
    });

    context += 'INSTRUCTION FOR CITATION:\n';
    context += 'Base your explanation on the above Ethiopian textbook sources. At the end of your explanation, provide a clear citation in this exact format:\n';
    context += '📖 *Textbook Reference: [Textbook Name], Unit [X], Pages [Y-Z]*\n';

    return context;
  }
}

export const ragService = new RagService();
