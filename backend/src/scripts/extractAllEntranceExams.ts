// Batch Extractor Script — Processes ALL Past National Entrance Exam PDF Pairs (§4)
// Preserves original PDFs intact, extracts questions/options/answers/explanations/diagrams,
// aligns QP <-> Answer Key, flags uncertain items cleanly, and builds verified Full Mock Simulators.

import { ContentApprovalStatus, ExamType, QuestionSourceType, StreamType } from '@prisma/client';
import { prisma } from '../config/prisma.js';
import { examExtractorService, ExamExtractionReport } from '../modules/admin/examExtractor.service.js';
import { pdfRendererService } from '../modules/admin/pdfRenderer.service.js';

async function buildVerifiedMockSimulators() {
  console.log('\n🧪 Building Verified Full Mock Exam Simulators from EUEE Question Bank...');
  const simulatorDefs = [
    {
      code: 'MOCK-PHY-2018-FULL',
      title: 'Full Timed Simulator — Grade 12 Physics Entrance Prep',
      subjectCode: 'PHY-NAT',
      stream: StreamType.NATURAL_SCIENCE,
      durationMinutes: 120,
      targetCount: 50,
    },
    {
      code: 'MOCK-CHEM-2018-FULL',
      title: 'Full Timed Simulator — Grade 12 Chemistry Entrance Prep',
      subjectCode: 'CHEM-NAT',
      stream: StreamType.NATURAL_SCIENCE,
      durationMinutes: 120,
      targetCount: 60,
    },
    {
      code: 'MOCK-HIST-2018-FULL',
      title: 'Full Timed Simulator — Grade 12 History Entrance Prep',
      subjectCode: 'HIST-SOC',
      stream: StreamType.SOCIAL_SCIENCE,
      durationMinutes: 120,
      targetCount: 60,
    },
    {
      code: 'MOCK-GEO-2018-FULL',
      title: 'Full Timed Simulator — Grade 12 Geography Entrance Prep',
      subjectCode: 'GEO-SOC',
      stream: StreamType.SOCIAL_SCIENCE,
      durationMinutes: 120,
      targetCount: 60,
    },
  ];

  for (const def of simulatorDefs) {
    const subject = await prisma.subject.findFirst({
      where: { code: def.subjectCode, grade: { level: 12 } },
    });
    if (!subject) continue;

    const verifiedQuestions = await prisma.question.findMany({
      where: {
        sourceType: QuestionSourceType.PAST_ENTRANCE_EXAM,
        approvalStatus: ContentApprovalStatus.VERIFIED_APPROVED,
        topic: { chapter: { subjectId: subject.id } },
      },
      orderBy: [{ examYear: 'desc' }, { questionNumber: 'asc' }],
      take: def.targetCount,
      select: { id: true },
    });

    if (verifiedQuestions.length < 15) continue;

    const exam = await prisma.exam.upsert({
      where: { code: def.code },
      update: {
        title: def.title,
        durationMinutes: def.durationMinutes,
        totalMarks: verifiedQuestions.length,
        passMarks: Math.ceil(verifiedQuestions.length * 0.5),
        extractionStatus: 'COMPLETED',
        totalOriginalQuestions: verifiedQuestions.length,
        verifiedCount: verifiedQuestions.length,
        flaggedCount: 0,
        isPublished: true,
      },
      create: {
        code: def.code,
        title: def.title,
        subjectId: subject.id,
        year: 2018,
        examType: ExamType.FULL_MOCK_SIMULATOR,
        stream: def.stream,
        durationMinutes: def.durationMinutes,
        totalMarks: verifiedQuestions.length,
        passMarks: Math.ceil(verifiedQuestions.length * 0.5),
        isNationalExam: true,
        isPublished: true,
        extractionStatus: 'COMPLETED',
        totalOriginalQuestions: verifiedQuestions.length,
        verifiedCount: verifiedQuestions.length,
        flaggedCount: 0,
        instructions:
          'Strict Timed University Entrance Simulator assembled exclusively from verified official Ethiopian EUEE items. Explanations unlock after final submission.',
      },
    });

    await prisma.examQuestion.deleteMany({ where: { examId: exam.id } });
    await prisma.examQuestion.createMany({
      data: verifiedQuestions.map((q, idx) => ({
        examId: exam.id,
        questionId: q.id,
        orderIndex: idx + 1,
        marks: 1,
      })),
    });
    console.log(`   ✅ ${def.code}: ${verifiedQuestions.length} verified questions (${def.stream})`);
  }
}

async function main() {
  const onlyMissing = process.argv.includes('--only-pending');

  console.log('==================================================================');
  console.log('🏛️  EDUVANTA FULL PAST ENTRANCE EXAM PDF EXTRACTION & ALIGNMENT (§4)');
  console.log('==================================================================');

  const exams = await prisma.exam.findMany({
    where: {
      examType: ExamType.PAST_NATIONAL_EXAM,
      ...(onlyMissing ? { extractionStatus: { in: ['PENDING', 'FAILED'] } } : {}),
    },
    orderBy: [{ year: 'desc' }, { code: 'asc' }],
    select: { id: true, code: true, title: true },
  });

  console.log(`Queued ${exams.length} Past National Entrance Examinations...\n`);

  const reports: ExamExtractionReport[] = [];
  const failures: Array<{ code: string; error: string }> = [];

  for (let i = 0; i < exams.length; i++) {
    const e = exams[i];
    const t0 = Date.now();
    try {
      const report = await examExtractorService.extractAndAlignExam(e.id);
      reports.push(report);
      const sec = ((Date.now() - t0) / 1000).toFixed(1);
      console.log(
        `[${String(i + 1).padStart(2, '0')}/${exams.length}] ${report.code.padEnd(32)} | decl=${String(report.declaredQuestions).padStart(3)} saved=${String(report.savedCount).padStart(3)} | verified=${String(report.verifiedCount).padStart(3)} flagged=${String(report.flaggedCount).padStart(2)} | crops=${String(report.visualCropsGenerated).padStart(3)} | ${report.extractionStatus} (${sec}s)`
      );
    } catch (err: any) {
      failures.push({ code: e.code, error: err?.message || String(err) });
      console.error(`[${i + 1}/${exams.length}] ❌ ${e.code}: ${err?.message || err}`);
    }
  }

  await buildVerifiedMockSimulators();

  const totals = reports.reduce(
    (acc, r) => ({
      declared: acc.declared + r.declaredQuestions,
      saved: acc.saved + r.savedCount,
      verified: acc.verified + r.verifiedCount,
      flagged: acc.flagged + r.flaggedCount,
      crops: acc.crops + r.visualCropsGenerated,
    }),
    { declared: 0, saved: 0, verified: 0, flagged: 0, crops: 0 }
  );

  console.log('\n==================================================================');
  console.log(`✅ Extracted ${reports.length}/${exams.length} exams cleanly (${failures.length} errors)`);
  console.log(`   Total Declared Qs : ${totals.declared}`);
  console.log(`   Total Saved Qs    : ${totals.saved}`);
  console.log(`   Verified Questions: ${totals.verified}`);
  console.log(`   Flagged For Review: ${totals.flagged}`);
  console.log(`   Diagram/Math Crops: ${totals.crops}`);
  console.log('==================================================================');

  if (failures.length > 0) {
    console.log('Failed Exams:', failures);
  }
}

main()
  .catch((err) => {
    console.error('❌ Extraction batch fatal error:', err);
    process.exit(1);
  })
  .finally(async () => {
    await pdfRendererService.close();
    await prisma.$disconnect();
    process.exit(0);
  });
