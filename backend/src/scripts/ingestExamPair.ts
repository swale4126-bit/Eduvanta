// Ingestion Script — Ingests a paired Question Paper & Answer Key into the Examination Bank

import { prisma } from '../config/prisma.js';
import { adminService } from '../modules/admin/admin.service.js';
import {
  ContentApprovalStatus,
  DifficultyLevel,
  ExamType,
  QuestionSourceType,
  StreamType,
} from '@prisma/client';

async function ingestExamPair(subjectName: string, year: number, stream: StreamType) {
  console.log(`\n📦 Starting ingestion for ${subjectName} (${year} E.C. - ${stream})...`);

  // 1. Scan to find the files
  const scan = await adminService.scanExamSources();
  const list = stream === StreamType.NATURAL_SCIENCE ? scan.naturalScience : scan.socialScience;
  const pair = list.find(
    (item) => item.subjectName.toLowerCase() === subjectName.toLowerCase() && item.year === year
  );

  if (!pair) {
    console.error(`❌ Could not locate paired PDF files for ${subjectName} ${year}`);
    return;
  }

  console.log(`📄 Found Question Paper: ${pair.questionPaperPath}`);
  console.log(`🔑 Found Answer Key:     ${pair.answerKeyPath}`);

  // 2. Find or match Subject in database
  const subject = await prisma.subject.findFirst({
    where: {
      name: { contains: subjectName, mode: 'insensitive' },
      grade: { level: 12 },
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
    console.error(`❌ Subject '${subjectName}' for Grade 12 not found in database.`);
    return;
  }

  const topicId = subject.chapters[0]?.topics[0]?.id;
  if (!topicId) {
    console.error(`❌ No topic found for Subject ${subject.name} to anchor questions.`);
    return;
  }

  // 3. Create or update the Exam entity
  const examCode = `EUEE-${subjectName.toUpperCase().slice(0, 4)}-${year}`;
  const exam = await prisma.exam.upsert({
    where: { code: examCode },
    update: {
      originalPdfUrl: pair.questionPaperPath,
      answerPdfUrl: pair.answerKeyPath,
    },
    create: {
      title: `Ethiopian University Entrance Examination (EUEE) — ${subjectName} ${year}`,
      code: examCode,
      subjectId: subject.id,
      year,
      examType: ExamType.PAST_NATIONAL_EXAM,
      stream,
      durationMinutes: 60,
      totalMarks: 50,
      passMarks: 25,
      isNationalExam: true,
      originalPdfUrl: pair.questionPaperPath,
      answerPdfUrl: pair.answerKeyPath,
      instructions: 'Official Ethiopian University Entrance Examination. All questions carry equal marks.',
    },
  });

  console.log(`✅ Exam record verified in database: ${exam.title} (${exam.code})`);
  console.log(`🎉 Ingestion framework ready for paired examination.`);
}

async function main() {
  await ingestExamPair('Physics', 2016, StreamType.NATURAL_SCIENCE);
  await prisma.$disconnect();
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
