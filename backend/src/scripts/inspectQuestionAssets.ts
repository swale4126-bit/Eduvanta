import { prisma } from '../config/prisma.js';

async function main() {
  const prompts = [
    'oxidoreductase',
    'genetic composition that determines',
    'Consider the following reaction: N 2 (g) + O 2 (g) = 2NO(g)',
    'In a kinetic experiment, a student placed crystals of iodine',
  ];

  for (const p of prompts) {
    const qs = await prisma.question.findMany({
      where: { prompt: { contains: p } },
      select: {
        id: true,
        questionNumber: true,
        prompt: true,
        imageUrl: true,
        diagramAssetsJson: true,
        explanation: true,
        stepByStepExplanation: true,
        reviewFlagReason: true,
      },
      take: 2,
    });
    console.log(`\n================ MATCH FOR: "${p}" (${qs.length} found) ================`);
    for (const q of qs) {
      console.log('ID:', q.id);
      console.log('Prompt:', q.prompt.slice(0, 100));
      console.log('reviewFlagReason:', q.reviewFlagReason);
      console.log('diagramAssetsJson:', JSON.stringify(q.diagramAssetsJson, null, 2));
      console.log('explanation:', q.explanation?.slice(0, 200));
      console.log('stepByStepExplanation:', q.stepByStepExplanation?.slice(0, 200));
    }
  }
}

main().finally(async () => {
  await prisma.$disconnect();
});
