import { prisma } from '../config/prisma.js';

function cleanExplanationText(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let text = raw;

  // Remove "E N D O F T H E M A R K I N G K E Y" or "END OF THE MARKING KEY" and everything after it
  const endKeyRegex = /(?:E\s*N\s*D\s*O\s*F\s*T\s*H\s*E\s*M\s*A\s*R\s*K\s*I\s*N\s*G\s*K\s*E\s*Y|END\s+OF\s+(?:THE\s+)?MARKING\s+KEY)[\s\S]*/i;
  text = text.replace(endKeyRegex, '');

  // Remove "Sit this paper online at temari.et..." and everything after
  const sitPaperRegex = /Sit\s+this\s+paper\s+online\s+at\s+temari\.et[\s\S]*/i;
  text = text.replace(sitPaperRegex, '');

  // Remove "More exam papers are at temari.et..." and everything after
  const morePapersRegex = /More\s+exam\s+papers\s+are\s+at\s+temari\.et[\s\S]*/i;
  text = text.replace(morePapersRegex, '');

  // Remove "Generated on Tikimt... Temari.et"
  const generatedRegex = /Generated\s+on\s+Tikimt[\s\S]*?(?:Temari\.et|$)/gi;
  text = text.replace(generatedRegex, '');

  // Remove any remaining stray temari.et mentions
  text = text.replace(/https?:\/\/[^\s]*temari\.et[^\s]*/gi, '');
  text = text.replace(/\btemari\.et\b/gi, '');

  // Trim whitespace
  text = text.trim();
  return text || null;
}

async function main() {
  console.log('--- Cleaning Explanations & Assets in Database ---');

  const questions = await prisma.question.findMany({
    select: {
      id: true,
      imageUrl: true,
      explanation: true,
      stepByStepExplanation: true,
      diagramAssetsJson: true,
    },
  });

  let explanationCleanedCount = 0;
  let stepDupRemovedCount = 0;
  let assetFilteredCount = 0;

  for (const q of questions) {
    const rawCleanedExp = cleanExplanationText(q.explanation);
    const cleanedExp = rawCleanedExp && rawCleanedExp.length > 0 ? rawCleanedExp : (q.explanation || 'Refer to verified curriculum answer key.');
    let cleanedStep = cleanExplanationText(q.stepByStepExplanation);

    // If stepByStepExplanation is identical to explanation, set to null to avoid duplication
    if (cleanedStep && cleanedExp && cleanedStep.trim() === cleanedExp.trim()) {
      cleanedStep = null;
      stepDupRemovedCount++;
    }

    const expChanged = cleanedExp !== q.explanation;
    const stepChanged = cleanedStep !== q.stepByStepExplanation;

    // Filter diagram assets:
    // Remove "question_sheet" (which duplicates question text) and "solution_sheet" (which leaks answers)
    // Only keep assets that are true diagrams/figures (if any)
    let assetsChanged = false;
    let newAssetsJson = q.diagramAssetsJson;
    if (Array.isArray(q.diagramAssetsJson)) {
      const filteredAssets = (q.diagramAssetsJson as any[]).filter((a) => {
        // Drop question_sheet (pure text crops that duplicate the question)
        if (a.role === 'question_sheet') return false;
        // Drop solution_sheet (answer key crops that leak "Answer: C")
        if (a.role === 'solution_sheet') return false;
        return true;
      });

      if (filteredAssets.length !== (q.diagramAssetsJson as any[]).length) {
        newAssetsJson = filteredAssets.length > 0 ? filteredAssets : null;
        assetsChanged = true;
        assetFilteredCount++;
      }
    }

    let imageChanged = false;
    let newImageUrl = q.imageUrl;
    // Clear whole-question paper scans or answer-sheet crops from imageUrl
    if (q.imageUrl && (
      q.imageUrl.includes('/qp_') ||
      q.imageUrl.includes('/ak_') ||
      q.imageUrl.includes('question_paper') ||
      q.imageUrl.includes('question_sheet') ||
      q.imageUrl.includes('solution_sheet') ||
      q.imageUrl.includes('/sol_')
    )) {
      newImageUrl = null;
      imageChanged = true;
    }

    if (expChanged || stepChanged || assetsChanged || imageChanged) {
      await prisma.question.update({
        where: { id: q.id },
        data: {
          imageUrl: newImageUrl,
          explanation: cleanedExp,
          stepByStepExplanation: cleanedStep,
          diagramAssetsJson: newAssetsJson as any,
        },
      });
      if (expChanged) explanationCleanedCount++;
    }
  }

  console.log(`Finished:
- Explanations cleaned (watermarks stripped): ${explanationCleanedCount}
- Duplicate step-by-step explanations removed: ${stepDupRemovedCount}
- Redundant question/solution sheet crops removed: ${assetFilteredCount}
  `);
}

main().finally(async () => {
  await prisma.$disconnect();
});
