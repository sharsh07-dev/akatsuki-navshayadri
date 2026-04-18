// ─────────────────────────────────────────────────────────────────────────────
//  Adaptive Engine — Core Question Selection & Difficulty Adaptation
//  Implements hybrid rule-based + weighted probability selection
// ─────────────────────────────────────────────────────────────────────────────

import { QUESTION_BANK, CONCEPTS } from "../data/questionBank";
import { getWeakestConcepts } from "./masteryTracker";

// ─── Difficulty ladder ────────────────────────────────────────────────────────
const DIFFICULTY_ORDER = ["easy", "medium", "hard"];

/**
 * Decide next difficulty for a concept given its mastery score and recent streak.
 */
export function getNextDifficulty(conceptState) {
  const { score, consecutiveCorrect, consecutiveWrong, lastDifficulty } = conceptState;
  const currentIdx = DIFFICULTY_ORDER.indexOf(lastDifficulty);

  // Promote difficulty
  if (score >= 70 && consecutiveCorrect >= 2) {
    return DIFFICULTY_ORDER[Math.min(currentIdx + 1, 2)];
  }
  // Demote difficulty
  if (score < 40 || consecutiveWrong >= 2) {
    return DIFFICULTY_ORDER[Math.max(currentIdx - 1, 0)];
  }
  // With high score, try medium/hard even if no streak
  if (score >= 60) return currentIdx >= 1 ? lastDifficulty : "medium";

  return lastDifficulty;
}

/**
 * Pick the next concept to quiz based on mastery profile.
 * Weakest concepts get higher probability, strongest get reinforcement occasionally.
 * @param {object} masteryProfile
 * @param {string} lastConcept - avoid repeating the same concept twice in a row
 * @param {boolean} isRetry - if retry, focus heavily on weak concepts
 */
export function pickNextConcept(masteryProfile, lastConcept, isRetry = false) {
  const entries = Object.entries(masteryProfile);

  // Weight: inverse of score (weaker = higher probability)
  const weights = entries.map(([concept, data]) => {
    let w = Math.max(100 - data.score, 5); // min weight 5
    if (concept === lastConcept) w *= 0.2; // heavy penalty for repeating same concept
    if (isRetry && data.score < 50) w *= 2; // double weight on retries for weak concepts
    return [concept, w];
  });

  const totalWeight = weights.reduce((s, [, w]) => s + w, 0);
  let rand = Math.random() * totalWeight;

  for (const [concept, weight] of weights) {
    rand -= weight;
    if (rand <= 0) return concept;
  }
  return entries[0][0]; // fallback
}

/**
 * Select the best question from a pool avoiding already-seen questions.
 * Prefers questions matching the student's active goal.
 */
function selectQuestion(pool, seenIds, activeGoal) {
  const unseen = pool.filter((q) => !seenIds.has(q.id));
  if (unseen.length === 0) return null; // all questions in this pool exhausted

  // Prefer goal-aligned questions
  const goalAligned = unseen.filter(
    (q) => q.goal === activeGoal || q.goal === "general"
  );
  const candidates = goalAligned.length > 0 ? goalAligned : unseen;

  // Among candidates, shuffle and pick first (random selection)
  const shuffled = candidates.sort(() => Math.random() - 0.5);
  return shuffled[0];
}

/**
 * Main entry point — selects the next optimal question.
 * @param {object} masteryProfile
 * @param {Set} seenQuestionIds
 * @param {string} activeGoal
 * @param {string|null} lastConcept
 * @param {boolean} isRetry
 * @returns {{ question, concept, difficulty } | null}
 */
export function getNextQuestion(
  masteryProfile,
  seenQuestionIds,
  activeGoal = "general",
  lastConcept = null,
  isRetry = false
) {
  // Try up to 8 concept attempts to find an unused question
  for (let attempt = 0; attempt < 8; attempt++) {
    const concept = pickNextConcept(masteryProfile, lastConcept, isRetry);
    const conceptState = masteryProfile[concept];
    let difficulty = getNextDifficulty(conceptState);

    // Try current difficulty; fall back to easier if pool exhausted
    for (let fallback = 0; fallback < 3; fallback++) {
      const diffIdx = Math.max(DIFFICULTY_ORDER.indexOf(difficulty) - fallback, 0);
      const chosenDiff = DIFFICULTY_ORDER[diffIdx];
      const pool = QUESTION_BANK[concept]?.[chosenDiff] || [];
      const question = selectQuestion(pool, seenQuestionIds, activeGoal);

      if (question) {
        return question;
      }
    }
  }

  // Last resort: return any unseen question
  for (const concept of CONCEPTS) {
    for (const diff of ["easy", "medium", "hard"]) {
      const pool = QUESTION_BANK[concept]?.[diff] || [];
      const unseen = pool.filter((q) => !seenQuestionIds.has(q.id));
      if (unseen.length > 0) return unseen[0];
    }
  }

  return null; // quiz complete — all questions seen
}

/**
 * Generate a full session plan (list of concepts/difficulties) for a fresh quiz.
 * Returns array of { concept, difficulty } targets.
 */
export function generateSessionPlan(masteryProfile, totalQuestions = 10) {
  const plan = [];
  let lastConcept = null;

  for (let i = 0; i < totalQuestions; i++) {
    const concept = pickNextConcept(masteryProfile, lastConcept);
    const difficulty = getNextDifficulty(masteryProfile[concept]);
    plan.push({ concept, difficulty });
    lastConcept = concept;
  }

  return plan;
}

/**
 * Build JSON output matching the strict specification.
 */
export function buildEngineOutput(question, masteryProfile, intervention) {
  const conceptData = masteryProfile[question.concept];
  return {
    next_question: {
      question: question.question,
      difficulty: question.difficulty,
      concept: question.concept,
      options: question.options,
      answer: question.answer,
      explanation: question.explanation,
    },
    updated_mastery: {
      concept: question.concept,
      score: conceptData.score,
    },
    intervention: intervention?.type || null,
  };
}
