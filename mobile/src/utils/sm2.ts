// SuperMemo-2 (SM-2) Spaced Repetition Engine for Mobile (Offline-Ready)
// Enables Ethiopian students in remote areas to review flashcard decks without internet

export interface Sm2State {
  repetition: number;
  interval: number; // in days
  easeFactor: number;
}

export interface Sm2CalculationResult {
  repetition: number;
  interval: number; // in days
  easeFactor: number;
  nextReviewAt: Date;
}

/**
 * Anki 4-button scale:
 * 1 = Again (Blackout / Complete fail)
 * 2 = Hard (Pass with significant hesitation)
 * 3 = Good (Normal recall effort)
 * 4 = Easy (Instantaneous recall with confidence)
 */
export function computeNextSm2Review(
  state: Sm2State,
  rating: number, // 1 to 4
  now: Date = new Date()
): Sm2CalculationResult {
  const { repetition, interval, easeFactor } = state;

  let q: number;
  if (rating <= 1) q = 1;
  else if (rating === 2) q = 3;
  else if (rating === 3) q = 4;
  else q = 5;

  // New Ease Factor formula
  const newEf = Math.max(1.3, easeFactor + (0.1 - (5 - q) * (0.08 + (5 - q) * 0.02)));

  let newRepetition: number;
  let newInterval: number;

  if (q < 3) {
    newRepetition = 0;
    newInterval = 1; // review again in 1 day
  } else {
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

  const nextReviewAt = new Date(now.getTime() + newInterval * 24 * 60 * 60 * 1000);

  return {
    repetition: newRepetition,
    interval: newInterval,
    easeFactor: parseFloat(newEf.toFixed(2)),
    nextReviewAt,
  };
}
