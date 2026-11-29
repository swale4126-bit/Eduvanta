// SuperMemo-2 (SM-2) Spaced Repetition Algorithm Implementation
// Formulated by Dr. Piotr Woźniak and adapted for Eduvanta mobile study

export interface Sm2CardState {
  repetition: number;
  interval: number; // in days
  easeFactor: number;
}

export interface Sm2ReviewResult {
  repetition: number;
  interval: number; // in days
  easeFactor: number;
  nextReviewAt: Date;
}

/**
 * Standard rating scale:
 * 1: Again / Blackout (complete failure to recall)
 * 2: Hard (recalled with significant effort)
 * 3: Good (recalled with normal effort)
 * 4: Easy (recalled immediately with high confidence)
 */
export function calculateSm2(
  currentState: Sm2CardState,
  rating: number, // 1 to 4
  now: Date = new Date()
): Sm2ReviewResult {
  const { repetition, interval, easeFactor } = currentState;

  // Convert 1-4 scale to quality q (0 to 5) for classic SM-2 formula:
  // 1 -> q=1 (Blackout)
  // 2 -> q=3 (Hard, pass)
  // 3 -> q=4 (Good, pass)
  // 4 -> q=5 (Easy, pass)
  let q: number;
  if (rating <= 1) q = 1;
  else if (rating === 2) q = 3;
  else if (rating === 3) q = 4;
  else q = 5;

  // Calculate new Ease Factor:
  // EF' = EF + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02))
  const newEf = Math.max(1.3, easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));

  let newRepetition: number;
  let newInterval: number;

  if (q < 3) {
    // Failure to recall: reset repetitions back to 0
    newRepetition = 0;
    newInterval = 1; // Review again tomorrow (or later today)
  } else {
    // Successful recall
    if (repetition === 0) {
      newInterval = rating === 4 ? 4 : 1;
    } else if (repetition === 1) {
      newInterval = rating === 4 ? 10 : 6;
    } else {
      const modifier = rating === 4 ? 1.3 : rating === 2 ? 0.8 : 1.0;
      newInterval = Math.max(1, Math.round(interval * newEf * modifier));
    }
    newRepetition = repetition + 1;
  }

  // Calculate next review timestamp (rounded to millisecond)
  const nextReviewAt = new Date(now.getTime() + newInterval * 24 * 60 * 60 * 1000);

  return {
    repetition: newRepetition,
    interval: newInterval,
    easeFactor: parseFloat(newEf.toFixed(2)),
    nextReviewAt,
  };
}
