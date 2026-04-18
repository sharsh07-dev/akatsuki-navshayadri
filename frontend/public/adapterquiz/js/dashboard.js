// ============================================================
// dashboard.js — Dashboard Rendering & Charts
// ============================================================

const Dashboard = (() => {
  let _charts = {};

  function _destroyCharts() {
    Object.values(_charts).forEach(c => { try { c.destroy(); } catch {} });
    _charts = {};
  }

  // ── Main Entry ───────────────────────────────────────────
  function initDashboard(user) {
    const history = Adaptive.getAllPerformance(user.id);
    const plan    = Adaptive.getLearningPlan(user.id);

    _renderStats(user, plan, history);
    _renderLearningPath(user, history);
    _renderCharts(history);
    _renderEducationPlan(plan);
    _renderCurrentModuleCard(user, history);
  }

  // ── Stats Bar ────────────────────────────────────────────
  function _renderStats(user, plan, history) {
    const el = document.getElementById('dashboard-stats');
    if (!el) return;

    el.innerHTML = `
      <div class="stat-card" style="--accent:#6366F1">
        <div class="stat-icon">📚</div>
        <div class="stat-body">
          <div class="stat-value" id="s-modules">0</div>
          <div class="stat-label">Modules Done</div>
        </div>
      </div>
      <div class="stat-card" style="--accent:#10B981">
        <div class="stat-icon">🎯</div>
        <div class="stat-body">
          <div class="stat-value" id="s-score">0%</div>
          <div class="stat-label">Avg Score</div>
        </div>
      </div>
      <div class="stat-card" style="--accent:#F59E0B">
        <div class="stat-icon">🔥</div>
        <div class="stat-body">
          <div class="stat-value" id="s-streak">0</div>
          <div class="stat-label">Day Streak</div>
        </div>
      </div>
      <div class="stat-card" style="--accent:#EC4899">
        <div class="stat-icon">⚡</div>
        <div class="stat-body">
          <div class="stat-value" id="s-xp">0</div>
          <div class="stat-label">Total XP</div>
        </div>
      </div>`;

    setTimeout(() => {
      UI.animateNumber(document.getElementById('s-modules'), 0, plan.totalModules, 800);
      UI.animateNumber(document.getElementById('s-score'), 0, plan.avgScore || 0, 800, '%');
      UI.animateNumber(document.getElementById('s-streak'), 0, user.streak || 0, 700);
      UI.animateNumber(document.getElementById('s-xp'), 0, user.totalXP || 0, 1000);
    }, 120);
  }

  // ── Learning Path Timeline ────────────────────────────────
  function _renderLearningPath(user, history) {
    const el = document.getElementById('learning-path-timeline');
    if (!el) return;

    if (!history.length) {
      el.innerHTML = `
        <div class="path-empty">
          <div class="path-empty-icon">🗺️</div>
          <p>Your journey starts here</p>
          <p class="text-muted small">Complete a module to see your path grow</p>
        </div>`;
      return;
    }

    const items = history.map((r, i) => {
      const cls = r.score >= 80 ? 'excellent' : r.score >= 60 ? 'good' : 'needs-work';
      return `
        <div class="path-node">
          <div class="path-dot dot-${cls}"><span>${i + 1}</span></div>
          <div class="path-info">
            <div class="path-mod-label">Module ${i + 1}</div>
            <div class="path-topic-name">${r.topic || 'Learning Module'}</div>
            <div class="path-score score-${cls}">${r.score}%</div>
          </div>
        </div>
        ${i < history.length - 1 ? '<div class="path-line"></div>' : ''}`;
    }).join('');

    el.innerHTML = items + `
      <div class="path-line path-line-dashed"></div>
      <div class="path-node path-node-next">
        <div class="path-dot dot-next"><span>→</span></div>
        <div class="path-info">
          <div class="path-mod-label">Next Module</div>
          <div class="path-topic-name text-muted">Adapted to your performance</div>
        </div>
      </div>`;
  }

  // ── Charts ────────────────────────────────────────────────
  function _renderCharts(history) {
    _destroyCharts();
    const wrap = document.getElementById('charts-section');
    if (!wrap) return;

    if (!history.length) {
      wrap.innerHTML = `<div class="charts-placeholder">
        <span>📊</span>
        <p>Performance analytics will appear here after your first quiz</p>
      </div>`;
      return;
    }

    wrap.innerHTML = `
      <div class="charts-grid">
        <div class="chart-box"><canvas id="chart-score"></canvas></div>
        <div class="chart-box"><canvas id="chart-time"></canvas></div>
        <div class="chart-box chart-box-sm"><canvas id="chart-hints"></canvas></div>
        <div class="chart-box chart-box-sm"><canvas id="chart-retries"></canvas></div>
      </div>`;

    const labels = history.map((_, i) => `M${i + 1}`);

    const chartDefaults = {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { labels: { color: '#94A3B8', font: { size: 11, family: 'Inter' } } },
        title:  { display: true, color: '#E2E8F0', font: { size: 13, weight: '600', family: 'Inter' } }
      },
      scales: {
        x: { ticks: { color: '#64748B' }, grid: { color: 'rgba(255,255,255,0.04)' } },
        y: { ticks: { color: '#64748B' }, grid: { color: 'rgba(255,255,255,0.04)' }, min: 0 }
      }
    };

    // Score trend
    const sCtx = document.getElementById('chart-score');
    if (sCtx) {
      _charts.score = new Chart(sCtx, {
        type: 'line',
        data: {
          labels,
          datasets: [{
            label: 'Score %',
            data: history.map(r => r.score),
            borderColor: '#6366F1',
            backgroundColor: 'rgba(99,102,241,0.12)',
            borderWidth: 2.5,
            pointBackgroundColor: '#6366F1',
            pointRadius: 5,
            fill: true,
            tension: 0.4
          }]
        },
        options: { ...chartDefaults, plugins: { ...chartDefaults.plugins, title: { ...chartDefaults.plugins.title, text: 'Score Trend' } }, scales: { ...chartDefaults.scales, y: { ...chartDefaults.scales.y, max: 100 } } }
      });
    }

    // Avg time per question
    const tCtx = document.getElementById('chart-time');
    if (tCtx) {
      const times = history.map(r => {
        const qs = r.questions || [];
        return qs.length ? Math.round(qs.reduce((s, q) => s + (q.timeSpent || 0), 0) / qs.length) : 0;
      });
      _charts.time = new Chart(tCtx, {
        type: 'bar',
        data: {
          labels,
          datasets: [{
            label: 'Avg sec/question',
            data: times,
            backgroundColor: times.map(t => t > 45 ? 'rgba(239,68,68,0.65)' : 'rgba(16,185,129,0.65)'),
            borderColor: times.map(t => t > 45 ? '#EF4444' : '#10B981'),
            borderWidth: 2,
            borderRadius: 6
          }]
        },
        options: { ...chartDefaults, plugins: { ...chartDefaults.plugins, title: { ...chartDefaults.plugins.title, text: 'Avg Time / Question' } } }
      });
    }

    // Hint usage doughnut
    const hCtx = document.getElementById('chart-hints');
    if (hCtx) {
      const allQ = history.flatMap(r => r.questions || []);
      const used = allQ.filter(q => q.hintsUsed).length;
      const noUse = allQ.length - used;
      _charts.hints = new Chart(hCtx, {
        type: 'doughnut',
        data: {
          labels: ['No Hint', 'Used Hint'],
          datasets: [{ data: [noUse, used], backgroundColor: ['rgba(16,185,129,0.8)', 'rgba(245,158,11,0.8)'], borderColor: ['#10B981', '#F59E0B'], borderWidth: 2 }]
        },
        options: {
          responsive: true, maintainAspectRatio: false, cutout: '65%',
          plugins: {
            legend: { position: 'bottom', labels: { color: '#94A3B8', font: { size: 11 } } },
            title: { display: true, text: 'Hint Usage', color: '#E2E8F0', font: { size: 13, weight: '600' } }
          }
        }
      });
    }

    // Retries bar
    const rCtx = document.getElementById('chart-retries');
    if (rCtx) {
      const retries = history.map(r => {
        const qs = r.questions || [];
        return qs.length ? +(qs.reduce((s, q) => s + Math.max((q.attempts || 1) - 1, 0), 0) / qs.length).toFixed(2) : 0;
      });
      _charts.retries = new Chart(rCtx, {
        type: 'bar',
        data: {
          labels,
          datasets: [{
            label: 'Avg Retries',
            data: retries,
            backgroundColor: 'rgba(139,92,246,0.65)',
            borderColor: '#8B5CF6',
            borderWidth: 2,
            borderRadius: 6
          }]
        },
        options: { ...chartDefaults, plugins: { ...chartDefaults.plugins, title: { ...chartDefaults.plugins.title, text: 'Avg Retries / Question' } } }
      });
    }
  }

  // ── Education Plan ────────────────────────────────────────
  function renderEducationPlan(plan) {
    const el = document.getElementById('education-plan');
    if (!el) return;

    if (!plan.totalModules) {
      el.innerHTML = `<p class="plan-empty-msg">📋 Complete your first module to receive a personalized education plan.</p>`;
      return;
    }

    const strList = plan.strengths.length
      ? plan.strengths.slice(0, 5).map(s => `<li class="plan-li strength-li"><span class="li-icon">💪</span>${s}</li>`).join('')
      : `<li class="plan-li text-muted">No distinct strengths identified yet</li>`;

    const weakList = plan.weaknesses.length
      ? plan.weaknesses.slice(0, 5).map(w => `<li class="plan-li weak-li"><span class="li-icon">🎯</span>${w}</li>`).join('')
      : `<li class="plan-li text-muted">No significant weaknesses detected!</li>`;

    const stepList = plan.nextSteps.map(s => `<li class="plan-li step-li"><span class="li-icon">→</span>${s}</li>`).join('');

    el.innerHTML = `
      <div class="plan-grid">
        <div class="plan-col">
          <h4 class="plan-col-title" style="color:#10B981">Strengths</h4>
          <ul class="plan-ul">${strList}</ul>
        </div>
        <div class="plan-col">
          <h4 class="plan-col-title" style="color:#F59E0B">Focus Areas</h4>
          <ul class="plan-ul">${weakList}</ul>
        </div>
        <div class="plan-col">
          <h4 class="plan-col-title" style="color:#6366F1">Next Steps</h4>
          <ul class="plan-ul">${stepList}</ul>
        </div>
      </div>
      <div class="plan-progress-wrap">
        <div class="plan-progress-header">
          <span class="plan-progress-label">Overall Progress</span>
          <span class="plan-progress-pct">${plan.overallProgress}%</span>
        </div>
        <div class="plan-progress-track">
          <div class="plan-progress-fill" style="width:${plan.overallProgress}%"></div>
        </div>
      </div>`;
  }

  // ── Current Module Card ───────────────────────────────────
  function _renderCurrentModuleCard(user, history) {
    const el = document.getElementById('current-module-card');
    if (!el) return;

    if (!history.length) {
      el.innerHTML = `
        <div class="no-module-msg">
          <div class="no-module-icon">🚀</div>
          <h3>Start Your First Module</h3>
          <p class="text-muted">Enter a topic below and let AdaptEd build a personalized learning path.</p>
        </div>`;
      return;
    }

    const last = history[history.length - 1];
    const analysis = Adaptive.analyzeLatest(user.id);
    const next = analysis ? Adaptive.computeNextDifficulty(analysis, user.difficulty) : user.difficulty;

    el.innerHTML = `
      <div class="module-card-inner">
        <div class="module-card-left">
          <div class="mc-label">Last Completed</div>
          <div class="mc-topic">${last.topic || 'Module'}</div>
          <div class="mc-score ${last.score >= 80 ? 'score-good' : last.score >= 60 ? 'score-avg' : 'score-low'}">${last.score}%</div>
        </div>
        <div class="module-card-right">
          <div class="mc-label">Next Module</div>
          <div class="mc-diff diff-${next}">${UI.capitalize(next)} Level</div>
          ${analysis?.weakAreas?.length ? `<div class="mc-reinforce">Reinforcing: ${analysis.weakAreas.slice(0,2).join(', ')}</div>` : ''}
        </div>
      </div>`;
  }

  return { initDashboard, renderEducationPlan };
})();
