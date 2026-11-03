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
   * Retrieve chapters and topics for a subject
   */
  async getSubjectDetails(subjectId: string) {
    return prisma.subject.findUnique({
      where: { id: subjectId },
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
   * Retrieve single lesson with full content body
   */
  async getLessonById(lessonId: string) {
    return prisma.lesson.findUnique({
      where: { id: lessonId },
      include: {
        topic: {
          include: {
            chapter: {
              include: {
                subject: true,
              },
            },
          },
        },
      },
    });
  }
}

export const curriculumService = new CurriculumService();
