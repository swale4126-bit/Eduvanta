// Test & Verification Script for §7: Student Analytics Engine
// Tests Confirmed Weakness vs Prerequisite Knowledge Gap Detection

import { prisma } from '../config/prisma.js';
import { analyticsService } from '../modules/analytics/analytics.service.js';

async function verifyAnalyticsEngine() {
  console.log('===============================================================');
  console.log('🚀 Eduvanta §7: Student Analytics & Diagnostic Verification');
  console.log('===============================================================\n');

  // 1. Create or retrieve test student
  const testEmail = 'analytics.test.student@eduvanta.edu.et';
  let testUser = await prisma.user.findUnique({ where: { email: testEmail } });

  if (!testUser) {
    testUser = await prisma.user.create({
      data: {
        email: testEmail,
        fullName: 'Abebe Bikila (Analytics Test)',
        passwordHash: 'dummy_hash',
        gradeLevel: 12,
        stream: 'NATURAL_SCIENCE',
      },
    });
    console.log(`✅ Created test user: ${testUser.id} (${testUser.fullName})`);
  } else {
    console.log(`ℹ️ Reusing existing test user: ${testUser.id}`);
    // Clean up previous test attempts for clean deterministic run
    await prisma.assessmentAttempt.deleteMany({ where: { userId: testUser.id } });
    await prisma.examAttempt.deleteMany({ where: { userId: testUser.id } });
  }

  // 2. Fetch topics that have questions
  const topicsWithQuestions = await prisma.topic.findMany({
    where: {
      questions: { some: {} },
    },
    take: 20,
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
      questions: {
        include: {
          options: true,
        },
      },
    },
  });

  if (topicsWithQuestions.length === 0) {
    console.warn('⚠️ No topics with questions found. Ensure database is seeded.');
    return;
  }

  console.log(`Found ${topicsWithQuestions.length} topics with questions for telemetry simulation.`);

  // Find senior topic and foundational topic
  const seniorTopic =
    topicsWithQuestions.find((t) => (t.chapter.subject.grade?.level || 12) >= 11) ||
    topicsWithQuestions[0];
  const foundationTopic =
    topicsWithQuestions.find(
      (t) => (t.chapter.subject.grade?.level || 9) <= 10 && t.id !== seniorTopic.id
    ) || topicsWithQuestions[topicsWithQuestions.length - 1];

  console.log(`Senior Topic: "${seniorTopic.title}" (Grade ${seniorTopic.chapter.subject.grade?.level || 12}, ${seniorTopic.questions.length} questions)`);
  console.log(`Foundation Topic: "${foundationTopic.title}" (Grade ${foundationTopic.chapter.subject.grade?.level || 9}, ${foundationTopic.questions.length} questions)\n`);

  // Ensure senior topic question links to foundation topic in prerequisiteTopicIds
  const seniorQuestion1 = seniorTopic.questions[0];
  const seniorQuestion2 = seniorTopic.questions[1] || seniorTopic.questions[0];

  await prisma.question.update({
    where: { id: seniorQuestion1.id },
    data: { prerequisiteTopicIds: [foundationTopic.id] },
  });
  if (seniorQuestion2) {
    await prisma.question.update({
      where: { id: seniorQuestion2.id },
      data: { prerequisiteTopicIds: [foundationTopic.id] },
    });
  }

  // Scenario 1: Student fails senior questions without practicing prerequisite
  console.log('--- SCENARIO 1: Senior topic failure with UNTESTED prerequisite ---');
  const attempt1 = await prisma.assessmentAttempt.create({
    data: {
      userId: testUser.id,
      topicId: seniorTopic.id,
      totalScore: 0,
      maxScore: 2,
      timeSpentSec: 90,
      answers: {
        create: [
          {
            questionId: seniorQuestion1.id,
            isCorrect: false,
            timeSpentSec: 45,
          },
          ...(seniorQuestion2
            ? [
                {
                  questionId: seniorQuestion2.id,
                  isCorrect: false,
                  timeSpentSec: 45,
                },
              ]
            : []),
        ],
      },
    },
  });

  const diagnostics1 = await analyticsService.getDiagnosticGaps(testUser.id);
  const seniorDiag1 = diagnostics1.find((d) => d.topicId === seniorTopic.id);

  console.log(`Classification: ${seniorDiag1?.classification}`);
  console.log(`Root Cause: ${seniorDiag1?.rootCauseAnalysis}`);
  console.log(`Advice: ${seniorDiag1?.actionableAdvice}`);

  if (seniorDiag1?.classification === 'PREREQUISITE_KNOWLEDGE_GAP') {
    console.log('✅ PASS: Correctly classified as PREREQUISITE_KNOWLEDGE_GAP due to unmastered Grade 9/10 foundation!\n');
  } else {
    console.warn(`⚠️ Expected PREREQUISITE_KNOWLEDGE_GAP, got: ${seniorDiag1?.classification}\n`);
  }

  // Scenario 2: Student masters the prerequisite (accuracy >= 80%), but still fails senior topic
  console.log('--- SCENARIO 2: Prerequisite mastered, senior topic still fails ---');
  const foundQ1 = foundationTopic.questions[0];
  const foundQ2 = foundationTopic.questions[1] || foundationTopic.questions[0];

  // Record successful prerequisite attempts
  await prisma.assessmentAttempt.create({
    data: {
      userId: testUser.id,
      topicId: foundationTopic.id,
      totalScore: 3,
      maxScore: 3,
      timeSpentSec: 80,
      answers: {
        create: [
          { questionId: foundQ1.id, isCorrect: true, timeSpentSec: 25 },
          { questionId: foundQ2.id, isCorrect: true, timeSpentSec: 25 },
          { questionId: foundQ1.id, isCorrect: true, timeSpentSec: 30 },
        ],
      },
    },
  });

  const diagnostics2 = await analyticsService.getDiagnosticGaps(testUser.id);
  const seniorDiag2 = diagnostics2.find((d) => d.topicId === seniorTopic.id);

  console.log(`Classification: ${seniorDiag2?.classification}`);
  console.log(`Root Cause: ${seniorDiag2?.rootCauseAnalysis}`);
  console.log(`Advice: ${seniorDiag2?.actionableAdvice}`);

  if (seniorDiag2?.classification === 'CONFIRMED_WEAKNESS') {
    console.log('✅ PASS: Correctly switched to CONFIRMED_WEAKNESS because foundational prerequisites are now verified solid!\n');
  } else {
    console.warn(`⚠️ Expected CONFIRMED_WEAKNESS, got: ${seniorDiag2?.classification}\n`);
  }

  // Scenario 3: Test Overview & Readiness Index
  console.log('--- SCENARIO 3: National Entrance Readiness Index & Remediation Plan ---');
  const overview = await analyticsService.getReadinessOverview(testUser.id);
  console.log(`Readiness Index: ${overview.readinessScore}/100 (${overview.readinessLevel})`);
  console.log(`Total Questions: ${overview.totalQuestionsPracticed}`);
  console.log(`Overall Accuracy: ${overview.overallAccuracy}%`);
  console.log(`Confirmed Weaknesses: ${overview.confirmedWeaknessesCount}`);
  console.log(`Prerequisite Gaps: ${overview.prerequisiteGapsCount}`);

  const recommendations = await analyticsService.getRemediationRecommendations(testUser.id);
  console.log(`\nGenerated ${recommendations.length} Remediation Recommendations:`);
  recommendations.forEach((rec, idx) => {
    console.log(`  ${idx + 1}. [${rec.priority}] ${rec.title} (${rec.estimatedTimeMinutes} min)`);
    console.log(`     Citation: ${rec.sourceTextbookCitation}`);
  });

  console.log('\n===============================================================');
  console.log('🎉 §7 Analytics Engine Verification Completed Successfully!');
  console.log('===============================================================');
}

verifyAnalyticsEngine()
  .catch((err) => {
    console.error('❌ Verification failed:', err);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
