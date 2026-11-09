import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function run() {
  const exams = await prisma.exam.findMany({
    include: {
      subject: {
        include: { grade: true }
      },
      _count: {
        select: { examQuestions: true }
      }
    }
  });

  console.log(`Found ${exams.length} existing exams:`);
  exams.forEach(e => {
    console.log(`[${e.code}] ${e.title} | Subject: ${e.subject.name} (Grade ${e.subject.grade.level}) | Questions: ${e._count.examQuestions} | PDF: ${e.originalPdfUrl ? 'YES' : 'NO'}`);
  });
}

run()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
