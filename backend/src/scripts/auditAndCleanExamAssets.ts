import { prisma } from '../config/prisma.js';

async function main() {
  const allQs = await prisma.question.findMany({
    where: {
      diagramAssetsJson: { not: null as any },
    },
    select: {
      id: true,
      diagramAssetsJson: true,
    },
  });

  const roleCounts: Record<string, number> = {};
  for (const q of allQs) {
    const assets = q.diagramAssetsJson as Array<{ role?: string; caption?: string; url?: string }>;
    if (Array.isArray(assets)) {
      for (const a of assets) {
        const role = a.role || 'undefined';
        roleCounts[role] = (roleCounts[role] || 0) + 1;
      }
    }
  }

  console.log('Total questions with diagramAssetsJson:', allQs.length);
  console.log('Role counts:', roleCounts);

  // Check watermarked questions
  const watermarked = await prisma.question.findMany({
    where: {
      OR: [
        { explanation: { contains: 'temari' } },
        { explanation: { contains: 'MARKING KEY' } },
        { stepByStepExplanation: { contains: 'temari' } },
        { stepByStepExplanation: { contains: 'MARKING KEY' } },
      ],
    },
    select: {
      id: true,
      explanation: true,
    },
    take: 5,
  });

  console.log('Found watermarked samples:', watermarked.length);
  for (const w of watermarked) {
    console.log('--- SAMPLE ---');
    console.log(w.explanation);
  }
}

main().finally(async () => {
  await prisma.$disconnect();
});
