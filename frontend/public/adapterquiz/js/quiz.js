// ============================================================
// quiz.js — Quiz State Machine & Performance Tracker
// ============================================================

const Quiz = (() => {
  let state = {
    questions: [],
    currentIndex: 0,
    answers: [],
    quizStartTime: null,
    questionStartTime: null
  };

  // ── Init ─────────────────────────────────────────────────
  function initQuiz(questions) {
    state = {
      questions: [...questions],
      currentIndex: 0,
      answers: [],
      quizStartTime: Date.now(),
      questionStartTime: Date.now()
    };
    return state;
  }

  // ── Accessors ─────────────────────────────────────────────
  function getCurrentQuestion() {
    return state.questions[state.currentIndex] || null;
  }

  function getProgress() {
    const total = state.questions.length;
    const current = state.currentIndex + 1;
    return {
      current,
      total,
      remaining: total - state.currentIndex,
      percentage: Math.round((state.currentIndex / total) * 100)
    };
  }

  function isComplete() {
    return state.currentIndex >= state.questions.length;
  }

  // ── Answer Recording ─────────────────────────────────────
  function recordAnswer(selectedIndex, hintsUsed, attempts) {
    const q = getCurrentQuestion();
    if (!q) return false;

    const timeSpent = Math.round((Date.now() - state.questionStartTime) / 1000);
    const isCorrect = selectedIndex === q.correctIndex;

    state.answers.push({
      questionId: q.id,
      concept: q.concept || 'General',
      selectedIndex,
      correctIndex: q.correctIndex,
      correct: isCorrect,
      timeSpent,
      hintsUsed,
      attempts
    });

    return isCorrect;
  }

  // ── Advance ──────────────────────────────────────────────
  function nextQuestion() {
    state.currentIndex++;
    state.questionStartTime = Date.now();
    return !isComplete();
  }

  // ── Results Computation ──────────────────────────────────
  function getResults() {
    const answers = state.answers;
    const total   = answers.length;
    const correct = answers.filter(a => a.correct).length;
    const score   = total > 0 ? Math.round((correct / total) * 100) : 0;

    const totalTime  = Math.round((Date.now() - state.quizStartTime) / 1000);
    const avgTime    = total > 0 ? Math.round(answers.reduce((s, a) => s + a.timeSpent, 0) / total) : 0;
    const hintCount  = answers.filter(a => a.hintsUsed).length;
    const hintRate   = total > 0 ? hintCount / total : 0;
    const avgAttempts = total > 0 ? answers.reduce((s, a) => s + (a.attempts || 1), 0) / total : 1;

    // Concept breakdown
    const cMap = {};
    answers.forEach(a => {
      const c = a.concept;
      if (!cMap[c]) cMap[c] = { total: 0, wrong: 0 };
      cMap[c].total++;
      if (!a.correct) cMap[c].wrong++;
    });

    const weakConcepts   = Object.entries(cMap).filter(([, s]) => s.wrong / s.total > 0.49).map(([c]) => c);
    const strongConcepts = Object.entries(cMap).filter(([, s]) => s.wrong === 0).map(([c]) => c);

    return {
      score, correct, total,
      totalTime, avgTime, hintRate, hintCount, avgAttempts,
      weakConcepts, strongConcepts,
      questions: state.questions,
      answers
    };
  }

  return { initQuiz, getCurrentQuestion, getProgress, isComplete, recordAnswer, nextQuestion, getResults };
})();
