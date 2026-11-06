// CLI Script: Generate Curriculum & Entrance-Exam Grounded AI Questions
// Usage: npm run generate:questions [--subject=Physics] [--grade=11] [--count=3] [--auto-approve]

import { prisma } from '../config/prisma.js';
import { aiQuestionGeneratorService } from '../modules/ai/aiQuestionGenerator.service.js';
import { DifficultyLevel } from '@prisma/client';

async function main() {
  console.log('🤖 Eduvanta AI Question Generator Pipeline');
  console.log('============================================');

  // Parse CLI args
  const args = process.argv.slice(2);
  const subjectArg = args.find((a) => a.startsWith('--subject='))?.split('=')[1] || 'Physics';
  const gradeArg = parseInt(args.find((a) => a.startsWith('--grade='))?.split('=')[1] || '11', 10);
  const countArg = parseInt(args.find((a) => a.startsWith('--count='))?.split('=')[1] || '3', 10);
  const autoApprove = args.includes('--auto-approve');

  console.log(`Target: Grade ${gradeArg} ${subjectArg}`);
  console.log(`Count per topic: ${countArg}`);
  console.log(`Auto-Approve: ${autoApprove ? 'YES (Live for students)' : 'NO (Status: PENDING_REVIEW for owner audit)'}`);

  // Find subject and topics
  const subject = await prisma.subject.findFirst({
    where: {
      name: { contains: subjectArg, mode: 'insensitive' },
      grade: { level: gradeArg },
    },
    include: {
      chapters: {
        include: {
          topics: true,
        },
      },
    },
  });

  if (!subject) {
    console.error(`❌ Subject '${subjectArg}' for Grade ${gradeArg} not found in database.`);
    process.exit(1);
  }

  const allTopics = subject.chapters.flatMap((c) => c.topics);
  console.log(`Found ${allTopics.length} topics in ${subject.name} (Grade ${gradeArg}).`);

  if (allTopics.length === 0) {
    console.error(`❌ No topics available in subject ${subject.name}.`);
    process.exit(1);
  }

  // Generate questions for the first topic (or multiple if configured)
  const targetTopic = allTopics[0];
  console.log(`\nGenerating ${countArg} questions for topic: "${targetTopic.title}"...`);

  const result = await aiQuestionGeneratorService.generateQuestionsForTopic({
    topicId: targetTopic.id,
    count: countArg,
    autoApprove,
    reviewerName: autoApprove ? 'Eduvanta Curriculum Team' : undefined,
  });

  console.log(`\n✅ Successfully generated ${result.countGenerated} questions!`);
  console.log(`Approval Status: ${result.approvalStatus}`);
  console.log(`Is Live For Students: ${result.isLiveForStudents ? 'YES' : 'NO (Awaiting Owner Approval)'}\n`);

  for (let i = 0; i < result.questions.length; i++) {
    const q = result.questions[i];
    console.log(`--- Question ${i + 1} [${q.difficulty}] ---`);
    console.log(`Prompt: ${q.prompt}`);
    console.log(`Objective: ${q.learningObjective}`);
    console.log(`Source: ${q.sourceDocument}`);
    console.log(`Options:`);
    for (const opt of q.options) {
      console.log(`  [${opt.label}] ${opt.text} ${opt.isCorrect ? '✅ (Correct)' : ''}`);
    }
    console.log(`Explanation:\n${q.explanation}\n`);
  }

  await prisma.$disconnect();
}

main().catch(async (e) => {
  console.error('Error during AI question generation:', e);
  await prisma.$disconnect();
  process.exit(1);
});
