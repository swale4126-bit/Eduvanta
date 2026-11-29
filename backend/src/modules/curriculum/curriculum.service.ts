// Curriculum Service — Database queries via Prisma Client

import fs from 'fs';
import path from 'path';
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

  /**
   * Retrieve textbook-driven practical activities across Grades 9-12
   */
  async getPracticalActivities(params?: {
    gradeLevel?: number;
    chapterNumber?: number;
    subject?: string;
    format?: string;
    search?: string;
    limit?: number;
    offset?: number;
  }) {
    const jsonPath = path.resolve(process.cwd(), 'content_sources/practical_activities_inventory.json');
    if (!fs.existsSync(jsonPath)) {
      return { total: 0, items: [] };
    }

    try {
      const raw = fs.readFileSync(jsonPath, 'utf-8');
      let activities: any[] = JSON.parse(raw);

      if (params?.gradeLevel) {
        activities = activities.filter((a) => Number(a.gradeLevel) === Number(params.gradeLevel));
      }
      if (params?.chapterNumber !== undefined && !isNaN(params.chapterNumber)) {
        activities = activities.filter((a) => Number(a.chapterNumber) === Number(params.chapterNumber));
      }
      if (params?.subject) {
        activities = activities.filter((a) => a.subject.toLowerCase() === params.subject?.toLowerCase());
      }
      if (params?.format) {
        activities = activities.filter((a) => a.learningFormat === params.format);
      }
      if (params?.search) {
        const q = params.search.toLowerCase();
        activities = activities.filter(
          (a) =>
            a.title.toLowerCase().includes(q) ||
            a.activityCode.toLowerCase().includes(q) ||
            a.objective.toLowerCase().includes(q)
        );
      }

      const total = activities.length;
      const offset = params?.offset || 0;
      const limit = params?.limit !== undefined ? params.limit : 50;
      const paginated = limit > 0 ? activities.slice(offset, offset + limit) : activities.slice(offset);

      return {
        total,
        offset,
        limit,
        items: paginated,
      };
    } catch (err) {
      console.error('Error loading practical activities inventory:', err);
      return { total: 0, items: [] };
    }
  }

  async getPracticalActivityById(id: string) {
    const jsonPath = path.resolve(process.cwd(), 'content_sources/practical_activities_inventory.json');
    if (!fs.existsSync(jsonPath)) return null;

    try {
      const raw = fs.readFileSync(jsonPath, 'utf-8');
      const activities: any[] = JSON.parse(raw);
      return activities.find((a) => a.id === id) || null;
    } catch {
      return null;
    }
  }

  /**
   * Save student lab experiment report to personal workspace
   */
  async saveLabExperimentReport(userId: string, labId: string, data: {
    title: string;
    hypothesis?: string;
    variablesData: any;
    observations: string;
    conclusions?: string;
  }) {
    return prisma.labExperimentReport.create({
      data: {
        userId,
        labId,
        title: data.title,
        hypothesis: data.hypothesis,
        variablesData: data.variablesData,
        observations: data.observations,
        conclusions: data.conclusions,
      },
      include: {
        virtualLab: {
          select: {
            id: true,
            title: true,
            templateType: true,
            subject: { select: { name: true, colorHex: true } }
          }
        }
      }
    });
  }

  /**
   * Retrieve student lab experiment reports
   */
  async getLabExperimentReports(userId: string, labId?: string) {
    const where: any = { userId };
    if (labId) where.labId = labId;
    return prisma.labExperimentReport.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      include: {
        virtualLab: {
          select: {
            id: true,
            title: true,
            templateType: true,
            subject: { select: { name: true, colorHex: true } }
          }
        }
      }
    });
  }

  /**
   * Delete student lab experiment report
   */
  async deleteLabExperimentReport(userId: string, reportId: string) {
    return prisma.labExperimentReport.deleteMany({
      where: { id: reportId, userId }
    });
  }

  /**
   * Retrieve prerequisite topics for a given topic
   */
  async getTopicPrerequisites(topicId: string) {
    const topic = await prisma.topic.findUnique({
      where: { id: topicId },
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
    });

    if (!topic) {
      throw new Error(`Topic '${topicId}' not found`);
    }

    if (!topic.prerequisiteTopicIds || topic.prerequisiteTopicIds.length === 0) {
      return {
        topic: {
          id: topic.id,
          title: topic.title,
          gradeLevel: topic.chapter.subject.grade.level,
          subjectName: topic.chapter.subject.name,
        },
        prerequisites: [],
      };
    }

    const prerequisites = await prisma.topic.findMany({
      where: {
        id: { in: topic.prerequisiteTopicIds },
      },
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
          take: 1,
          orderBy: { orderIndex: 'asc' },
          select: {
            id: true,
            title: true,
          },
        },
      },
    });

    return {
      topic: {
        id: topic.id,
        title: topic.title,
        gradeLevel: topic.chapter.subject.grade.level,
        subjectName: topic.chapter.subject.name,
      },
      prerequisites: prerequisites.map((p) => ({
        id: p.id,
        title: p.title,
        number: p.number,
        description: p.description,
        gradeLevel: p.chapter.subject.grade.level,
        gradeName: p.chapter.subject.grade.name,
        subjectName: p.chapter.subject.name,
        subjectCode: p.chapter.subject.code,
        chapterNumber: p.chapter.number,
        chapterTitle: p.chapter.title,
        firstLessonId: p.lessons[0]?.id || null,
      })),
    };
  }

  /**
   * Retrieve foundational prerequisite concept bridge for an examination question
   */
  async getQuestionPrerequisites(questionId: string) {
    const question = await prisma.question.findUnique({
      where: { id: questionId },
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
    });

    if (!question) {
      throw new Error(`Question '${questionId}' not found`);
    }

    const prerequisiteIds = [
      ...question.prerequisiteTopicIds,
      ...question.topic.prerequisiteTopicIds,
    ];
    const uniqueIds = Array.from(new Set(prerequisiteIds));

    let prerequisites: any[] = [];
    if (uniqueIds.length > 0) {
      const found = await prisma.topic.findMany({
        where: { id: { in: uniqueIds } },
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
            take: 1,
            orderBy: { orderIndex: 'asc' },
            select: { id: true, title: true },
          },
        },
      });

      prerequisites = found.map((p) => ({
        id: p.id,
        title: p.title,
        number: p.number,
        description: p.description,
        gradeLevel: p.chapter.subject.grade.level,
        gradeName: p.chapter.subject.grade.name,
        subjectName: p.chapter.subject.name,
        subjectCode: p.chapter.subject.code,
        chapterNumber: p.chapter.number,
        chapterTitle: p.chapter.title,
        firstLessonId: p.lessons[0]?.id || null,
      }));
    }

    const questionGradeLevel = question.topic.chapter.subject.grade.level;

    return {
      questionId: question.id,
      prompt: question.prompt,
      difficulty: question.difficulty,
      learningObjective: question.learningObjective,
      sourceType: question.sourceType,
      sourceDocument: question.sourceDocument,
      sourceExplanationDoc: question.sourceExplanationDoc,
      testedConcept: {
        topicId: question.topic.id,
        topicTitle: question.topic.title,
        chapterTitle: question.topic.chapter.title,
        subjectName: question.topic.chapter.subject.name,
        gradeLevel: questionGradeLevel,
      },
      prerequisites,
      learningProgressionNotes:
        prerequisites.length > 0
          ? `This Grade ${questionGradeLevel} question builds directly on foundational concepts from Grade ${prerequisites.map((p) => p.gradeLevel).join(', ')}. Master these prerequisites to build university entrance problem-solving confidence!`
          : `Direct curriculum topic under Grade ${questionGradeLevel} ${question.topic.chapter.subject.name}.`,
    };
  }

  /**
   * Determine learner level-appropriateness and scaffolding requirements
   */
  async checkQuestionReadiness(userGradeLevel: number, questionId: string) {
    const questionPrereq = await this.getQuestionPrerequisites(questionId);
    const targetGrade = questionPrereq.testedConcept.gradeLevel;

    const isDirectLevel = userGradeLevel >= targetGrade;
    const isLevelAppropriate =
      isDirectLevel || questionPrereq.prerequisites.some((p: any) => p.gradeLevel <= userGradeLevel);

    let readinessStatus: 'DIRECT_MATCH' | 'SCAFFOLDED_CHALLENGE' | 'PREREQUISITE_REQUIRED' = 'DIRECT_MATCH';
    let recommendation = 'You are well-prepared for this topic at your grade level.';

    if (userGradeLevel < targetGrade) {
      if (questionPrereq.prerequisites.some((p: any) => p.gradeLevel <= userGradeLevel)) {
        readinessStatus = 'SCAFFOLDED_CHALLENGE';
        recommendation = `Grade 9 Entrance Bridge: This question tests advanced Grade ${targetGrade} concepts, but you have covered the core scientific foundations in Grade ${userGradeLevel}. Review the foundation below before solving!`;
      } else {
        readinessStatus = 'PREREQUISITE_REQUIRED';
        recommendation = `Prerequisite Gap: This question assumes concepts from Grade ${targetGrade}. We recommend mastering Grade ${userGradeLevel} prerequisite lessons first.`;
      }
    }

    return {
      userGradeLevel,
      targetGradeLevel: targetGrade,
      isLevelAppropriate,
      readinessStatus,
      recommendation,
      questionPrereq,
    };
  }

  /**
   * 4-Year Progressive Entrance Preparation Roadmaps (Grades 9 -> 12 -> EUEE)
   */
  async getProgressionGraph(subjectCodeOrName?: string) {
    const subjects = await prisma.subject.findMany({
      where: subjectCodeOrName
        ? {
            OR: [
              { code: { contains: subjectCodeOrName, mode: 'insensitive' } },
              { name: { contains: subjectCodeOrName, mode: 'insensitive' } },
            ],
          }
        : undefined,
      include: {
        grade: true,
        chapters: {
          orderBy: { number: 'asc' },
          include: {
            topics: {
              orderBy: { number: 'asc' },
              select: {
                id: true,
                title: true,
                number: true,
                prerequisiteTopicIds: true,
                learningObjectives: true,
                _count: {
                  select: { questions: true, lessons: true },
                },
              },
            },
          },
        },
      },
      orderBy: [{ grade: { level: 'asc' } }, { orderIndex: 'asc' }],
    });

    const disciplines: Record<string, any[]> = {};
    for (const sub of subjects) {
      const baseName = sub.name.split(' ')[0]; // e.g. "Physics"
      if (!disciplines[baseName]) disciplines[baseName] = [];
      disciplines[baseName].push({
        subjectId: sub.id,
        gradeLevel: sub.grade.level,
        gradeName: sub.grade.name,
        stream: sub.stream,
        code: sub.code,
        colorHex: sub.colorHex,
        chapterCount: sub.chapters.length,
        chapters: sub.chapters.map((ch) => ({
          id: ch.id,
          number: ch.number,
          title: ch.title,
          topics: ch.topics.map((t) => ({
            id: t.id,
            number: t.number,
            title: t.title,
            prerequisiteCount: t.prerequisiteTopicIds.length,
            learningObjectives: t.learningObjectives,
            questionCount: t._count.questions,
            lessonCount: t._count.lessons,
          })),
        })),
      });
    }

    return {
      title: 'Ethiopian Secondary & University Entrance Examination Concept Progression',
      disciplines,
    };
  }
}

export const curriculumService = new CurriculumService();
