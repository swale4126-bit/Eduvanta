// Explanation Text Sanitizer & Deduplication Helper

/**
 * Sanitizes explanation text by removing website watermarks, marketing links,
 * and exam metadata footers (e.g., temari.et ads, "END OF THE MARKING KEY").
 */
export function sanitizeExplanation(raw?: string | null): string {
  if (!raw) return '';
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

  // Remove URLs to temari.et
  text = text.replace(/https?:\/\/[^\s]*temari\.et[^\s]*/gi, '');
  text = text.replace(/\btemari\.et\b/gi, '');

  return text.trim();
}

/**
 * Checks if the step-by-step explanation provides distinct value
 * beyond the standard verified explanation, preventing identical duplicate rendering.
 */
export function hasDistinctStepByStep(
  stepByStep?: string | null,
  explanation?: string | null
): boolean {
  const cleanStep = sanitizeExplanation(stepByStep);
  const cleanExp = sanitizeExplanation(explanation);
  if (!cleanStep) return false;
  if (!cleanExp) return true;
  return cleanStep.toLowerCase() !== cleanExp.toLowerCase();
}
