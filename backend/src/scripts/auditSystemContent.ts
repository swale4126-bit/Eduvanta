import { prisma } from '../config/prisma.js';

async function audit() {
  console.log('====================================================');
  console.log('🔍 FULL SYSTEM CONTENT AUDIT FOR ALL GRADES & SUBJECTS');
  console.log('====================================================\n');

  const grades = await prisma.grade.findMany({
    orderBy: { level: 'asc' },
    include: {
      subjects: {
        include: {
          chapters: {
            include: {
              topics: {
                include: {
                  questions: true,
                  lessons: true,
                },
              },
            },
          },
        },
      },
    },
  });

  let grandTotalChapters = 0;
  let grandTotalTopics = 0;
  let grandTotalQuestions = 0;
  let grandTotalLessons = 0;

  for (const g of grades) {
    console.log(`\n=================== GRADE ${g.level} ===================`);
    for (const s of g.subjects) {
      let subjectTopics = 0;
      let subjectQuestions = 0;
      let subjectLessons = 0;

      for (const c of s.chapters) {
        subjectTopics += c.topics.length;
        for (const t of c.topics) {
          subjectQuestions += t.questions.length;
          subjectLessons += t.lessons.length;
        }
      }

      grandTotalChapters += s.chapters.length;
      grandTotalTopics += subjectTopics;
      grandTotalQuestions += subjectQuestions;
      grandTotalLessons += subjectLessons;

      console.log(
        `• ${s.name.padEnd(14)} (${s.code.padEnd(12)}): ${s.chapters.length} units, ${subjectTopics} topics, ${subjectLessons} lessons, ${subjectQuestions} questions`
      );
    }
  }

  const exams = await prisma.exam.findMany({
    include: { subject: true, examQuestions: true },
  });

  console.log(`\n=================== EXAMINATIONS (${exams.length}) ===================`);
  for (const e of exams) {
    console.log(`• [${e.examType}] ${e.title} (${e.code}) — ${e.examQuestions.length} questions`);
  }

  const labs = await prisma.virtualLab.findMany({
    include: { subject: true },
  });

  console.log(`\n=================== VIRTUAL LABS (${labs.length}) ===================`);
  for (const l of labs) {
    console.log(`• [${l.templateType}] ${l.title} (${l.subject.name})`);
  }

  console.log('\n=================== GRAND TOTALS ===================');
  console.log(`Total Chapters:  ${grandTotalChapters}`);
  console.log(`Total Topics:    ${grandTotalTopics}`);
  console.log(`Total Lessons:   ${grandTotalLessons}`);
  console.log(`Total Questions: ${grandTotalQuestions}`);
  console.log(`Total Exams:     ${exams.length}`);
  console.log(`Total Labs:      ${labs.length}`);
  console.log('====================================================\n');
}

audit()
  .catch((err) => console.error(err))
  .finally(() => prisma.$disconnect());
