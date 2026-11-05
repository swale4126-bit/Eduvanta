// Curriculum Service — Database queries via Prisma Client

import { prisma } from '../../config/prisma.js';
import { StreamType } from '@prisma/client';

export class CurriculumService {
  /**
   * Retrieve all grades ordered by level
   */
  async getGrades() {
    return prisma.grade.findMany({
      orderBy: { level: 'asc' },
      include: {
        _count: {
          select: { subjects: true },
        },
      },
    });
  }

  /**
   * Retrieve subjects for a specific grade level, optionally filtered by stream
   */
  async getSubjectsByGrade(gradeLevel: number, stream?: StreamType) {
    const grade = await prisma.grade.findUnique({
      where: { level: gradeLevel },
    });

    if (!grade) {
      return null;
    }

    const whereClause: {
      gradeId: string;
      stream?: StreamType;
    } = {
      gradeId: grade.id,
    };

    if (stream) {
      whereClause.stream = stream;
    }

    return prisma.subject.findMany({
      where: whereClause,
      orderBy: { orderIndex: 'asc' },
      include: {
        _count: {
          select: { chapters: true },
        },
      },
    });
  }

  /**
   * Retrieve chapters and topics for a subject (by UUID id or code)
   */
  async getSubjectDetails(subjectIdOrCode: string) {
    // Check if it's a UUID or subject code
    let subject = await prisma.subject.findUnique({
      where: { id: subjectIdOrCode },
      include: {
        grade: true,
        chapters: {
          orderBy: { number: 'asc' },
          include: {
            topics: {
              orderBy: { number: 'asc' },
              include: {
                _count: {
                  select: { lessons: true, questions: true },
                },
              },
            },
          },
        },
      },
    });

    if (!subject) {
      subject = await prisma.subject.findFirst({
        where: { code: subjectIdOrCode.toUpperCase() },
        include: {
          grade: true,
          chapters: {
            orderBy: { number: 'asc' },
            include: {
              topics: {
                orderBy: { number: 'asc' },
                include: {
                  _count: {
                    select: { lessons: true, questions: true },
                  },
                },
              },
            },
          },
        },
      });
    }

    return subject;
  }

  /**
   * Retrieve chapter details including topics and lesson previews
   */
  async getChapterDetails(chapterId: string) {
    return prisma.chapter.findUnique({
      where: { id: chapterId },
      include: {
        subject: {
          include: {
            grade: true,
          },
        },
        topics: {
          orderBy: { number: 'asc' },
          include: {
            lessons: {
              orderBy: { orderIndex: 'asc' },
              select: {
                id: true,
                title: true,
                durationMin: true,
                status: true,
                orderIndex: true,
              },
            },
            _count: {
              select: { lessons: true, questions: true },
            },
          },
        },
      },
    });
  }

  /**
   * Retrieve lessons for a specific topic
   */
  async getTopicLessons(topicId: string) {
    return prisma.topic.findUnique({
      where: { id: topicId },
      include: {
        chapter: {
          include: {
            subject: true,
          },
        },
        lessons: {
          orderBy: { orderIndex: 'asc' },
          select: {
            id: true,
            title: true,
            durationMin: true,
            status: true,
            sourceRef: true,
            orderIndex: true,
            createdAt: true,
          },
        },
        questions: {
          select: {
            id: true,
            prompt: true,
            difficulty: true,
            options: true,
            explanation: true,
          },
        },
      },
    });
  }

  /**
   * Retrieve single lesson with full content body, breadcrumbs, and sibling navigation
   */
  async getLessonById(lessonId: string) {
    return prisma.lesson.findUnique({
      where: { id: lessonId },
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
            lessons: {
              orderBy: { orderIndex: 'asc' },
              select: {
                id: true,
                title: true,
                orderIndex: true,
                durationMin: true,
              },
            },
          },
        },
      },
    });
  }

  /**
   * Retrieve validated virtual laboratories & STEM simulations
   */
  async getVirtualLabs(subjectId?: string, topicId?: string) {
    const where: any = { isVerified: true };
    if (subjectId) where.subjectId = subjectId;
    if (topicId) where.topicId = topicId;

    return prisma.virtualLab.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        subject: {
          select: {
            id: true,
            name: true,
            code: true,
            colorHex: true,
          },
        },
        topic: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });
  }

  /**
   * Retrieve single virtual lab by ID
   */
  async getVirtualLabById(labId: string) {
    return prisma.virtualLab.findUnique({
      where: { id: labId },
      include: {
        subject: {
          select: {
            id: true,
            name: true,
            code: true,
            colorHex: true,
            grade: {
              select: {
                level: true,
                name: true,
              },
            },
          },
        },
        topic: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });
  }
}

export const curriculumService = new CurriculumService();
