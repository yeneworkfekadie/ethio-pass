import { CURRICULUM_GRAPH } from './curriculumGraph';
import { QuestionItem } from '../types';

/**
 * TypeScript port of engine/bkt_engine.py
 * Bayesian Knowledge Tracing + IRT question selection + prerequisite gap tracing.
 */

export const BKTParameters = {
  P_INIT: 0.2, // Baseline prior probability of knowing the concept
  P_TRANSIT: 0.15, // Probability of learning after an attempt & explanation
  P_GUESS: 0.25, // 1 in 4 chance on 4-option multiple choice
  P_SLIP: 0.1, // 10% chance of careless error despite understanding
} as const;

export function updateMastery(currentP: number, isCorrect: boolean): number {
  const pL = Math.max(0.01, Math.min(0.99, currentP));
  const pSlip = BKTParameters.P_SLIP;
  const pGuess = BKTParameters.P_GUESS;
  const pTransit = BKTParameters.P_TRANSIT;

  const pObsKnown = isCorrect ? 1 - pSlip : pSlip;
  const pObsUnknown = isCorrect ? pGuess : 1 - pGuess;

  const pObs = pL * pObsKnown + (1 - pL) * pObsUnknown;
  const pPosterior = (pL * pObsKnown) / pObs;

  const pNext = pPosterior + (1 - pPosterior) * pTransit;
  return Math.round(pNext * 10000) / 10000;
}

/**
 * Recursively walks the prerequisite graph to find the earliest foundational gap.
 * Returns [rootCauseConceptId, chainFromTargetToRoot]. Cycle-safe.
 */
export function diagnoseRootGap(
  failingConceptId: string,
  masteryMap: Record<string, number>,
  gapThreshold = 0.6
): [string, string[]] {
  const chain = [failingConceptId];
  const visited = new Set([failingConceptId]);
  let current = failingConceptId;

  for (;;) {
    const prereqs = CURRICULUM_GRAPH[current] || [];
    if (prereqs.length === 0) break;

    let weakest: string | null = null;
    let lowestScore = 1.0;

    for (const p of prereqs) {
      if (visited.has(p)) continue;
      const score = masteryMap[p] ?? BKTParameters.P_INIT;
      if (score < lowestScore && score < gapThreshold) {
        lowestScore = score;
        weakest = p;
      }
    }

    if (!weakest) break;
    chain.push(weakest);
    visited.add(weakest);
    current = weakest;
  }

  return [chain[chain.length - 1], chain];
}

/** Selects the question with max IRT Fisher information for the student's theta. */
export function selectNextQuestion(
  targetConceptId: string,
  studentTheta: number,
  availableQuestions: QuestionItem[]
): QuestionItem | null {
  const conceptQuestions = availableQuestions.filter((q) => q.concept_id === targetConceptId);
  if (conceptQuestions.length === 0) return null;

  let bestQ: QuestionItem | null = null;
  let maxInfo = -1;

  for (const q of conceptQuestions) {
    const b = q.difficulty ?? 0;
    const a = 1.2; // discrimination (not yet modeled per-question)
    const p = 1 / (1 + Math.exp(-a * (studentTheta - b)));
    const info = a * a * p * (1 - p);
    if (info > maxInfo) {
      maxInfo = info;
      bestQ = q;
    }
  }

  return bestQ ?? conceptQuestions[0];
}

/** All questions for a concept, easiest first — used for remedial drills. */
export function getConceptQuestions(
  conceptId: string,
  availableQuestions: QuestionItem[]
): QuestionItem[] {
  return availableQuestions
    .filter((q) => q.concept_id === conceptId)
    .sort((a, b) => a.difficulty - b.difficulty);
}
