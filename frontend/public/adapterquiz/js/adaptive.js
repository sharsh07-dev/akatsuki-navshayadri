// ============================================================
// adaptive.js — Adaptive Learning Engine for AdaptEd
// ============================================================

const Adaptive = (() => {
  const PERF_KEY = 'adapted_performance';

  // ── Thresholds ───────────────────────────────────────────
  const T = {
    scoreHigh:   80,   // above → harder
    scoreLow:    55,   // below → easier
    hintHigh:    0.40, // 40%+ hint usage → more guidance
    timeHigh:    45,   // 45s+ avg per question → needs more explanation
    retryHigh:   1.5,  // 1.5+ avg attempts → confusion
  };

  // ── Storage ──────────────────────────────────────────────
  function _getAll() {
    try { return JSON.parse(localStorage.getItem(PERF_KEY) || '{}'); }
    catch { return {}; }
  }

  function getAllPerformance(userId) {
    return _getAll()[userId] || [];
  }

  // Returns history entries for a specific topic (case-insensitive)
  function getTopicPerformance(userId, topic) {
    const all = getAllPerformance(userId);
    if (!topic) return all;
    const needle = topic.toLowerCase().trim();
    return all.filter(r => (r.topic || '').toLowerCase().trim() === needle);
  }

  function recordPerformance(userId, record) {
    const all = _getAll();
    if (!all[userId]) all[userId] = [];
    all[userId].push({ ...record, recordedAt: new Date().toISOString() });
    localStorage.setItem(PERF_KEY, JSON.stringify(all));
  }

  // ── Analysis ─────────────────────────────────────────────
  function analyzeLatest(userId, historyCount = 3, topic = null) {
    const history = topic ? getTopicPerformance(userId, topic) : getAllPerformance(userId);
    if (!history.length) return null;

    const recent = history.slice(-historyCount);
    const avgScore = recent.reduce((s, r) => s + r.score, 0) / recent.length;

    const allQ = recent.flatMap(r => r.questions || []);
    const avgTime   = allQ.length ? allQ.reduce((s, q) => s + (q.timeSpent || 0), 0) / allQ.length : 30;
    const hintRate  = allQ.length ? allQ.filter(q => q.hintsUsed).length / allQ.length : 0;
    const avgRetries = allQ.length ? allQ.reduce((s, q) => s + Math.max((q.attempts || 1) - 1, 0), 0) / allQ.length : 0;

    // Concept-level breakdown
    const conceptStats = {};
    allQ.forEach(q => {
      const c = q.concept || 'General';
      if (!conceptStats[c]) conceptStats[c] = { total: 0, wrong: 0, retries: 0, time: 0 };
      conceptStats[c].total++;
      if (!q.correct) conceptStats[c].wrong++;
      conceptStats[c].retries += Math.max((q.attempts || 1) - 1, 0);
      conceptStats[c].time += q.timeSpent || 0;
    });

    const weakAreas = Object.entries(conceptStats)
      .filter(([, s]) => (s.wrong / s.total) > 0.3 || (s.retries / s.total) > 1 || (s.time / s.total) > T.timeHigh)
      .map(([c]) => c);

    const strengths = Object.entries(conceptStats)
      .filter(([, s]) => s.wrong === 0 && s.retries === 0)
      .map(([c]) => c);

    return {
      avgScore, avgTime, hintRate, avgRetries,
      weakAreas, strengths,
      totalModules: history.length,
      scoresTrend: history.map(r => r.score),
      recent
    };
  }

  // ── Difficulty Computation ───────────────────────────────
  function computeNextDifficulty(analysis, current = 'intermediate') {
    if (!analysis) return current;
    const levels = ['beginner', 'intermediate', 'advanced'];
    let idx = levels.indexOf(current);
    if (idx === -1) idx = 1;

    const doing_well = analysis.avgScore >= T.scoreHigh &&
                       analysis.hintRate  < T.hintHigh  &&
                       analysis.avgRetries < T.retryHigh;
    const struggling  = analysis.avgScore < T.scoreLow  ||
                       analysis.hintRate  >= T.hintHigh ||
                       analysis.avgRetries >= T.retryHigh;

    if (doing_well)  return levels[Math.min(idx + 1, 2)];
    if (struggling)  return levels[Math.max(idx - 1, 0)];
    return current;
  }

  // ── Next Module Params ───────────────────────────────────
  function buildNextModuleParams(userId, topic, currentDifficulty = 'intermediate') {
    // Scope analysis to THIS topic so ML history doesn't affect Psychology etc.
    const analysis = analyzeLatest(userId, 3, topic);

    const base = {
      topic,
      difficulty: currentDifficulty,
      reinforceTopics: [],
      includeExtraExamples: false,
      includeStepByStep: false,
      numQuestions: 5,
      adaptations: []
    };

    if (!analysis) return base;

    const nextDiff = computeNextDifficulty(analysis, currentDifficulty);
    const adaptations = [];

    if (analysis.weakAreas.length > 0)
      adaptations.push(`Reinforce weak concepts: ${analysis.weakAreas.slice(0, 3).join(', ')}`);
    if (analysis.avgTime > T.timeHigh)
      adaptations.push('Additional explanations for complex concepts');
    if (analysis.hintRate >= T.hintHigh)
      adaptations.push('Step-by-step guided breakdowns');
    if (analysis.avgRetries >= T.retryHigh)
      adaptations.push('More practice questions included');
    if (analysis.avgScore >= T.scoreHigh)
      adaptations.push('Advanced challenge content unlocked');

    return {
      topic,
      difficulty: nextDiff,
      reinforceTopics: analysis.weakAreas.slice(0, 4),
      includeExtraExamples: analysis.avgTime > T.timeHigh,
      includeStepByStep: analysis.hintRate >= T.hintHigh,
      numQuestions: analysis.avgRetries >= T.retryHigh ? 8 : 5,
      adaptations,
      analysis
    };
  }

  // ── Learning Plan ────────────────────────────────────────
  function getLearningPlan(userId) {
    const analysis = analyzeLatest(userId, 10);

    if (!analysis) {
      return {
        strengths: [],
        weaknesses: [],
        nextSteps: ['Complete your first module to receive a personalized plan'],
        avgScore: 0,
        totalModules: 0,
        scoresTrend: [],
        overallProgress: 0
      };
    }

    const nextSteps = [];
    if (analysis.weakAreas.length > 0)
      nextSteps.push(`Focus on: ${analysis.weakAreas.slice(0, 3).join(', ')}`);
    if (analysis.avgScore >= 80)
      nextSteps.push('You are ready for advanced topics!');
    if (analysis.hintRate > 0.3)
      nextSteps.push('Review foundational concepts before advancing');
    if (nextSteps.length === 0)
      nextSteps.push('Keep a consistent learning pace');

    return {
      strengths: analysis.strengths,
      weaknesses: analysis.weakAreas,
      nextSteps,
      avgScore: Math.round(analysis.avgScore),
      totalModules: analysis.totalModules,
      scoresTrend: analysis.scoresTrend,
      overallProgress: Math.min(100, analysis.totalModules * 10)
    };
  }

  return {
    recordPerformance,
    getAllPerformance,
    getTopicPerformance,
    analyzeLatest,
    computeNextDifficulty,
    buildNextModuleParams,
    getLearningPlan
  };
})();
