/**
 * Mastery Tracker Utilities
 * Logic for calculating concept mastery and performance metrics.
 */

/**
 * Returns the n concepts with the lowest mastery scores.
 */
export function getWeakestConcepts(masteryMap, limit = 3) {
  if (!masteryMap || Object.keys(masteryMap).length === 0) return [];
  
  return Object.entries(masteryMap)
    .sort(([, a], [, b]) => {
      // Handle potential object structure {score: n} or raw score n
      const scoreA = typeof a === 'object' ? a.score : a;
      const scoreB = typeof b === 'object' ? b.score : b;
      return scoreA - scoreB;
    })
    .slice(0, limit)
    .map(([concept]) => concept);
}

/**
 * Returns concepts that have been mastered (score >= 80).
 */
export function getMasteredConcepts(masteryMap) {
  if (!masteryMap) return [];
  return Object.entries(masteryMap)
    .filter(([, a]) => (typeof a === 'object' ? a.score : a) >= 80)
    .map(([concept]) => concept);
}

export default {
    getWeakestConcepts,
    getMasteredConcepts
};
