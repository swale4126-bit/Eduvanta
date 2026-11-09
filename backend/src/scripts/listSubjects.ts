import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function run() {
  const subjects = await prisma.subject.findMany({
    include: {
      grade: true,
      textbook: true,
      _count: {
        select: { chapters: true, exams: true }
      }
    },
    orderBy: [{ orderIndex: 'asc' }]
  });
  console.log(`Found ${subjects.length} subjects:`);
  subjects.forEach(s => {
    console.log(`[Grade ${s.grade.level}] [${s.stream}] ${s.name} (${s.code}) -> ID: ${s.id} | Chaps: ${s._count.chapters} | Exams: ${s._count.exams} | TB: ${s.textbook ? s.textbook.title : 'NONE'}`);
  });
}

run()
  .catch(console.error)
  .finally(() => prisma.$disconnect());
