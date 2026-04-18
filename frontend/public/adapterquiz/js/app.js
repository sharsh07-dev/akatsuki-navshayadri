// ============================================================
// app.js — Main Application Controller for AdaptEd
// ============================================================

const App = (() => {
  // ── Application State ────────────────────────────────────
  const state = {
    currentView: 'dashboard',
    currentModule: null,
    currentQuiz: null,
    quizSession: { selectedOption: null, hintsUsed: false, attempts: 0 },
    quizResults: null,
    nextModuleParams: null,
    isIntegrated: window.self !== window.top
  };

  if (state.isIntegrated) document.body.classList.add('is-integrated');

  function _saveSession() {
    localStorage.setItem('adapted_state', JSON.stringify(state));
  }

  function _loadSession() {
    try {
      const stored = localStorage.getItem('adapted_state');
      if (stored) {
        const parsed = JSON.parse(stored);
        Object.assign(state, parsed);
        return true;
      }
    } catch { /* ignore */ }
    return false;
  }

  let questionTimerInterval = null;
  let questionSeconds = 0;

  // ── View Navigation ──────────────────────────────────────
  function navigate(view) {
    document.querySelectorAll('.view').forEach(v => v.classList.remove('view-active'));
    setTimeout(() => {
      const el = document.getElementById(`view-${view}`);
      if (el) {
        el.classList.add('view-active');
        try { window.scrollTo({ top: 0, behavior: 'instant' }); } catch (e) { }
      } else {
        console.warn('[AdaptEd] navigate: no element found for view:', view);
      }
      state.currentView = view;
      _saveSession();
      _onViewEnter(view);
    }, 160);
  }

  function _onViewEnter(view) {
    switch (view) {
      case 'dashboard': _initDashboard(); break;
      case 'module': _initModule(); break;
      case 'quiz': _initQuiz(); break;
      case 'results': _initResults(); break;
      case 'completion': _initCompletion(); break;
      case 'profile': _initProfile(); break;
    }
  }

  // ── Dashboard ────────────────────────────────────────────
  function _initDashboard() {
    let user = Auth.getCurrentUser();
    if (!user) {
      try {
        user = Auth.login("student@adapted.com", "password123");
      } catch (e) {
        user = Auth.signup("Demo Student", "student@adapted.com", "password123");
      }
      navigate('dashboard');
      return;
    }
    _updateNavUser(user);
    const inp = document.getElementById('dash-topic-input');
    if (inp && user.currentTopic) inp.value = user.currentTopic;
    // Update the active model badge
    const badge = document.getElementById('active-model-badge');
    if (badge) badge.textContent = API.getModel();
    Dashboard.initDashboard(user);
  }

  // ── Module View ──────────────────────────────────────────
  function _initModule() {
    const mod = state.currentModule;
    const user = Auth.getCurrentUser();
    if (!mod || !user) return;

    const history = Adaptive.getAllPerformance(user.id);
    const isFirst = mod.moduleIndex === 0 && history.length <= 1;

    // Previous module summary
    const prevEl = document.getElementById('prev-summary');
    if (prevEl) {
      if (!isFirst && state.quizResults) {
        const r = state.quizResults;
        const adap = state.nextModuleParams;
        prevEl.innerHTML = `
          <div class="prev-summary-card">
            <div class="prev-summary-header">
              <span class="ps-icon">📊</span>
              <h3>Module ${mod.moduleIndex} Summary</h3>
            </div>
            <div class="prev-summary-stats">
              <div class="ps-stat">
                <span class="ps-val ${r.score >= 80 ? 'clr-success' : r.score >= 60 ? 'clr-warn' : 'clr-err'}">${r.score}%</span>
                <span class="ps-lbl">Score</span>
              </div>
              <div class="ps-stat">
                <span class="ps-val">${r.correct}/${r.total}</span>
                <span class="ps-lbl">Correct</span>
              </div>
              <div class="ps-stat">
                <span class="ps-val">${UI.formatTime(r.totalTime)}</span>
                <span class="ps-lbl">Total Time</span>
              </div>
            </div>
            ${adap?.adaptations?.length ? `
              <div class="ps-adaptations">
                <h4>🔄 Adapted for you:</h4>
                <ul>${adap.adaptations.map(a => `<li>${a}</li>`).join('')}</ul>
              </div>` : ''}
          </div>`;
        prevEl.classList.remove('hidden');
      } else {
        prevEl.classList.add('hidden');
      }
    }

    // Header
    _setText('mod-number', `Module ${mod.moduleIndex + 1}`);
    _setText('mod-title', mod.title || '');
    _setText('mod-difficulty', UI.capitalize(mod.difficulty));
    _setText('mod-time', `~${mod.estimatedTime || 10} min`);
    _setText('mod-topic', mod.topic || '');

    // Verified badge — interactive dropdown
    const badge = document.getElementById('verified-badge');
    if (badge) {
      const v = mod.validationPassed;
      const val = mod.validation || {};

      badge.className = v ? 'verified-badge badge-yes' : 'verified-badge badge-no';
      badge.innerHTML = `
        ${v ? '<span class="badge-check">✓</span>' : '<span class="badge-warn">⚠</span>'}
        AdaptEd Verified
        <span class="badge-caret" id="badge-caret">▼</span>`;

      // Remove any existing dropdown
      const existing = document.getElementById('verified-dropdown');
      if (existing) existing.remove();

      badge.onclick = (e) => {
        e.stopPropagation();
        let dd = document.getElementById('verified-dropdown');
        if (dd) { dd.remove(); document.getElementById('badge-caret')?.classList.remove('open'); return; }

        document.getElementById('badge-caret')?.classList.add('open');

        const cred = val.credibility || {};
        const curr = val.currency || {};
        const acc = val.accuracy || {};

        const dimHTML = (id, icon, label, status, items, note, extra) => `
          <div class="vd-dimension">
            <div class="vd-dim-header" onclick="(function(el){
              var d = el.nextElementSibling;
              d.classList.toggle('open');
              el.querySelector('.vd-dim-caret').classList.toggle('open');
            })(this)">
              <span class="vd-dim-icon">${icon}</span>
              <span class="vd-dim-label">${label}</span>
              <span class="vd-dim-status ${status ? 'status-ok' : 'status-fail'}">${status ? '✓ Verified' : '✕ Unverified'}</span>
              <span class="vd-dim-caret">▼</span>
            </div>
            <div class="vd-detail" id="${id}">
              <div class="vd-detail-inner">
                ${note ? `<p class="vd-detail-note">${note}</p>` : ''}
                <div class="vd-detail-list">
                  ${items.map(s => `<div class="vd-detail-item">${s}</div>`).join('')}
                </div>
                ${extra ? `<div class="vd-detail-sub">${extra}</div>` : ''}
              </div>
            </div>
          </div>`;

        dd = document.createElement('div');
        dd.className = 'verified-dropdown';
        dd.id = 'verified-dropdown';
        dd.innerHTML = `
          <div class="vd-header">Content Verification Report</div>
          ${dimHTML('vd-cred', '🏛️', 'Credibility', cred.status ?? v,
          [...(cred.sources || []), ...(cred.institutions || [])].length
            ? [...(cred.sources || []), ...(cred.institutions || [])]
            : (mod.sources || []).map(s => `${s.authors} (${s.year}). <em>${s.title}</em>. ${s.journal}`),
          cred.note || 'Grounded in peer-reviewed academic research.',
          null
        )}
          ${dimHTML('vd-curr', '📅', 'Currency', curr.status ?? v,
          [
            curr.publicationYears ? `Publication years covered: <strong>${curr.publicationYears}</strong>` : null,
            curr.latestDevelopment ? `Latest development: ${curr.latestDevelopment}` : null
          ].filter(Boolean),
          curr.note || 'Content reflects recent research.',
          null
        )}
          ${dimHTML('vd-acc', '🎯', 'Content Accuracy', acc.status ?? v,
          (acc.verifiedFacts || []).length
            ? acc.verifiedFacts
            : ['Core concepts cross-checked against established academic literature'],
          acc.note || 'Key claims verified against multiple academic sources.',
          null
        )}`;

        badge.appendChild(dd);

        // Close on outside click
        setTimeout(() => {
          document.addEventListener('click', function _close(ev) {
            if (!dd.contains(ev.target) && ev.target !== badge) {
              dd.remove();
              document.getElementById('badge-caret')?.classList.remove('open');
              document.removeEventListener('click', _close);
            }
          });
        }, 0);
      };
    }

    _renderModuleContent(mod);
    _fetchAndRenderVideos(mod);
    _fetchAndRenderImage(mod);
  }

  async function _fetchAndRenderVideos(mod, isRetry = false) {
    const section = document.getElementById('video-recommendations');
    if (!section) return;

    const weakAreas = (mod.reinforcementContent || []).map(r => r.weakArea);
    const concepts = (mod.concepts || []).map(c => c.name);

    const COLOR_MAP = {
      purple: { bg: 'rgba(99,102,241,0.18)', border: 'rgba(99,102,241,0.4)', text: '#818cf8' },
      blue: { bg: 'rgba(59,130,246,0.18)', border: 'rgba(59,130,246,0.4)', text: '#60a5fa' },
      green: { bg: 'rgba(16,185,129,0.18)', border: 'rgba(16,185,129,0.4)', text: '#34d399' },
      amber: { bg: 'rgba(245,158,11,0.18)', border: 'rgba(245,158,11,0.4)', text: '#fbbf24' },
      red: { bg: 'rgba(239,68,68,0.18)', border: 'rgba(239,68,68,0.4)', text: '#f87171' },
      cyan: { bg: 'rgba(6,182,212,0.18)', border: 'rgba(6,182,212,0.4)', text: '#22d3ee' },
    };
    const CHANNEL_ICON = {
      '3blue1brown': '3B', 'khan academy': 'KA', 'crashcourse': 'CC',
      'veritasium': 'V', 'statquest': 'SQ', 'mit opencourseware': 'MIT',
      'stanford online': 'SU', 'ted-ed': 'TED', 'kurzgesagt': 'K',
      'numberphile': 'NP', 'scishow': 'SS', 'freecodecamp': 'fCC',
      'sentdex': 'S', 'andrej karpathy': 'AK'
    };

    // Show skeleton
    section.classList.remove('hidden');
    section.innerHTML = `
      <div class="vid-rec-section">
        <div class="vid-rec-header">
          <span class="vid-rec-icon">▶</span>
          <h3 class="vid-rec-title">Recommended Learning Videos</h3>
          <span class="vid-rec-badge">AI Curated</span>
        </div>
        <div class="vid-rec-grid">
          ${[1, 2].map(() => `
            <div class="vid-card vid-skeleton">
              <div class="vid-thumb-wrap sk-box"></div>
              <div class="vid-info" style="padding:14px 16px;">
                <div class="sk-line sk-w80"></div>
                <div class="sk-line sk-w50"></div>
                <div class="sk-line" style="width:65%;margin-top:4px;"></div>
              </div>
            </div>`).join('')}
        </div>
      </div>`;

    if (!isRetry) await new Promise(r => setTimeout(r, 2000));

    try {
      const videos = await API.generateVideos(mod.topic, mod.title, concepts, weakAreas);

      if (!videos || !videos.length) {
        section.classList.add('hidden');
        return;
      }

      const cards = videos.slice(0, 2).map((v, i) => {
        const colors = [COLOR_MAP.blue, COLOR_MAP.purple, COLOR_MAP.green, COLOR_MAP.cyan];
        const color = colors[i % colors.length];
        const key = (v.channel || '').toLowerCase().trim();
        const icon = Object.keys(CHANNEL_ICON).find(k => key.includes(k))
          ? CHANNEL_ICON[Object.keys(CHANNEL_ICON).find(k => key.includes(k))]
          : (v.channel || 'YT').slice(0, 2).toUpperCase();

        return `
          <div class="vid-card" style="padding:0; overflow:hidden; background:var(--bg-2); display:flex; flex-direction:column; border: 1px solid var(--border); border-radius: var(--radius-md);">
            <div style="position:relative; width:100%; padding-bottom:56.25%;">
              <iframe 
                src="${v.youtubeEmbedUrl}" 
                title="${v.title}"
                style="position:absolute; top:0; left:0; width:100%; height:100%; border:none; border-bottom:1px solid ${color.border};"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture" 
                allowfullscreen>
              </iframe>
            </div>
            <div class="vid-info" style="padding: 16px; background:linear-gradient(180deg, var(--bg-2), var(--bg-1));">
              <div class="vid-channel" style="color:${color.text}; font-weight:700; font-size:0.8rem; text-transform:uppercase; letter-spacing:0.5px; margin-bottom:6px;">
                ${v.channel || 'Educational Channel'}
              </div>
              <div class="vid-name" style="font-size:1.05rem; font-weight:600; color:var(--txt-1); margin-bottom:8px; line-height:1.4;">${v.title || 'Watch on YouTube'}</div>
              <div class="vid-relevance" style="font-size:0.9rem; color:var(--txt-2); line-height:1.5; margin-bottom:12px;">This curated video directly explores core themes related to your topic, highly recommended for visual reinforcement!</div>
              <div class="vid-search-hint" style="font-size:0.8rem; color:var(--txt-3); display:flex; align-items:center; gap:6px;">
                <span style="color:${color.text};">▶</span> Plays securely inside this website
              </div>
            </div>
          </div>`;
      }).join('');

      section.innerHTML = `
        <div class="vid-rec-section">
          <div class="vid-rec-header">
            <span class="vid-rec-icon">▶</span>
            <h3 class="vid-rec-title">Recommended Learning Videos</h3>
            <span class="vid-rec-badge">AI Curated</span>
          </div>
          <div class="vid-rec-grid" style="display:grid; grid-template-columns: repeat(auto-fit, minmax(320px, 1fr)); gap:24px;">${cards}</div>
          <p class="vid-rec-note">▶ AI Curated based on your specific learning needs</p>
        </div>`;
    } catch (err) {
      console.warn('[AdaptEd] Video rendering failed:', err);
      _renderVideoError(section, mod);
    }
  }

  function _renderVideoError(section, mod) {
    section.classList.remove('hidden');
    section.innerHTML = `
      <div class="vid-rec-section">
        <div class="vid-rec-header">
          <span class="vid-rec-icon">▶</span>
          <h3 class="vid-rec-title">Recommended Learning Videos</h3>
        </div>
        <div class="vid-error-state">
          <span class="vid-error-icon">📡</span>
          <p class="vid-error-msg">Couldn't load video recommendations right now.</p>
          <button class="btn btn-sm btn-secondary" onclick="App.retryVideos()">↺ Retry</button>
        </div>
      </div>`;
  }

  function retryVideos() {
    if (state.currentModule) _fetchAndRenderVideos(state.currentModule, true);
  }



  function _renderModuleContent(mod) {
    const el = document.getElementById('module-content');
    if (!el) return;

    let html = '';

    if (mod.overview) html += `<p class="mod-overview">${mod.overview}</p>`;

    // Concepts
    (mod.concepts || []).forEach((c, i) => {
      html += `
        <div class="concept-card cc-enter" style="animation-delay:${i * 0.08}s">
          <div class="cc-head">
            <div class="cc-num">${i + 1}</div>
            <h3 class="cc-name">${c.name}</h3>
          </div>
          <div class="cc-explanation">${(c.explanation || '').replace(/\n/g, '<br>')}</div>
          ${(c.keyPoints || []).length ? `
            <div class="cc-keypoints">
              <h4>Key Points</h4>
              <ul>${c.keyPoints.map(p => `<li>${p}</li>`).join('')}</ul>
            </div>` : ''}
          ${(c.examples || []).length ? `
            <div class="cc-examples">
              <h4>Examples</h4>
              ${c.examples.map(ex => `
                <div class="example-item">
                  <div class="ex-title">${ex.title}</div>
                  <div class="ex-body">${ex.description}</div>
                </div>`).join('')}
            </div>` : ''}
        </div>`;
    });

    // Reinforcement
    if ((mod.reinforcementContent || []).length) {
      html += `
        <div class="reinforcement-block">
          <div class="reinf-header"><span>🔄</span><h3>Reinforcement from Previous Module</h3></div>
          ${mod.reinforcementContent.map(rc => `
            <div class="reinf-card">
              <h4 class="reinf-topic">${rc.weakArea}</h4>
              <p>${rc.explanation}</p>
              ${(rc.additionalExamples || []).length ? `
                <div class="reinf-examples">
                  <strong>Additional Examples:</strong>
                  <ul>${rc.additionalExamples.map(ex => {
        if (typeof ex === 'string') return `<li>${ex}</li>`;
        if (ex && typeof ex === 'object') {
          if (ex.title && ex.description) return `<li><strong>${ex.title}:</strong> ${ex.description}</li>`;
          return `<li>${JSON.stringify(ex)}</li>`;
        }
        return '';
      }).join('')}</ul>
                </div>` : ''}
            </div>`).join('')}
        </div>`;
    }

    // Sources
    if ((mod.sources || []).length) {
      html += `
        <div class="sources-block">
          <h4>📚 Academic Sources</h4>
          ${mod.sources.map(s => `
            <div class="source-row">
              <div class="src-title">${s.title}</div>
              <div class="src-meta">${s.authors || ''} · ${s.journal || ''} · ${s.year || ''}</div>
            </div>`).join('')}
        </div>`;
    }

    el.innerHTML = html;
    setTimeout(() => document.querySelectorAll('.cc-enter').forEach(c => c.classList.add('cc-visible')), 50);
  }

  async function _fetchAndRenderImage(mod) {
    const section = document.getElementById('image-recommendation');
    if (!section) return;

    // Show skeleton
    section.classList.remove('hidden');
    section.innerHTML = `
      <div class="mod-banner sk-box" style="margin-bottom: 24px;"></div>`;

    try {
      // 1. Search Wikipedia for the closest article title using full-text search (handles any domain)
      const res = await fetch(`https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(mod.topic)}&utf8=&format=json&origin=*`);
      const data = await res.json();
      const title = data.query?.search?.[0]?.title;

      if (!title) throw new Error('No article found');

      // 2. Fetch the main image of that article
      const imgRes = await fetch(`https://en.wikipedia.org/w/api.php?action=query&titles=${encodeURIComponent(title)}&prop=pageimages&format=json&pithumbsize=1000&origin=*`);
      const imgData = await imgRes.json();

      const pages = imgData.query.pages;
      const pageId = Object.keys(pages)[0];
      const imgUrl = pages[pageId]?.thumbnail?.source;

      if (!imgUrl) throw new Error('No image available on Wikipedia page');

      section.innerHTML = `
        <div class="mod-banner" style="margin-bottom: 24px;">
          <img src="${imgUrl}" alt="${mod.topic} educational illustration" loading="lazy" style="object-fit: contain; background: var(--bg-1);" onerror="this.onerror=null; this.parentElement.style.display='none';" />
          <div style="position:absolute; bottom:5px; right:10px; font-size:0.75em; color:var(--txt-3); background:var(--bg-2); padding:4px 8px; border-radius:4px; opacity:0.9;">Source: Wikipedia</div>
        </div>`;
    } catch (err) {
      console.warn('[AdaptEd] Wikipedia Image fetch failed, falling back to AI generated image:', err);

      const prompt = `Abstract minimalist educational conceptual illustration of ${mod.topic}, no text, no letters, no words`;
      const fallbackUrl = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=860&height=300&nologo=true`;

      section.innerHTML = `
        <div class="mod-banner" style="margin-bottom: 24px;">
          <img src="${fallbackUrl}" alt="${mod.topic} conceptual illustration" loading="lazy" style="object-fit: cover; background: var(--bg-1);" onerror="this.onerror=null; this.parentElement.style.display='none';" />
          <div style="position:absolute; bottom:5px; right:10px; font-size:0.75em; color:var(--txt-3); background:var(--bg-2); padding:4px 8px; border-radius:4px; opacity:0.8;">Source: AI Generated</div>
        </div>`;
    }
  }

  // ── Quiz View ─────────────────────────────────────────────
  function _initQuiz() {
    const questions = state.currentQuiz;
    if (!questions || !questions.length) { navigate('module'); return; }
    Quiz.initQuiz(questions);
    _resetQuizSession();
    _renderQuestion();
  }

  function _resetQuizSession() {
    state.quizSession = { selectedOption: null, hintsUsed: false, attempts: 0 };
  }

  function _renderQuestion() {
    const q = Quiz.getCurrentQuestion();
    const prog = Quiz.getProgress();
    if (!q) return;

    _setText('quiz-progress-text', `${prog.current} / ${prog.total}`);
    _setText('quiz-concept-tag', q.concept);
    _setText('quiz-question-text', q.text);

    const pbar = document.getElementById('quiz-pbar');
    if (pbar) pbar.style.width = `${prog.percentage}%`;

    // Options
    const optEl = document.getElementById('quiz-options');
    if (optEl) {
      optEl.innerHTML = (q.options || []).map((opt, i) => `
        <button class="quiz-opt" id="qopt-${i}" onclick="App.selectOption(${i})">
          <span class="opt-letter">${String.fromCharCode(65 + i)}</span>
          <span class="opt-text">${opt}</span>
        </button>`).join('');
    }

    // Reset UI
    _hide('quiz-hint-box');
    _hide('quiz-next-btn');
    _hide('quiz-feedback');
    const hintBtn = document.getElementById('quiz-hint-btn');
    if (hintBtn) hintBtn.textContent = '💡 Show Hint';
    _resetQuizSession();

    // Timer
    _startTimer();
  }

  function _startTimer() {
    clearInterval(questionTimerInterval);
    questionSeconds = 0;
    const timerEl = document.getElementById('quiz-timer');
    questionTimerInterval = setInterval(() => {
      questionSeconds++;
      if (timerEl) {
        timerEl.textContent = UI.formatTime(questionSeconds);
        timerEl.className = questionSeconds > 60 ? 'quiz-timer clr-warn' : 'quiz-timer';
      }
    }, 1000);
  }

  function selectOption(index) {
    const q = Quiz.getCurrentQuestion();
    const sess = state.quizSession;

    // Strict one-attempt — first click locks everything
    if (sess.selectedOption !== null) return;

    clearInterval(questionTimerInterval);
    sess.selectedOption = index;          // Lock immediately
    sess.attempts = 1;

    const correct = index === q.correctIndex;

    // Style all options: dim unselected, mark chosen, reveal correct
    document.querySelectorAll('.quiz-opt').forEach(btn => {
      btn.style.pointerEvents = 'none';   // Disable further clicks
      btn.style.opacity = '0.5';
    });

    const chosenBtn = document.getElementById(`qopt-${index}`);
    const correctBtn = document.getElementById(`qopt-${q.correctIndex}`);

    // Always highlight the correct answer
    if (correctBtn) { correctBtn.style.opacity = '1'; correctBtn.classList.add('opt-correct'); }

    if (!correct && chosenBtn) {
      // Also mark the wrong one they picked
      chosenBtn.style.opacity = '1';
      chosenBtn.classList.add('opt-wrong');
    }

    // Show explanation as feedback
    _showFeedback(
      correct,
      correct
        ? `✓ Correct! ${q.explanation || ''}`
        : `✕ Incorrect. ${q.explanation || 'The highlighted option above is correct.'}`
    );

    _show('quiz-next-btn');
  }

  function _showFeedback(correct, msg) {
    const el = document.getElementById('quiz-feedback');
    if (!el) return;
    el.className = `quiz-feedback ${correct ? 'fb-correct' : 'fb-wrong'}`;
    el.innerHTML = `<span class="fb-icon">${correct ? '✓' : '✕'}</span><span>${msg}</span>`;
    el.classList.remove('hidden');
  }

  function showHint() {
    const q = Quiz.getCurrentQuestion();
    const box = document.getElementById('quiz-hint-box');
    const btn = document.getElementById('quiz-hint-btn');
    if (!box || !q) return;
    if (box.classList.contains('hidden')) {
      box.textContent = q.hint;
      box.classList.remove('hidden');
      if (btn) btn.textContent = '💡 Hide Hint';
      state.quizSession.hintsUsed = true;
    } else {
      box.classList.add('hidden');
      if (btn) btn.textContent = '💡 Show Hint';
    }
  }

  function nextQuestion() {
    Quiz.recordAnswer(state.quizSession.selectedOption ?? -1, state.quizSession.hintsUsed, state.quizSession.attempts);
    const more = Quiz.nextQuestion();
    if (more) {
      const area = document.getElementById('quiz-question-area');
      if (area) { area.classList.add('q-exit'); setTimeout(() => { area.classList.remove('q-exit'); _renderQuestion(); }, 280); }
      else _renderQuestion();
    } else {
      _completeQuiz();
    }
  }

  function _completeQuiz() {
    clearInterval(questionTimerInterval);
    const results = Quiz.getResults();
    state.quizResults = results;

    const user = Auth.getCurrentUser();
    if (user && state.currentModule) {
      const xp = Math.round(results.score * 2 + results.total * 10);
      Adaptive.recordPerformance(user.id, {
        moduleId: state.currentModule.id,
        topic: state.currentModule.topic,
        moduleIndex: state.currentModule.moduleIndex,
        score: results.score,
        questions: results.answers,
        completedAt: new Date().toISOString()
      });
      Auth.updateUser({
        totalModulesCompleted: (user.totalModulesCompleted || 0) + 1,
        totalXP: (user.totalXP || 0) + xp,
        currentModuleIndex: state.currentModule.moduleIndex + 1,
        difficulty: state.currentModule.difficulty
      });
      state.nextModuleParams = Adaptive.buildNextModuleParams(user.id, state.currentModule.topic, state.currentModule.difficulty);
    }
    _generateCompletionData(user, results);
    navigate('results');
  }

  async function _generateCompletionData(user, results) {
    state.completionData = null; // Clear old
    try {
      const concepts = (state.currentModule?.concepts || []).map(c => c.name);
      const data = {
        name: user.name,
        course: "Computer Science",
        unit: state.currentModule?.title || "Fundamentals",
        concepts: concepts,
        mastery: results.score,
        attention_logs: { totalTime: results.totalTime, hintRate: results.hintRate, avgTime: results.avgTime },
        goal: "Career Growth", // Mock goal
        weak_topics: results.weakConcepts
      };
      state.completionData = await API.generateUnitCompletionReport(data);
      console.log("[AdaptEd] Unit Completion Report ready:", state.completionData);

      // If we are currently on the completion view, re-initialize it to show data
      if (state.currentView === 'completion') {
        _initCompletion();
      }
    } catch (err) {
      console.warn("[AdaptEd] Unit Completion Report generation failed:", err);
      if (state.currentView === 'completion') {
        _setText('completion-subtitle', "Sorry, we couldn't generate your achievement report right now. You can still continue your journey.");
      }
    }
  }

  // ── Results View ─────────────────────────────────────────
  function _initResults() {
    const r = state.quizResults;
    const p = state.nextModuleParams;
    if (!r) return;

    const scoreEl = document.getElementById('results-score');
    if (scoreEl) setTimeout(() => UI.animateNumber(scoreEl, 0, r.score, 1000, '%'), 80);

    const msgEl = document.getElementById('results-msg');
    if (msgEl) {
      if (r.score >= 80) { msgEl.textContent = '🎉 Excellent!'; msgEl.className = 'results-msg clr-success'; UI.showConfetti(); }
      else if (r.score >= 60) { msgEl.textContent = '👍 Good Work!'; msgEl.className = 'results-msg clr-warn'; }
      else { msgEl.textContent = '💪 Keep Going!'; msgEl.className = 'results-msg clr-primary'; }
    }

    const statsEl = document.getElementById('results-stats');
    if (statsEl) {
      statsEl.innerHTML = `
        <div class="rs-stat"><span class="rs-val">${r.correct}/${r.total}</span><span class="rs-lbl">Correct</span></div>
        <div class="rs-stat"><span class="rs-val">${UI.formatTime(r.avgTime)}</span><span class="rs-lbl">Avg Time</span></div>
        <div class="rs-stat"><span class="rs-val">${Math.round(r.hintRate * 100)}%</span><span class="rs-lbl">Hint Usage</span></div>
        <div class="rs-stat"><span class="rs-val">${r.avgAttempts.toFixed(1)}</span><span class="rs-lbl">Avg Tries</span></div>`;
    }

    const weakEl = document.getElementById('results-weak');
    if (weakEl) {
      weakEl.innerHTML = r.weakConcepts.length
        ? `<h4>🎯 Focus Areas</h4><div class="weak-tags">${r.weakConcepts.map(c => `<span class="weak-tag">${c}</span>`).join('')}</div>`
        : `<p class="clr-success mt0">✓ Strong across all concepts!</p>`;
    }

    const adaptEl = document.getElementById('results-adapt');
    if (adaptEl && p) {
      adaptEl.innerHTML = `
        <h4>🔮 Next Module</h4>
        <div class="adapt-row"><span>Difficulty:</span> <span class="diff-badge diff-${p.difficulty}">${UI.capitalize(p.difficulty)}</span></div>
        ${p.adaptations?.length ? `<ul class="adapt-list">${p.adaptations.map(a => `<li>→ ${a}</li>`).join('')}</ul>` : ''}`;
    }
  }

  // ── Profile View ─────────────────────────────────────────
  function _initProfile() {
    const user = Auth.getCurrentUser();
    if (!user) return;
    _setText('profile-name', user.name);
    _setText('profile-email', user.email);
    _setText('profile-joined', `Joined ${new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}`);
    _setText('profile-xp', (user.totalXP || 0).toLocaleString());
    _setText('profile-mods', user.totalModulesCompleted || 0);

    // API key status
    const keyEl = document.getElementById('profile-apikey-status');
    if (keyEl) {
      const has = !!API.getApiKey();
      keyEl.textContent = has ? '● API Key Configured' : '○ No API Key';
      keyEl.className = has ? 'api-status api-ok' : 'api-status api-missing';
    }
    Dashboard.renderEducationPlan(Adaptive.getLearningPlan(user.id));
  }

  async function _initCompletion() {
    console.log("[AdaptEd] Initializing Completion View...");
    const user = Auth.getCurrentUser();
    const moduleTitle = state.currentModule?.title || 'Current Unit';
    const topic = state.currentModule?.topic || user?.currentTopic || 'General';
    const grid = document.querySelector('.completion-card-grid') || document.querySelector('.completion-grid');
    const subTitle = document.getElementById('completion-subtitle');

    const _attachListeners = () => {
      const btnLink = document.getElementById('btn-view-linkedin-v2');
      const btnNote = document.getElementById('btn-view-notes-v2');
      const btnMent = document.getElementById('btn-view-mentor-v2');
      const btnAttn = document.getElementById('btn-view-attention-v2');

      if (btnLink) {
        btnLink.onclick = (e) => {
          e.preventDefault(); e.stopPropagation();
          const report = state.completionData;
          if (!report) { UI.showToast("Synthesizing achievement...", "info"); return; }
          const fullPost = `${report.linkedin_post?.content}\n\n${report.linkedin_post?.hashtags?.join(' ')}`;
          window.open(`https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(fullPost)}`, '_blank');
        };
      }
      
      if (btnNote) {
        btnNote.onclick = (e) => {
          e.preventDefault(); e.stopPropagation();
          const report = state.completionData;
          if (!report) { UI.showToast("Compiling study notes...", "info"); return; }
          const noteWindow = window.open('', '_blank');
          const content = `
            <html>
              <head>
                <title>AI Study Notes — ${report.unit}</title>
                <style>
                  body { font-family: 'Inter', system-ui, sans-serif; padding: 60px; color: #1e293b; line-height: 1.6; }
                  .container { max-width: 800px; margin: 0 auto; }
                  .header { border-bottom: 2px solid #6366f1; padding-bottom: 20px; margin-bottom: 40px; }
                  h1 { color: #6366f1; margin: 0; }
                  .section { margin-bottom: 30px; background: white; padding: 25px; border-radius: 16px; border: 1px solid #e2e8f0; }
                  .section-title { font-weight: 800; text-transform: uppercase; font-size: 0.8rem; color: #6366f1; letter-spacing: 1px; margin-bottom: 15px; }
                  ul { padding-left: 20px; }
                  li { margin-bottom: 10px; }
                  .flashcard { background: #f8fafc; padding: 15px; border-left: 4px solid #6366f1; margin-bottom: 15px; border-radius: 8px; }
                  .no-print { position: fixed; top: 20px; right: 20px; padding: 12px 24px; background: #6366f1; color: white; border-radius: 12px; font-weight: bold; cursor: pointer; border: none; box-shadow: 0 4px 6px rgba(0,0,0,0.1); }
                  @media print { .no-print { display: none; } body { padding: 0; } }
                </style>
              </head>
              <body>
                <button class="no-print" onclick="window.print()">🖨️ Export as PDF</button>
                <div class="container">
                  <div class="header">
                    <h1>📚 AI Study Notes</h1>
                    <p>${report.course} — Unit: ${report.unit}</p>
                  </div>
                  <div class="section">
                    <div class="section-title">Core Key Concepts</div>
                    <ul>${report.notes.key_concepts.map(c => `<li>${c}</li>`).join('')}</ul>
                  </div>
                  <div class="section">
                    <div class="section-title">Deep-Dive Examples</div>
                    <p>${report.notes.examples[0]}</p>
                  </div>
                  <div class="section">
                    <div class="section-title">Verification Flashcards</div>
                    ${report.notes.flashcards.map(f => `
                      <div class="flashcard">
                        <b>Q:</b> ${f.q}<br>
                        <b>A:</b> ${f.a}
                      </div>
                    `).join('')}
                  </div>
                </div>
              </body>
            </html>
          `;
          noteWindow.document.write(content);
          noteWindow.document.close();
        };
      }
      
      if (btnMent) {
        btnMent.onclick = (e) => {
          e.preventDefault(); e.stopPropagation();
          window.open('/student/community', '_blank');
        };
      }
      
      if (btnAttn) {
        btnAttn.onclick = (e) => {
          e.preventDefault(); e.stopPropagation();
          const report = state.completionData;
          if (!report) { UI.showToast("Gathering attention data...", "info"); return; }
          const reportWindow = window.open('', '_blank');
          const content = `<html><head><title>Neural Performance</title><style>body{font-family:sans-serif;padding:50px;background:#f8fafc;} .card{background:white;padding:40px;border-radius:24px;box-shadow:0 10px 15px -3px rgba(0,0,0,0.1);max-width:600px;margin:0 auto;} h1{color:#6366f1;}</style></head><body><div class="card"><h1>🎯 Neural Performance</h1><p>Module: ${report.unit}</p><hr><p>Focus: ${report.attention_report.focus_score}%</p><p>Engagement: ${report.attention_report.engagement}</p></div></body></html>`;
          reportWindow.document.write(content);
          reportWindow.document.close();
        };
      }
    };

    if (state.completionData) {
      if (grid) grid.style.opacity = '1';
      if (subTitle) subTitle.textContent = `Unit "${moduleTitle}" mastered. Your professional report is ready.`;
      _attachListeners();
      return;
    }

    if (grid) grid.style.opacity = '0.5';
    if (subTitle) subTitle.textContent = "Analyzing performance & synthesizing vocational insights... 🚀";

    try {
      const results = state.quizResults || { score: 85, correct: 8, total: 10, time: 240, weakTopics: [] };
      const reportData = {
        name: user?.name || 'Student',
        course: topic,
        unit: moduleTitle,
        concepts: (state.currentModule?.concepts || ['Core Concepts']).map(c => typeof c === 'string' ? c : c.title),
        mastery: results.score,
        attention_logs: [],
        goal: user?.careerGoal || 'Professional Success',
        weak_topics: results.weakTopics || []
      };

      const report = await API.generateUnitCompletionReport(reportData);
      state.completionData = report;
      _saveSession();

      if (grid) grid.style.opacity = '1';
      if (subTitle) subTitle.textContent = `Unit "${moduleTitle}" mastered. Your professional report is ready.`;
      _attachListeners();
      UI.showToast("Personalized AI report ready! 🎯", "success", 2000);
    } catch (err) {
      console.error("[AdaptEd] Completion analysis failed:", err);
      if (subTitle) subTitle.textContent = "Unit mastered!";
      if (grid) grid.style.opacity = '1';
      _attachListeners();
    }
  }

  function _showCompletionDetail(e, type) {
    if (e) {
      e.preventDefault();
      e.stopPropagation();
    }

    const report = state.completionData;
    if (!report) {
      UI.showToast("Synthesizing your achievement... 🚀", "info");
      return;
    }

    const overlay = document.getElementById('completion-modal-overlay');
    const content = document.getElementById('completion-modal-content');
    if (!overlay || !content) return;

    content.innerHTML = '';
    overlay.classList.remove('hidden');

    const header = document.createElement('div');
    header.className = 'modal-premium-header';

    switch (type) {
      case 'linkedin': _renderLinkedInDetail(content, header, report); break;
      case 'notes': _renderNotesDetail(content, header, report); break;
      case 'mentor': _renderMentorDetail(content, header, report); break;
      case 'attention': _renderAttentionDetail(content, header, report); break;
    }
  }

  function _renderLinkedInDetail(container, header, report) {
    header.innerHTML = `
      <div class="header-icon linkedin-bg">
        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/></svg>
      </div>
      <div class="header-text">
        <h3>LinkedIn Creator Agent</h3>
        <p>Your vocational milestone is ready to share</p>
      </div>
    `;
    const user = Auth.getCurrentUser() || { name: 'Student' };
    const postContent = report.linkedin_post?.content || "Just mastered a new module on AdaptEd! 🚀";
    const tags = Array.isArray(report.linkedin_post?.hashtags) ? report.linkedin_post.hashtags.join(' ') : "#Learning";
    const fullPost = `${postContent}\n\n${tags}`;

    const body = document.createElement('div');
    body.className = 'modal-premium-body';
    body.innerHTML = `
      <div class="li-post-preview">
        <div class="li-post-auth">
          <div class="li-auth-avatar">${user.name[0]}</div>
          <div class="li-auth-meta">
            <strong>${user.name}</strong>
            <span>Adaptive Learner • Just now • 🌍</span>
          </div>
        </div>
        <div class="li-post-text">${postContent.replace(/\n/g, '<br>')}</div>
        <div class="li-post-tags">${tags}</div>
      </div>
      <div class="li-post-actions">
        <button type="button" class="btn btn-primary btn-lg" id="btn-pub-li">🚀 Publish to Feed</button>
        <button type="button" class="btn btn-outline btn-lg" id="btn-copy-li">📋 Copy Content</button>
      </div>
    `;
    container.appendChild(header);
    container.appendChild(body);

    document.getElementById('btn-pub-li').addEventListener('click', () => {
      window.open(`https://www.linkedin.com/feed/?shareActive=true&text=${encodeURIComponent(fullPost)}`, '_blank');
      UI.showToast("Opening LinkedIn... 🚀", "success");
    });
    document.getElementById('btn-copy-li').addEventListener('click', () => {
      UI.copyToClipboard(fullPost);
      UI.showToast("Post content copied! 📋", "success");
    });
  }

  function _renderNotesDetail(container, header, report) {
    header.innerHTML = `<div class="header-icon notes-bg">📝</div><div class="header-text"><h3>Smart Study Notes</h3><p>AI-synthesized summary</p></div>`;
    const body = document.createElement('div');
    body.className = 'modal-premium-body';
    body.innerHTML = `
      <div class="premium-notes-section">
        <div class="pns-title">Key Core Concepts</div>
        <ul>${report.notes?.key_concepts?.map(c => `<li>${c}</li>`).join('') || '<li>General Concepts</li>'}</ul>
      </div>
      <div class="premium-notes-section">
        <div class="pns-title">Mastery Checkpoints</div>
        <div class="pns-flash-grid">${report.notes?.flashcards?.map(f => `<div class="premium-flashcard"><div class="fc-q"><span>Q</span> ${f.q}</div><div class="fc-a"><span>A</span> ${f.a}</div></div>`).join('') || ''}</div>
      </div>
      <div class="li-post-actions"><button type="button" class="btn btn-outline btn-lg" onclick="window.print()">🖨️ Save as PDF</button></div>
    `;
    container.appendChild(header);
    container.appendChild(body);
  }

  function _renderMentorDetail(container, header, report) {
    header.innerHTML = `<div class="header-icon mentor-bg">👨‍🏫</div><div class="header-text"><h3>Career Path Advisory</h3><p>Next steps from AI Mentor</p></div>`;
    const body = document.createElement('div');
    body.className = 'modal-premium-body';
    const advisory = report.mentor_recommendation || { message: "Keep exploring!", priority: "low" };
    body.innerHTML = `
      <div class="mentor-premium-card">
        <div class="mpc-priority badge-${advisory.priority}">${advisory.priority.toUpperCase()} PRIORITY</div>
        <p>"${advisory.message}"</p>
        <div class="mpc-action"><button type="button" class="btn btn-primary btn-lg" onclick="App.navigate('dashboard')">Find an Expert Mentor</button></div>
      </div>
    `;
    container.appendChild(header);
    container.appendChild(body);
  }

  function _renderAttentionDetail(container, header, report) {
    header.innerHTML = `<div class="header-icon attention-bg">🎯</div><div class="header-text"><h3>Neural Performance</h3><p>Cognitive metrics</p></div>`;
    const body = document.createElement('div');
    body.className = 'modal-premium-body';
    const attn = report.attention_report || { focus_score: 85, engagement: 'High', cognitive_load: 'Substantial' };
    body.innerHTML = `
      <div class="attn-premium-grid">
        <div class="attn-stat"><div class="attn-val">${attn.focus_score}%</div><div class="attn-lbl">Focus</div></div>
        <div class="attn-stat"><div class="attn-val" style="font-size: 1.2rem;">${attn.engagement}</div><div class="attn-lbl">Engagement</div></div>
        <div class="attn-stat"><div class="attn-val" style="font-size: 1.2rem;">${attn.cognitive_load}</div><div class="attn-lbl">Load</div></div>
      </div>
      <div class="attn-p-chart-dummy"><div class="bar-chart-dummy">${[40, 70, 85, 90, 80, 95].map(h => `<div class="bar" style="height: ${h}%"></div>`).join('')}</div><span>Timeline Focus</span></div>
    `;
    container.appendChild(header);
    container.appendChild(body);
  }

  function _closeCompletionModal() {
    const overlay = document.getElementById('completion-modal-overlay');
    if (overlay) overlay.classList.add('hidden');
  }

  // ── Auth Handlers ─────────────────────────────────────────
  function handleAuthForm(e, mode) {
    e.preventDefault();
    const form = e.target;
    try {
      let user;
      if (mode === 'signup') {
        user = Auth.signup(
          form.querySelector('[name=name]').value,
          form.querySelector('[name=email]').value,
          form.querySelector('[name=password]').value
        );
        UI.showToast(`Welcome to AdaptEd, ${user.name}! 🎉`, 'success');
      } else {
        user = Auth.login(
          form.querySelector('[name=email]').value,
          form.querySelector('[name=password]').value
        );
        UI.showToast(`Welcome back, ${user.name}!`, 'success');
      }
      API.getApiKey() ? navigate('dashboard') : navigate('dashboard');
    } catch (err) {
      UI.showToast(err.message, 'error');
    }
  }

  // ── Module Generation ─────────────────────────────────────
  async function generateModule() {
    const user = Auth.getCurrentUser();
    if (!user) { navigate('auth'); return; }
    if (!API.getApiKey()) { UI.showToast('API key missing', 'error'); return; }

    const inp = document.getElementById('dash-topic-input') ||
      document.getElementById('topic-input-modal');
    const topic = inp?.value?.trim();
    if (!topic) { UI.showToast('Please enter a topic', 'warning'); return; }

    // Count only modules for THIS topic → always starts at 0 for a new topic
    const topicHistory = Adaptive.getTopicPerformance(user.id, topic);
    const modIdx = topicHistory.length;
    let params = { reinforceTopics: [], includeExtraExamples: false, includeStepByStep: false };
    let diff = user.difficulty || 'intermediate';

    if (modIdx > 0) {
      const np = Adaptive.buildNextModuleParams(user.id, topic, diff);
      params = np;
      diff = np.difficulty;
    }

    UI.showLoading(`Generating Module ${modIdx + 1} on "${topic}"…`);
    try {
      state.currentModule = await API.generateModule(topic, diff, params.reinforceTopics, modIdx, params);
      Auth.updateUser({ currentTopic: topic });
      UI.hideLoading();
      navigate('module');
    } catch (err) {
      UI.hideLoading();
      UI.showToast(err.message, 'error', 7000);
      if (err.message.toLowerCase().includes('api key')) navigate('onboarding');
    }
  }

  async function startQuiz() {
    const mod = state.currentModule;
    if (!mod) return;
    const numQ = state.nextModuleParams?.numQuestions || 5;
    const concepts = (mod.concepts || []).map(c => c.name);

    UI.showLoading('Generating adaptive quiz…');
    try {
      state.currentQuiz = await API.generateQuiz(mod.topic, concepts, mod.difficulty, numQ);
      UI.hideLoading();
      navigate('quiz');
    } catch (err) {
      UI.hideLoading();
      UI.showToast(err.message, 'error', 7000);
    }
  }

  async function continueToNextModule() {
    const user = Auth.getCurrentUser();
    if (!user) { navigate('auth'); return; }
    if (!API.getApiKey()) { UI.showToast('API key missing', 'error'); return; }

    const topic = state.currentModule?.topic || user.currentTopic;
    if (!topic) { navigate('dashboard'); return; }

    // Count only modules for THIS topic so the index stays topic-scoped
    const topicHistory = Adaptive.getTopicPerformance(user.id, topic);
    const modIdx = topicHistory.length;
    const params = state.nextModuleParams || Adaptive.buildNextModuleParams(user.id, topic, user.difficulty);

    UI.showLoading(`Building Module ${modIdx + 1} on "${topic}" adapted to your performance…`);
    try {
      state.currentModule = await API.generateModule(topic, params.difficulty, params.reinforceTopics, modIdx, params);
      UI.hideLoading();
      navigate('module');
    } catch (err) {
      UI.hideLoading();
      UI.showToast(err.message, 'error', 7000);
    }
  }

  function saveApiKey() {
    const key = document.getElementById('api-key-input')?.value?.trim();
    if (!key || key.length < 8) { UI.showToast('Please enter a valid API key', 'warning'); return; }
    API.setApiKey(key);
    // Also save the chosen model
    const modelSel = document.getElementById('model-select');
    if (modelSel?.value) API.setModel(modelSel.value);
    UI.showToast('API key saved! You\'re all set 🚀', 'success');
    navigate('dashboard');
  }

  function updateApiKey() {
    const key = document.getElementById('profile-key-input')?.value?.trim();
    if (!key || key.length < 8) { UI.showToast('Please enter a valid API key', 'warning'); return; }
    API.setApiKey(key);
    UI.showToast('API key updated!', 'success');
    navigate('profile');
  }

  // Navigate to onboarding in "change" mode (from dashboard 🔑 button)
  function changeApiKey() {
    navigate('onboarding');
    // Wait for view to render then configure it
    setTimeout(_initOnboarding, 180);
  }

  // Set up the onboarding screen dynamically (first setup vs. change mode)
  function _initOnboarding() {
    const existingKey = API.getApiKey();
    const isChanging = !!existingKey;

    const titleEl = document.getElementById('onboard-title');
    const subEl = document.getElementById('onboard-sub');
    const iconEl = document.getElementById('onboard-icon');
    const banner = document.getElementById('onboard-current-key-banner');
    const preview = document.getElementById('onboard-current-key-preview');
    const backBtn = document.getElementById('onboard-back-btn');
    const inp = document.getElementById('api-key-input');

    if (!titleEl) return;

    // Sync model dropdown to current stored model
    const modelSel = document.getElementById('model-select');
    if (modelSel) modelSel.value = API.getModel();

    if (isChanging) {
      titleEl.textContent = 'Change API Key';
      iconEl.textContent = '🔄';
      subEl.textContent = 'Replace your current Gemini API key with a new one. Your learning progress will be preserved.';
      // Show masked current key preview
      const masked = existingKey.slice(0, 6) + '…' + existingKey.slice(-4);
      if (preview) preview.textContent = `Current key: ${masked}`;
      if (banner) banner.classList.remove('hidden');
      if (backBtn) backBtn.style.display = 'flex';
      if (inp) inp.value = '';
    } else {
      titleEl.textContent = 'Connect Your AI Engine';
      iconEl.textContent = '🔑';
      subEl.textContent = 'AdaptEd uses Google Gemini to generate verified academic content and adaptive quizzes. Your API key is stored only in your browser — never sent to any server.';
      if (banner) banner.classList.add('hidden');
      if (backBtn) backBtn.style.display = 'none';
    }
  }

  // Clear the stored key and refresh the onboarding screen
  function clearStoredApiKey() {
    API.clearApiKey();
    UI.showToast('API key cleared', 'info');
    _initOnboarding();
    const inp = document.getElementById('api-key-input');
    if (inp) inp.value = '';
  }

  function logout() {
    Auth.logout();
    Object.assign(state, { currentView: 'landing', currentModule: null, currentQuiz: null, quizResults: null, nextModuleParams: null });
    navigate('landing');
    UI.showToast('Logged out successfully', 'info');
  }

  // ── Helpers ───────────────────────────────────────────────
  function _setText(id, text) {
    const el = document.getElementById(id);
    if (el) el.textContent = text;
  }
  function _show(id) { const el = document.getElementById(id); if (el) el.classList.remove('hidden'); }
  function _hide(id) { const el = document.getElementById(id); if (el) el.classList.add('hidden'); }

  function _updateNavUser(user) {
    _setText('nav-username', user.name);
    const av = document.getElementById('nav-avatar');
    if (av) av.textContent = user.name.charAt(0).toUpperCase();
  }

  // ── Bootstrap ─────────────────────────────────────────────
  function init() {
    // Auth tabs
    document.querySelectorAll('.auth-tab').forEach(tab => {
      tab.addEventListener('click', () => {
        document.querySelectorAll('.auth-tab').forEach(t => t.classList.remove('tab-active'));
        document.querySelectorAll('.auth-pane').forEach(p => p.classList.remove('pane-active'));
        tab.classList.add('tab-active');
        const pane = document.getElementById(`${tab.dataset.tab}-pane`);
        if (pane) pane.classList.add('pane-active');
      });
    });

    document.getElementById('login-form')?.addEventListener('submit', e => handleAuthForm(e, 'login'));
    document.getElementById('signup-form')?.addEventListener('submit', e => handleAuthForm(e, 'signup'));
    document.getElementById('save-api-key-btn')?.addEventListener('click', saveApiKey);
    document.getElementById('update-api-key-btn')?.addEventListener('click', updateApiKey);
    document.getElementById('nav-change-key-btn')?.addEventListener('click', changeApiKey);
    document.getElementById('onboard-clear-key-btn')?.addEventListener('click', clearStoredApiKey);
    document.getElementById('onboard-back-btn')?.addEventListener('click', () => navigate('dashboard'));
    document.getElementById('start-quiz-btn')?.addEventListener('click', startQuiz);
    document.getElementById('quiz-next-btn')?.addEventListener('click', nextQuestion);
    document.getElementById('quiz-hint-btn')?.addEventListener('click', showHint);
    document.getElementById('next-module-btn')?.addEventListener('click', () => navigate('completion'));
    document.getElementById('btn-close-modal')?.addEventListener('click', _closeCompletionModal);
    document.querySelectorAll('[data-nav="dashboard"]').forEach(el => {
      el.addEventListener('click', () => navigate('dashboard'));
    });
    document.querySelector('#view-completion .btn-lg')?.addEventListener('click', continueToNextModule);

    // Listeners are already attached in _initCompletion via _attachListeners to handle dynamic data.
    // We only keep the static ones here.
    document.getElementById('logout-btn')?.addEventListener('click', logout);
    document.getElementById('nav-logout-btn')?.addEventListener('click', logout);
    document.getElementById('generate-module-btn')?.addEventListener('click', generateModule);

    // Suggested topics
    document.querySelectorAll('.topic-chip').forEach(chip => {
      chip.addEventListener('click', () => {
        const inp = document.getElementById('dash-topic-input');
        if (inp) inp.value = chip.dataset.topic;
        inp?.focus();
      });
    });

    // Nav links
    document.querySelectorAll('[data-nav]').forEach(el => {
      el.addEventListener('click', () => navigate(el.dataset.nav));
    });

    // Keyboard: enter on topic input
    document.getElementById('dash-topic-input')?.addEventListener('keydown', e => {
      if (e.key === 'Enter') generateModule();
    });

    // API key visibility toggle
    document.querySelectorAll('.toggle-key-vis').forEach(btn => {
      btn.addEventListener('click', () => {
        const inp = btn.previousElementSibling;
        if (!inp) return;
        inp.type = inp.type === 'password' ? 'text' : 'password';
        btn.textContent = inp.type === 'password' ? '👁' : '🙈';
      });
    });

    // Initial navigation
    if (Auth.isLoggedIn()) {
      if (_loadSession()) {
        const validViews = ['dashboard', 'module', 'quiz', 'results', 'completion', 'profile'];
        const view = validViews.includes(state.currentView) ? state.currentView : 'dashboard';
        navigate(view);
      } else {
        navigate('dashboard');
      }
    } else {
      localStorage.removeItem('adapted_state');
      navigate('dashboard');
    }
  }

  return {
    init, navigate, logout,
    selectOption, nextQuestion, showHint,
    generateModule, startQuiz, continueToNextModule,
    saveApiKey, updateApiKey, changeApiKey, clearStoredApiKey,
    retryVideos, _closeCompletionModal
  };
})();

document.addEventListener('DOMContentLoaded', App.init);
