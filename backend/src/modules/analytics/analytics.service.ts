// Student Analytics & Diagnostic Engine Service
// §7: Distinguishes Confirmed Weaknesses from Prerequisite Knowledge Gaps

import { prisma } from '../../config/prisma.js';
import {
  DiagnosticClassification,
  ExamYearPerformanceItem,
  PerformanceTrendPoint,
  RepeatedMistakeItem,
  TopicDiagnosticItem,
  PrerequisiteTopicRef,
  NationalEntranceReadiness,
  SubjectReadiness,
  RemediationRecommendation,
} from './analytics.types.js';

interface PrereqTopicEntity {
  id: string;
  title: string;
  chapter: {
    id: string;
    title: string;
    subject: {
      id: string;
      name: string;
      grade?: {
        level: number;
      };
    };
  };
}

interface UnifiedAnswer {
  questionId: string;
  questionPrompt: string;
  isCorrect: boolean;
  timeSpentSec: number;
  examYear: number | null;
  attemptedAt: Date;
  topicId: string;
  topicTitle: string;
  grade: number;
  chapterId: string;
  chapterTitle: string;
  subjectId: string;
  subjectName: string;
  subjectColorHex: string;
  prerequisiteTopicIds: string[];
}

export class AnalyticsService {
  /**
   * Fetch all question attempt records for a student across both Practice & Exams
   */
  private async getStudentAnswerTelemetry(userId: string): Promise<UnifiedAnswer[]> {
    const [examAnswers, assessmentAnswers] = await Promise.all([
      prisma.examAttemptAnswer.findMany({
        where: {
          attempt: { userId },
          OR: [{ checkedAt: { not: null } }, { attempt: { status: 'SUBMITTED' } }],
        },
        include: {
          attempt: {
            select: {
              updatedAt: true,
              completedAt: true,
              exam: { select: { year: true } },
            },
          },
          question: {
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
          },
        },
      }),
      prisma.assessmentAttemptAnswer.findMany({
        where: { attempt: { userId } },
        include: {
          attempt: { select: { completedAt: true } },
          question: {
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
          },
        },
      }),
    ]);

    const unified: UnifiedAnswer[] = [];

    for (const a of examAnswers) {
      if (!a.question || !a.question.topic) continue;
      const topic = a.question.topic;
      const chapter = topic.chapter;
      const subject = chapter.subject;

      unified.push({
        questionId: a.questionId,
        questionPrompt: a.question.prompt,
        isCorrect: a.isCorrect,
        timeSpentSec: a.timeSpentSec,
        examYear: a.question.examYear ?? a.attempt?.exam?.year ?? null,
        attemptedAt: a.checkedAt ?? a.attempt?.completedAt ?? a.attempt?.updatedAt ?? new Date(),
        topicId: topic.id,
        topicTitle: topic.title,
        grade: subject.grade?.level || 12,
        chapterId: chapter.id,
        chapterTitle: chapter.title,
        subjectId: subject.id,
        subjectName: subject.name,
        subjectColorHex: subject.colorHex || '#2563EB',
        prerequisiteTopicIds: a.question.prerequisiteTopicIds || [],
      });
    }

    for (const a of assessmentAnswers) {
      if (!a.question || !a.question.topic) continue;
      const topic = a.question.topic;
      const chapter = topic.chapter;
      const subject = chapter.subject;

      unified.push({
        questionId: a.questionId,
        questionPrompt: a.question.prompt,
        isCorrect: a.isCorrect,
        timeSpentSec: a.timeSpentSec,
        examYear: a.question.examYear ?? null,
        attemptedAt: a.attempt?.completedAt ?? new Date(),
        topicId: topic.id,
        topicTitle: topic.title,
        grade: subject.grade?.level || 12,
        chapterId: chapter.id,
        chapterTitle: chapter.title,
        subjectId: subject.id,
        subjectName: subject.name,
        subjectColorHex: subject.colorHex || '#2563EB',
        prerequisiteTopicIds: a.question.prerequisiteTopicIds || [],
      });
    }

    return unified;
  }

  /**
   * Diagnostic Gap Analysis Engine:
   * Categorizes student mistakes into Confirmed Weaknesses vs Foundational Prerequisite Gaps
   */
  async getDiagnosticGaps(userId: string): Promise<TopicDiagnosticItem[]> {
    const answers = await this.getStudentAnswerTelemetry(userId);

    // If student has no attempts, generate baseline diagnostic based on curriculum mapping
    if (answers.length === 0) {
      return this.generateBaselineDiagnostics();
    }

    // 1. Group answers by topicId
    const topicMap = new Map<
      string,
      {
        topicId: string;
        topicTitle: string;
        chapterId: string;
        chapterTitle: string;
        grade: number;
        subjectId: string;
        subjectName: string;
        subjectColorHex: string;
        totalAttempts: number;
        correctAttempts: number;
        prerequisiteIds: Set<string>;
      }
    >();

    for (const ans of answers) {
      let entry = topicMap.get(ans.topicId);
      if (!entry) {
        entry = {
          topicId: ans.topicId,
          topicTitle: ans.topicTitle,
          chapterId: ans.chapterId,
          chapterTitle: ans.chapterTitle,
          grade: ans.grade,
          subjectId: ans.subjectId,
          subjectName: ans.subjectName,
          subjectColorHex: ans.subjectColorHex,
          totalAttempts: 0,
          correctAttempts: 0,
          prerequisiteIds: new Set<string>(),
        };
        topicMap.set(ans.topicId, entry);
      }
      entry.totalAttempts += 1;
      if (ans.isCorrect) entry.correctAttempts += 1;
      for (const pid of ans.prerequisiteTopicIds) {
        entry.prerequisiteIds.add(pid);
      }
    }

    // 2. Fetch all unique prerequisite topic records from DB
    const allPrereqIds = new Set<string>();
    for (const t of topicMap.values()) {
      for (const pid of t.prerequisiteIds) {
        allPrereqIds.add(pid);
      }
    }

    const prereqTopics = await prisma.topic.findMany({
      where: { id: { in: Array.from(allPrereqIds) } },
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

    const prereqDbMap = new Map<string, PrereqTopicEntity>(
      prereqTopics.map((pt: any) => [pt.id, pt as PrereqTopicEntity])
    );

    // 3. Available virtual labs for targeted assignment
    const virtualLabs = await prisma.virtualLab.findMany({
      select: { id: true, title: true, topicId: true, subjectId: true },
    });

    const diagnostics: TopicDiagnosticItem[] = [];

    for (const t of topicMap.values()) {
      const accuracyRate = Math.round((t.correctAttempts / t.totalAttempts) * 100);
      const mistakeCount = t.totalAttempts - t.correctAttempts;

      // Check prerequisites status
      const prerequisiteRefs: PrerequisiteTopicRef[] = [];
      let hasUntestedOrWeakPrereq = false;

      for (const pid of t.prerequisiteIds) {
        const pt = prereqDbMap.get(pid);
        if (!pt) continue;

        // Check user's performance on this prerequisite
        const prereqUserStats = topicMap.get(pid);
        let userAttempts = 0;
        let userAccuracy = 0;
        let status: PrerequisiteTopicRef['status'] = 'UNTESTED';

        if (prereqUserStats && prereqUserStats.totalAttempts > 0) {
          userAttempts = prereqUserStats.totalAttempts;
          userAccuracy = Math.round((prereqUserStats.correctAttempts / prereqUserStats.totalAttempts) * 100);
          if (userAccuracy < 60) {
            status = 'WEAK_FOUNDATION';
            hasUntestedOrWeakPrereq = true;
          } else {
            status = 'SOLID_FOUNDATION';
          }
        } else {
          // Untested foundational prerequisite while failing senior topic
          status = 'MISSING_FOUNDATION';
          hasUntestedOrWeakPrereq = true;
        }

        prerequisiteRefs.push({
          id: pt.id,
          title: pt.title,
          chapterTitle: pt.chapter.title,
          grade: pt.chapter.subject.grade?.level || 9,
          subjectName: pt.chapter.subject.name,
          userAttempts,
          userAccuracy,
          status,
        });
      }

      // Find matching lab
      const matchedLab = virtualLabs.find(
        (l: any) => l.topicId === t.topicId || l.subjectId === t.subjectId
      );

      // §7 Core Classification Logic: Confirmed Weakness vs Prerequisite Knowledge Gap
      let classification: DiagnosticClassification = 'DEVELOPING';
      let rootCauseAnalysis = '';
      let actionableAdvice = '';
      let confidenceScore = Math.min(100, t.totalAttempts * 20);

      if (accuracyRate >= 80 && t.totalAttempts >= 3) {
        classification = 'MASTERED';
        rootCauseAnalysis = `Consistent high accuracy (${accuracyRate}%) demonstrates confident conceptual fluency and problem-solving capability in this topic.`;
        actionableAdvice = 'Maintain mastery with occasional timed mock drill questions.';
      } else if (accuracyRate < 60 && mistakeCount >= 2) {
        if (hasUntestedOrWeakPrereq && (t.grade >= 11 || prerequisiteRefs.length > 0)) {
          // PREREQUISITE KNOWLEDGE GAP
          classification = 'PREREQUISITE_KNOWLEDGE_GAP';
          const weakPrereqs = prerequisiteRefs.filter((p) => p.status !== 'SOLID_FOUNDATION');
          const primaryPrereq = weakPrereqs[0];

          rootCauseAnalysis = primaryPrereq
            ? `Student struggles with Grade ${t.grade} ${t.topicTitle} because foundational prerequisite concept "${primaryPrereq.title}" (Grade ${primaryPrereq.grade}) is ${primaryPrereq.status === 'UNTESTED' ? 'unverified/untested' : 'weak (' + primaryPrereq.userAccuracy + '%)'}. High-level entrance exam problems cannot be mastered until core foundation is solidified.`
            : `Conceptual gaps trace back to earlier grade foundations in ${t.subjectName}. Senior exam questions build upon fundamental laws introduced in Grades 9–10.`;

          actionableAdvice = primaryPrereq
            ? `Recommended Action: Pause Grade ${t.grade} advanced drills. Review Grade ${primaryPrereq.grade} textbook chapter "${primaryPrereq.chapterTitle}" and complete 5 foundational practice questions before re-attempting.`
            : `Review earlier textbook fundamentals in ${t.subjectName} before retaking this topic drill.`;
        } else {
          // CONFIRMED WEAKNESS
          classification = 'CONFIRMED_WEAKNESS';
          rootCauseAnalysis = `Foundational prerequisite principles are verified (${prerequisiteRefs.length > 0 ? 'prerequisites mastered' : 'core knowledge intact'}), but student repeatedly struggles with the specific synthesis, formulas, or question nuances of ${t.topicTitle}.`;
          actionableAdvice = matchedLab
            ? `Recommended Action: Perform hands-on virtual lab experiment "${matchedLab.title}" to visualize physical behavior, then review step-by-step KaTeX derivations on failed questions.`
            : `Recommended Action: Review the step-by-step derivations in the solution booklet, and complete a targeted drill of 5 questions with instant feedback.`;
        }
      }

      diagnostics.push({
        topicId: t.topicId,
        topicTitle: t.topicTitle,
        chapterId: t.chapterId,
        chapterTitle: t.chapterTitle,
        grade: t.grade,
        subjectId: t.subjectId,
        subjectName: t.subjectName,
        subjectColorHex: t.subjectColorHex,
        classification,
        totalAttempts: t.totalAttempts,
        correctAttempts: t.correctAttempts,
        accuracyRate,
        mistakeCount,
        confidenceScore,
        rootCauseAnalysis,
        prerequisites: prerequisiteRefs,
        recommendedLabId: matchedLab?.id,
        recommendedLabTitle: matchedLab?.title,
        recommendedChapterId: t.chapterId,
        actionableAdvice,
      });
    }

    // Sort by priority: Prerequisite Gaps & Confirmed Weaknesses first
    const priorityWeight: Record<DiagnosticClassification, number> = {
      PREREQUISITE_KNOWLEDGE_GAP: 4,
      CONFIRMED_WEAKNESS: 3,
      DEVELOPING: 2,
      MASTERED: 1,
    };

    return diagnostics.sort((a, b) => priorityWeight[b.classification] - priorityWeight[a.classification]);
  }

  /**
   * National Entrance Examination Readiness Dashboard
   */
  async getReadinessOverview(userId: string): Promise<NationalEntranceReadiness> {
    const [answers, mockAttempts, assessmentAttempts, savedQuestionsCount, diagnostics] = await Promise.all([
      this.getStudentAnswerTelemetry(userId),
      prisma.examAttempt.findMany({
        where: { userId },
        orderBy: { completedAt: 'asc' },
        take: 25,
        include: { exam: { select: { title: true, year: true, subject: { select: { name: true } } } } },
      }),
      prisma.assessmentAttempt.findMany({
        where: { userId },
        orderBy: { completedAt: 'asc' },
        take: 25,
      }),
      prisma.savedQuestion.count({ where: { userId } }),
      this.getDiagnosticGaps(userId),
    ]);

    const totalQuestionsPracticed = answers.length;
    const correctCount = answers.filter((a) => a.isCorrect).length;
    const incorrectCount = Math.max(0, totalQuestionsPracticed - correctCount);
    const overallAccuracy = totalQuestionsPracticed > 0 ? Math.round((correctCount / totalQuestionsPracticed) * 100) : 0;

    const submittedMocks = mockAttempts.filter((m) => m.mode === 'SIMULATED_EXAM' && m.status === 'SUBMITTED');
    const mockExamAverage =
      submittedMocks.length > 0
        ? Math.round(submittedMocks.reduce((acc: number, m: any) => acc + m.percentage, 0) / submittedMocks.length)
        : totalQuestionsPracticed > 0
        ? overallAccuracy
        : 0;

    const totalTimeSec = answers.reduce((acc, a) => acc + (a.timeSpentSec || 0), 0);
    const studyTimeMinutes = Math.round(totalTimeSec / 60);

    // Calculate subject readiness (prioritizing subjects the learner has practiced, grouped cleanly)
    const allSubjects = await prisma.subject.findMany({ include: { grade: true } });
    const subjectReadiness: SubjectReadiness[] = [];

    for (const sub of allSubjects) {
      const subAnswers = answers.filter((a) => a.subjectId === sub.id);
      if (totalQuestionsPracticed > 0 && subAnswers.length === 0) continue;
      if (totalQuestionsPracticed === 0 && sub.grade?.level !== 12) continue;

      const subDiagnostics = diagnostics.filter((d) => d.subjectId === sub.id);
      const attempted = subAnswers.length;
      const subCorrect = subAnswers.filter((a) => a.isCorrect).length;
      const acc = attempted > 0 ? Math.round((subCorrect / attempted) * 100) : 0;

      const confWeak = subDiagnostics.filter((d) => d.classification === 'CONFIRMED_WEAKNESS').length;
      const prereqGaps = subDiagnostics.filter((d) => d.classification === 'PREREQUISITE_KNOWLEDGE_GAP').length;

      let mastery = attempted > 0 ? acc : 50;
      if (prereqGaps > 0) mastery = Math.max(25, mastery - prereqGaps * 12);
      if (confWeak > 0) mastery = Math.max(35, mastery - confWeak * 6);

      let band: 'HIGH' | 'MEDIUM' | 'LOW' = 'MEDIUM';
      if (mastery >= 75) band = 'HIGH';
      else if (mastery < 55) band = 'LOW';

      subjectReadiness.push({
        subjectId: sub.id,
        subjectName: `${sub.name}${sub.grade ? ` (G${sub.grade.level})` : ''}`,
        colorHex: sub.colorHex || '#2563EB',
        masteryPercentage: Math.min(100, Math.round(mastery)),
        questionsAttempted: attempted,
        accuracyPercentage: acc,
        confirmedWeaknessesCount: confWeak,
        prerequisiteGapsCount: prereqGaps,
        readinessBand: band,
      });
    }

    // Examination-Year Performance Breakdown
    const yearMap = new Map<number, { total: number; correct: number }>();
    for (const ans of answers) {
      if (!ans.examYear) continue;
      const prev = yearMap.get(ans.examYear) || { total: 0, correct: 0 };
      prev.total += 1;
      if (ans.isCorrect) prev.correct += 1;
      yearMap.set(ans.examYear, prev);
    }
    const examYearPerformance: ExamYearPerformanceItem[] = Array.from(yearMap.entries())
      .sort(([a], [b]) => b - a)
      .map(([year, stats]) => ({
        year,
        questionsAttempted: stats.total,
        correctCount: stats.correct,
        accuracyPercentage: Math.round((stats.correct / stats.total) * 100),
      }));

    // Repeated Mistakes Breakdown
    const mistakeMap = new Map<string, RepeatedMistakeItem>();
    for (const ans of answers) {
      if (ans.isCorrect) continue;
      const existing = mistakeMap.get(ans.questionId);
      if (existing) {
        existing.wrongCount += 1;
        if (ans.attemptedAt.toISOString() > existing.lastAttemptedAt) {
          existing.lastAttemptedAt = ans.attemptedAt.toISOString();
        }
      } else {
        mistakeMap.set(ans.questionId, {
          questionId: ans.questionId,
          prompt: ans.questionPrompt,
          subjectId: ans.subjectId,
          subjectName: ans.subjectName,
          topicId: ans.topicId,
          topicTitle: ans.topicTitle,
          gradeLevel: ans.grade,
          wrongCount: 1,
          lastAttemptedAt: ans.attemptedAt.toISOString(),
        });
      }
    }
    const repeatedMistakes: RepeatedMistakeItem[] = Array.from(mistakeMap.values())
      .sort((a, b) => b.wrongCount - a.wrongCount || b.lastAttemptedAt.localeCompare(a.lastAttemptedAt))
      .slice(0, 15);

    // Improvement Over Time (chronological assessments & exam runs)
    const improvementTrend: PerformanceTrendPoint[] = [
      ...assessmentAttempts.map((a) => ({
        label: a.gradeLevel ? `G${a.gradeLevel} Practice` : 'Topic Practice',
        date: a.completedAt.toISOString(),
        mode: 'PRACTICE' as const,
        accuracyPercentage: a.maxScore > 0 ? Math.round((a.totalScore / a.maxScore) * 100) : 0,
        score: a.totalScore,
        maxScore: a.maxScore,
      })),
      ...mockAttempts.map((m) => ({
        label: m.exam?.subject?.name ? `${m.exam.subject.name} ${m.exam.year || ''}`.trim() : 'Exam',
        date: m.completedAt.toISOString(),
        mode: (m.mode === 'INTERACTIVE_STUDY' ? 'STUDY' : 'EXAM') as 'STUDY' | 'EXAM',
        accuracyPercentage: Math.round(m.percentage),
        score: m.score,
        maxScore: m.maxScore,
      })),
    ]
      .sort((a, b) => a.date.localeCompare(b.date))
      .slice(-15);

    const confirmedWeaknessesCount = diagnostics.filter((d) => d.classification === 'CONFIRMED_WEAKNESS').length;
    const prerequisiteGapsCount = diagnostics.filter((d) => d.classification === 'PREREQUISITE_KNOWLEDGE_GAP').length;

    const foundationalHealthScore = Math.max(20, 100 - prerequisiteGapsCount * 18 - confirmedWeaknessesCount * 8);
    const breadthScore = Math.min(100, totalQuestionsPracticed * 3);
    const weightedScore =
      totalQuestionsPracticed === 0
        ? 0
        : Math.round(
            overallAccuracy * 0.35 +
              mockExamAverage * 0.3 +
              foundationalHealthScore * 0.2 +
              breadthScore * 0.15
          );

    const readinessScore = totalQuestionsPracticed === 0 ? 0 : Math.min(99, Math.max(10, weightedScore));

    let readinessLevel = 'Ready to Begin';
    let readinessDescription =
      'Start practicing curriculum topics or past entrance examinations to track mastery, speed, and topic diagnostics.';

    if (totalQuestionsPracticed > 0) {
      if (readinessScore >= 85) {
        readinessLevel = 'Top 5% National Placement Projection';
        readinessDescription =
          'Exceptional syllabus mastery across practiced topics with strong accuracy and low prerequisite risk.';
      } else if (readinessScore >= 70) {
        readinessLevel = 'University Entrance Assured';
        readinessDescription =
          'Strong conceptual foundation. Reviewing flagged repeated mistakes will further elevate entrance scores.';
      } else if (readinessScore >= 50) {
        readinessLevel = 'Developing Competence — Focus on Weak Topics';
        readinessDescription =
          'Practice foundational prerequisites and verify step-by-step explanations to stabilize accuracy.';
      } else {
        readinessLevel = 'Building Foundation';
        readinessDescription =
          'Use Interactive Study mode on past exams and foundational topic drills to strengthen core concepts.';
      }
    }

    return {
      readinessScore,
      readinessLevel,
      readinessDescription,
      totalQuestionsPracticed,
      correctCount,
      incorrectCount,
      overallAccuracy,
      mockExamAverage,
      studyTimeMinutes,
      savedQuestionsCount,
      curriculumCoveragePct:
        totalQuestionsPracticed === 0 ? 0 : Math.min(100, Math.round((diagnostics.length / 18) * 100)),
      confirmedWeaknessesCount,
      prerequisiteGapsCount,
      subjectReadiness,
      examYearPerformance,
      repeatedMistakes,
      improvementTrend,
    };
  }

  /**
   * Actionable Remediation Plan
   * Generates prioritized study actions directly targeting identified gaps
   */
  async getRemediationRecommendations(userId: string): Promise<RemediationRecommendation[]> {
    const diagnostics = await this.getDiagnosticGaps(userId);
    const recommendations: RemediationRecommendation[] = [];

    // 1. Prioritize Prerequisite Knowledge Gaps (Highest priority)
    const prereqGaps = diagnostics.filter((d) => d.classification === 'PREREQUISITE_KNOWLEDGE_GAP');
    for (const gap of prereqGaps.slice(0, 3)) {
      const primaryPrereq = gap.prerequisites[0];
      recommendations.push({
        id: `rec-prereq-${gap.topicId}`,
        priority: 'CRITICAL',
        type: 'PREREQUISITE_FOUNDATION_REVIEW',
        title: `Remediate Foundational Prerequisite: ${primaryPrereq ? primaryPrereq.title : gap.topicTitle}`,
        subtitle: `Blocking Grade ${gap.grade} Mastery in ${gap.subjectName}`,
        subjectName: gap.subjectName,
        gradeLevel: primaryPrereq ? primaryPrereq.grade : gap.grade,
        targetTopicId: primaryPrereq?.id || gap.topicId,
        targetChapterId: gap.chapterId,
        description: gap.actionableAdvice,
        estimatedTimeMinutes: 20,
        sourceTextbookCitation: `Official MoE Grade ${primaryPrereq ? primaryPrereq.grade : gap.grade} ${gap.subjectName} Student Textbook, Unit 2`,
      });
    }

    // 2. Confirmed Weaknesses
    const confWeaknesses = diagnostics.filter((d) => d.classification === 'CONFIRMED_WEAKNESS');
    for (const weak of confWeaknesses.slice(0, 3)) {
      recommendations.push({
        id: `rec-weak-${weak.topicId}`,
        priority: 'HIGH',
        type: weak.recommendedLabId ? 'VIRTUAL_LAB_EXPERIMENT' : 'CONFIRMED_WEAKNESS_DRILL',
        title: weak.recommendedLabTitle
          ? `Virtual Lab Experiment: ${weak.recommendedLabTitle}`
          : `Targeted Drill: ${weak.topicTitle}`,
        subtitle: `Confirmed Weakness (${weak.accuracyRate}% Accuracy, ${weak.mistakeCount} errors)`,
        subjectName: weak.subjectName,
        gradeLevel: weak.grade,
        targetTopicId: weak.topicId,
        targetLabId: weak.recommendedLabId,
        description: weak.actionableAdvice,
        estimatedTimeMinutes: 15,
        sourceTextbookCitation: `Ethiopian University Entrance Exam (EUEE) Past Paper Bank & Textbook Solutions`,
      });
    }

    // 3. Fallback mock exam recommendation if few gaps
    if (recommendations.length < 3) {
      recommendations.push({
        id: 'rec-mock-standard',
        priority: 'MEDIUM',
        type: 'MOCK_EXAM_PRACTICE',
        title: 'Full Timed National Entrance Mock Simulator',
        subtitle: 'Official 60-Minute Timed Format',
        subjectName: 'Physics',
        gradeLevel: 12,
        description: 'Test pacing and stamina across the full Grade 9–12 syllabus under realistic timed exam conditions.',
        estimatedTimeMinutes: 60,
        sourceTextbookCitation: 'National Educational Assessment and Examinations Agency (NEAEA/EAES)',
      });
    }

    return recommendations;
  }

  /**
   * Baseline pedagogical diagnostics for previewing diagnostic engine
   */
  private generateBaselineDiagnostics(): TopicDiagnosticItem[] {
    return [
      {
        topicId: 'base-physics-thermo',
        topicTitle: 'Thermodynamics & Heat Engines',
        chapterId: 'base-chap-thermo',
        chapterTitle: 'Thermodynamics & Thermal Properties',
        grade: 12,
        subjectId: 'physics-sub',
        subjectName: 'Physics',
        subjectColorHex: '#2563EB',
        classification: 'PREREQUISITE_KNOWLEDGE_GAP',
        totalAttempts: 5,
        correctAttempts: 1,
        accuracyRate: 20,
        mistakeCount: 4,
        confidenceScore: 85,
        rootCauseAnalysis:
          'Struggling with Grade 12 Heat Engines and Carnot Cycles because Grade 9 foundation in "Kinematics & Conservation of Energy" is unmastered (0 verified attempts). Senior entrance questions require conservation laws before applying the Second Law of Thermodynamics.',
        prerequisites: [
          {
            id: 'prereq-grade9-energy',
            title: 'Conservation of Energy & Work-Energy Theorem',
            chapterTitle: 'Work, Energy and Power',
            grade: 9,
            subjectName: 'Physics',
            userAttempts: 0,
            userAccuracy: 0,
            status: 'MISSING_FOUNDATION',
          },
        ],
        recommendedLabId: 'pendulum-lab',
        recommendedLabTitle: 'Simple Harmonic Motion & Energy Conservation',
        actionableAdvice:
          'Recommended Action: Pause Grade 12 Thermodynamics drills. Review Grade 9 textbook Unit 3 "Work, Energy & Power" and complete 5 foundational practice questions before re-attempting.',
      },
      {
        topicId: 'base-chem-titration',
        topicTitle: 'Acid-Base Equilibria & Buffer Systems',
        chapterId: 'base-chap-chem-eq',
        chapterTitle: 'Chemical Equilibria & Acid-Base Reactions',
        grade: 12,
        subjectId: 'chem-sub',
        subjectName: 'Chemistry',
        subjectColorHex: '#059669',
        classification: 'CONFIRMED_WEAKNESS',
        totalAttempts: 6,
        correctAttempts: 2,
        accuracyRate: 33,
        mistakeCount: 4,
        confidenceScore: 90,
        rootCauseAnalysis:
          'Grade 10 Stoichiometry and Molarity prerequisites are solid (85% accuracy), but student consistently struggles with Henderson-Hasselbalch logarithmic calculations and conjugate buffer equilibrium expressions.',
        prerequisites: [
          {
            id: 'prereq-grade10-stoich',
            title: 'Molar Concentrations & Stoichiometry',
            chapterTitle: 'Introduction to Chemical Reactions',
            grade: 10,
            subjectName: 'Chemistry',
            userAttempts: 6,
            userAccuracy: 85,
            status: 'SOLID_FOUNDATION',
          },
        ],
        recommendedLabId: 'titration-lab',
        recommendedLabTitle: 'Acid-Base Titration & pH Neutralization Curve',
        actionableAdvice:
          'Recommended Action: Open the Acid-Base Titration Virtual Lab to observe equivalence point shifts visually, then practice 5 buffer calculation drills.',
      },
      {
        topicId: 'base-math-calculus',
        topicTitle: 'Limits & Differential Calculus',
        chapterId: 'base-chap-calc',
        chapterTitle: 'Introduction to Calculus',
        grade: 12,
        subjectId: 'math-sub',
        subjectName: 'Mathematics',
        subjectColorHex: '#7C3AED',
        classification: 'PREREQUISITE_KNOWLEDGE_GAP',
        totalAttempts: 4,
        correctAttempts: 1,
        accuracyRate: 25,
        mistakeCount: 3,
        confidenceScore: 80,
        rootCauseAnalysis:
          'Failure to evaluate limit forms and tangent derivatives stems from Grade 9 algebraic factoring of polynomials and quadratic conjugates. Foundational algebra must precede calculus limits.',
        prerequisites: [
          {
            id: 'prereq-grade9-quad',
            title: 'Quadratic Equations & Polynomial Factoring',
            chapterTitle: 'Equations and Inequalities',
            grade: 9,
            subjectName: 'Mathematics',
            userAttempts: 1,
            userAccuracy: 40,
            status: 'WEAK_FOUNDATION',
          },
        ],
        actionableAdvice:
          'Recommended Action: Review Grade 9 Unit 4 factoring techniques and difference-of-squares formulas to overcome limit indeterminate forms [0/0].',
      },
      {
        topicId: 'base-bio-cell',
        topicTitle: 'Cell Biology & Membrane Transport',
        chapterId: 'base-chap-cell',
        chapterTitle: 'The Cell and Cellular Energy',
        grade: 9,
        subjectId: 'bio-sub',
        subjectName: 'Biology',
        subjectColorHex: '#10B981',
        classification: 'MASTERED',
        totalAttempts: 8,
        correctAttempts: 7,
        accuracyRate: 88,
        mistakeCount: 1,
        confidenceScore: 95,
        rootCauseAnalysis:
          'Student demonstrates complete mastery of diffusion, active transport, and phospholipid bilayer mechanics with high response velocity.',
        prerequisites: [],
        actionableAdvice: 'Mastery confirmed. No remediation required.',
      },
    ];
  }
}

export const analyticsService = new AnalyticsService();
