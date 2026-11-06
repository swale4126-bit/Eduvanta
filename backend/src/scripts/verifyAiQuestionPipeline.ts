// Verification Script for Step 5: AI Question Generation & Review Pipeline

import { prisma } from '../config/prisma.js';
import { adminService } from '../modules/admin/admin.service.js';
import { practiceService } from '../modules/practice/practice.service.js';
import { QuestionSourceType, ContentApprovalStatus } from '@prisma/client';

async function verifyPipeline() {
  console.log('\n🧪 Testing Requirement §5: AI Question Generation & Review Pipeline...\n');

  // 1. Locate a topic
  const topic = await prisma.topic.findFirst({
    where: {
      chapter: {
        subject: {
          code: 'PHY-NAT',
          grade: { level: 12 },
        },
      },
    },
  });

  if (!topic) {
    throw new Error('Grade 12 Physics topic not found');
  }

  // 2. Query Pending Questions through Admin CMS
  console.log('1️⃣ Querying Pending AI Questions in Admin CMS...');
  const pendingData = await adminService.getPendingQuestions({
    sourceType: QuestionSourceType.AI_GENERATED,
    status: ContentApprovalStatus.PENDING_REVIEW,
  });

  console.log(`Found ${pendingData.total} AI-generated questions pending owner review.`);

  if (pendingData.questions.length === 0) {
    console.log('Generating sample AI question for testing...');
    await adminService.generateAiQuestions({
      topicId: topic.id,
      count: 1,
      autoApprove: false,
    });
  }

  const refreshedPending = await adminService.getPendingQuestions({
    sourceType: QuestionSourceType.AI_GENERATED,
    status: ContentApprovalStatus.PENDING_REVIEW,
  });

  const targetQuestion = refreshedPending.questions[0];
  console.log(`Target Question ID: ${targetQuestion.id}`);
  console.log(`Source Type: ${targetQuestion.sourceType}`);
  console.log(`Approval Status: ${targetQuestion.approvalStatus}`);
  console.log(`Prompt: ${targetQuestion.prompt.slice(0, 80)}...`);

  // 3. Verify Student Isolation: Check that PracticeService ignores unapproved question
  console.log('\n2️⃣ Verifying Student Isolation (Practice Mode)...');
  const studentQuestionsBefore = await practiceService.getQuestions({
    topicId: targetQuestion.topicId,
    sourceType: QuestionSourceType.AI_GENERATED,
  });

  const isExposedBefore = studentQuestionsBefore.some((q) => q.id === targetQuestion.id);
  console.log(`Is unapproved AI question visible to students? ${isExposedBefore ? '❌ CRITICAL LEAK!' : '✅ NO (Safely Quarantined)'}`);
  if (isExposedBefore) {
    throw new Error('Unapproved question was exposed to students!');
  }

  // 4. Owner Verification & Approval
  console.log('\n3️⃣ Executing Owner Review & Approval Pipeline...');
  const approvalResult = await adminService.batchApproveQuestions(
    [targetQuestion.id],
    'Prof. Tadesse (National Curriculum Committee)',
    'Verified scientifically sound and aligned with EUEE item specifications'
  );
  console.log(`Approved count: ${approvalResult.approvedCount}`);

  // 5. Verify Student Activation: Check that PracticeService now serves approved question
  console.log('\n4️⃣ Verifying Student Activation After Approval...');
  const studentQuestionsAfter = await practiceService.getQuestions({
    topicId: targetQuestion.topicId,
    sourceType: QuestionSourceType.AI_GENERATED,
  });

  const isExposedAfter = studentQuestionsAfter.some((q) => q.id === targetQuestion.id);
  console.log(`Is approved question now live for students? ${isExposedAfter ? '✅ YES (Published to Question Bank)' : '❌ NOT FOUND'}`);
  if (!isExposedAfter) {
    throw new Error('Approved question was not found in student question bank!');
  }

  console.log('\n🎉 Step 5 Verification Complete! AI Question Generation & Review Pipeline is 100% operational.');
}

verifyPipeline()
  .catch((err) => {
    console.error('❌ Verification failed:', err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
