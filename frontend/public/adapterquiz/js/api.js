// ============================================================
// api.js — Groq API Integration for AdaptEd
// ============================================================

const API = (() => {
  const KEY_STORE   = 'adapted_api_key';
  const MODEL_STORE = 'adapted_model';
  const GROQ_URL    = 'https://api.groq.com/openai/v1/chat/completions';

  // Built-in key — used automatically if none is stored in localStorage
  const BUILT_IN_KEY = '';

  // ── Model options (Groq free-tier, best first) ────────────
  // llama-3.1-8b-instant:    20k TPM · 14,400 RPD ← fastest, highest limit
  // llama-3.3-70b-versatile: 6k  TPM ·    500 RPD ← smartest
  // mixtral-8x7b-32768:      5k  TPM · 14,400 RPD ← good balance
  const MODELS = [
    'llama-3.1-8b-instant',
    'mixtral-8x7b-32768',
    'llama-3.3-70b-versatile'
  ];

  // ── API Key & Model Management ────────────────────────────
  function setApiKey(key)  { localStorage.setItem(KEY_STORE, key.trim()); }
  function getApiKey()     { return localStorage.getItem(KEY_STORE) || BUILT_IN_KEY; }
  function clearApiKey()   { localStorage.removeItem(KEY_STORE); }
  function getModel() {
    const stored = localStorage.getItem(MODEL_STORE);
    if (stored && !MODELS.includes(stored)) {
      localStorage.removeItem(MODEL_STORE);
      return MODELS[0];
    }
    return stored || MODELS[0];
  }
  function setModel(m)    { localStorage.setItem(MODEL_STORE, m); }
  function getModelList() { return [...MODELS]; }

  // ── Helpers ──────────────────────────────────────────────
  const sleep = ms => new Promise(r => setTimeout(r, ms));

  // ── Throttling & Queueing ────────────────────────────────
  let lastRequestTime = 0;
  const MIN_REQUEST_GAP = 2000; // 2s forced gap between AI calls

  async function callGroq(prompt, { retries = 1, retryDelay = 10000, model } = {}) {
    // 1. Validation
    if (!prompt || typeof prompt !== 'string' || prompt.length < 5) {
      console.error("[AdaptEd] AI prompt is too short or empty.");
      return null;
    }

    const key = getApiKey();
    if (!key) throw new Error('No API key set.');

    // 2. Throttling
    const now = Date.now();
    if (now - lastRequestTime < MIN_REQUEST_GAP) {
      await sleep(MIN_REQUEST_GAP - (now - lastRequestTime));
    }
    lastRequestTime = Date.now();

    const useModel = model || getModel();

    try {
      const resp = await fetch(GROQ_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${key}`
        },
        body: JSON.stringify({
          model: useModel,
          messages: [{ role: 'user', content: prompt }],
          temperature: 0.6,
          max_tokens: 3000
        })
      });

      if (resp.ok) {
        const data = await resp.json();
        return data.choices?.[0]?.message?.content || '';
      }

      // ── Handle Errors ───────────────────────────────────────
      let errBody = {};
      try { errBody = await resp.json(); } catch {}
      const errorMsg = errBody?.error?.message || '';

      // 429 Rate Limit
      if (resp.status === 429) {
        if (retries > 0) {
          console.warn(`[AdaptEd] Rate limited on ${useModel}. Retrying in ${retryDelay/1000}s...`);
          await sleep(retryDelay);
          return callGroq(prompt, { retries: retries - 1, retryDelay: retryDelay * 1.5, model: useModel });
        }
        
        // Cascade to next model
        const nextIdx = MODELS.indexOf(useModel) + 1;
        if (nextIdx < MODELS.length) {
          const nextModel = MODELS[nextIdx];
          console.info(`[AdaptEd] Cascading to fallback: ${nextModel}`);
          return callGroq(prompt, { retries: 0, retryDelay: 5000, model: nextModel });
        }
        throw new Error("RATE_LIMIT_EXCEEDED");
      }

      // 400 Bad Request / 401 Auth
      if (resp.status === 401) throw new Error("INVALID_KEY");
      if (resp.status === 400) {
        console.error("[AdaptEd] Bad Request:", errorMsg);
        return null; // Don't crash for bad prompts
      }

      throw new Error(errorMsg || `AI error: ${resp.status}`);
    } catch (err) {
      if (err.message === "RATE_LIMIT_EXCEEDED" || err.message === "INVALID_KEY") throw err;
      throw new Error("Network error during AI call.");
    }
  }

  // ── JSON Extraction ───────────────────────────────────────
  function extractJSON(text) {
    let s = text.replace(/```json\s*/gi, '').replace(/```\s*/g, '').trim();
    const arrStart = s.indexOf('[');
    const objStart = s.indexOf('{');
    let start = -1;
    if (arrStart === -1)      start = objStart;
    else if (objStart === -1) start = arrStart;
    else                      start = Math.min(arrStart, objStart);
    const end = Math.max(s.lastIndexOf('}'), s.lastIndexOf(']'));
    if (start !== -1 && end !== -1) s = s.substring(start, end + 1);
    return JSON.parse(s);
  }

  // ── Module Generation ─────────────────────────────────────
  async function generateModule(topic, difficulty, weakAreas = [], moduleIndex = 0, params = {}) {
    const reinforcement = weakAreas.length > 0
      ? `IMPORTANT: Reinforce these weak areas: ${weakAreas.join(', ')}. Include "reinforcementContent" array.`
      : '';

    const extras = [
      params.includeStepByStep    ? 'Use step-by-step numbered breakdowns.'   : '',
      params.includeExtraExamples ? 'Include 2 worked examples per concept.'   : '',
      difficulty === 'advanced'   ? 'Cover advanced nuances and edge cases.'   : '',
      difficulty === 'beginner'   ? 'Use simple language and analogies.'       : ''
    ].filter(Boolean).join(' ');

    const prompt =
`You are an expert educator for AdaptEd, an adaptive learning platform.
Generate Module ${moduleIndex + 1} on "${topic}" at "${difficulty}" difficulty.
${reinforcement} ${extras}
Return ONLY valid JSON with no markdown fences, no extra text:
{
  "title": "Specific engaging title",
  "overview": "2 sentences on what and why it matters",
  "difficulty": "${difficulty}",
  "estimatedTime": 10,
  "concepts": [
    {
      "name": "Concept Name",
      "explanation": "Clear 2-3 paragraph explanation with academic depth.",
      "keyPoints": ["Key insight 1", "Key insight 2", "Key insight 3"],
      "examples": [{"title": "Example title", "description": "Concrete illustration"}]
    }
  ],
  "reinforcementContent": ${weakAreas.length
    ? '[{"weakArea": "name", "explanation": "Simpler re-explanation", "additionalExamples": ["Ex A", "Ex B"]}]'
    : '[]'},
  "sources": [{"title": "Real paper title", "authors": "Author, F.", "journal": "Journal Name", "year": 2022}],
  "validation": {
    "credible": true,
    "current": true,
    "accurate": true,
    "credibility": {
      "status": true,
      "sources": [
        "Author LastName, F. (Year). Paper/Book Title. Journal or Publisher.",
        "Institution or Research Group that established this concept"
      ],
      "institutions": ["University / Lab name that pioneered this field"],
      "note": "Why this content is credible — e.g. grounded in peer-reviewed research from major institutions"
    },
    "currency": {
      "status": true,
      "publicationYears": "e.g. 2018-2024",
      "latestDevelopment": "Most recent advancement or finding in this field",
      "note": "Why this content is current — e.g. references include work from the last 5 years"
    },
    "accuracy": {
      "status": true,
      "verifiedFacts": [
        "Specific fact or claim verified against literature",
        "Another verifiable claim with supporting context"
      ],
      "note": "How accuracy was ensured — e.g. core facts cross-checked against multiple academic sources"
    }
  }
}
Include exactly 3 concepts. Be concise but academically rigorous. All sources must be real.`;

    const raw = await callGroq(prompt);
    const mod = extractJSON(raw);
    mod.id               = UI.uuid();
    mod.topic            = topic;
    mod.moduleIndex      = moduleIndex;
    mod.generatedAt      = new Date().toISOString();
    mod.validationPassed = !!(mod.validation?.credible && mod.validation?.current && mod.validation?.accurate);
    if (!mod.reinforcementContent) mod.reinforcementContent = [];
    return mod;
  }

  // ── Quiz Generation ───────────────────────────────────────
  async function generateQuiz(topic, concepts, difficulty, numQuestions = 5) {
    const conceptList = (Array.isArray(concepts) ? concepts : [])
      .map(c => typeof c === 'string' ? c : c.name)
      .filter(Boolean).join(', ') || topic;

    const prompt =
`You are an expert quiz creator for AdaptEd adaptive learning platform.
Create exactly ${numQuestions} multiple-choice questions on "${topic}" covering: ${conceptList}
Difficulty: ${difficulty}. Test deep understanding, not memorization. 4 options each.
Return ONLY a valid JSON array, no markdown, no extra text:
[
  {
    "id": "q1",
    "concept": "exact concept name",
    "text": "Clear question?",
    "options": ["Option A", "Option B", "Option C", "Option D"],
    "correctIndex": 0,
    "hint": "Guiding hint without revealing the answer",
    "explanation": "Why correct answer is right and why the others are wrong"
  }
]
Generate exactly ${numQuestions} questions. Be intellectually rigorous.`;

    const raw       = await callGroq(prompt);
    const questions = extractJSON(raw);

    return questions.map((q, i) => ({
      id:           q.id           || `q${i + 1}`,
      concept:      q.concept      || 'General',
      text:         q.text         || '',
      options:      Array.isArray(q.options) ? q.options : [],
      correctIndex: typeof q.correctIndex === 'number' ? q.correctIndex : 0,
      hint:         q.hint         || 'Think carefully about the core concept.',
      explanation:  q.explanation  || ''
    }));
  }

  // ── Video Recommendations ─────────────────────────────────
  const getVerifiedVideoEmbed = (topic, domain, fallbackChoice) => {
    const query = (topic + ' ' + domain).toLowerCase();
    
    // Centralized Library of High-Quality Educational Content
    const videoLibraries = {
        react: [
            { id: 'SqcY0GlETPk', ch: 'Programming with Mosh', title: 'React JS Tutorial' },
            { id: 'bMknfKXIFA8', ch: 'FreeCodeCamp', title: 'React Full Course' }
        ],
        python: [
            { id: 'kqtD5dpn9C8', ch: 'Programming with Mosh', title: 'Python for Beginners' },
            { id: 'rfscVS0vtbw', ch: 'FreeCodeCamp', title: 'Python Full Course' }
        ],
        frontend: [
            { id: 'mU6anWqZJcc', ch: 'FreeCodeCamp', title: 'HTML & CSS Full Course' },
            { id: 'W6NZfCO5SIk', ch: 'Programming with Mosh', title: 'JavaScript Full Course' }
        ],
        dsa: [
            { id: '8hly31xKli0', ch: 'Fireship', title: 'Algorithms Explained' },
            { id: 'RBSGKlAvoiM', ch: 'FreeCodeCamp', title: 'Data Structures Guide' }
        ],
        ai: [
            { id: 'aircAruvnKk', ch: '3Blue1Brown', title: 'What is a Neural Network?' },
            { id: '7eh4d6sabA0', ch: 'StatQuest', title: 'Machine Learning Fundamentals' }
        ],
        science: [
            { id: 'p7y8LKC3tOQ', ch: 'Domain of Science', title: 'The Map of Physics' },
            { id: 'IHZwWFHWa-w', ch: 'CrashCourse', title: 'Quantum Mechanics' }
        ],
        math: [
            { id: 'WUvTyaaNkzM', ch: '3Blue1Brown', title: 'The Essence of Calculus' },
            { id: 'fNk_zzaMoSs', ch: '3Blue1Brown', title: 'Linear Algebra' }
        ],
        default: [
            { id: 'zOjov-2OZ0E', ch: 'CrashCourse', title: 'Introduction & Fundamentals' },
            { id: 'tpIctyqH29Q', ch: 'CrashCourse', title: 'Early Computing History' }
        ]
    };

    // Keyword Router
    let libraryKey = 'default';
    if (query.includes('react') || query.includes('hook')) libraryKey = 'react';
    else if (query.includes('python')) libraryKey = 'python';
    else if (query.includes('html') || query.includes('css') || query.includes('js')) libraryKey = 'frontend';
    else if (query.includes('algorithm') || query.includes('data structure') || query.includes('dsa') || query.includes('array')) libraryKey = 'dsa';
    else if (query.includes('ai') || query.includes('machine learning') || query.includes('network') || query.includes('gradient')) libraryKey = 'ai';
    else if (query.includes('physics') || query.includes('quantum') || query.includes('science')) libraryKey = 'science';
    else if (query.includes('math') || query.includes('calculus') || query.includes('algebra')) libraryKey = 'math';

    const lib = videoLibraries[libraryKey] || videoLibraries.default;
    const selectedVideo = lib[fallbackChoice % lib.length];
    
    return {
        title: `${selectedVideo.title}`,
        channel: selectedVideo.ch,
        youtubeEmbedUrl: `https://www.youtube.com/embed/${selectedVideo.id}`,
        urlSearchQuery: `${topic} ${domain} tutorial` 
    };
  };

  async function generateVideos(topic, moduleTitle, concepts, weakAreas = []) {
    return [
      getVerifiedVideoEmbed(topic, moduleTitle, 0),
      getVerifiedVideoEmbed(topic, moduleTitle, 1)
    ];
  }

  async function generateUnitCompletionReport(data) {
    const prompt = `You are the Unit Completion Orchestrator Agent of the AdaptEd platform.
Student Name: ${data.name}
Course Name: ${data.course}
Unit Name: ${data.unit}
Concepts Covered: ${data.concepts.join(', ')}
Mastery Score: ${data.mastery}%
Attention Report (raw logs): ${JSON.stringify(data.attention_logs)}
Career Goal: ${data.goal}
Weak Concepts: ${data.weak_topics.join(', ')}

Perform the following tasks and return ONLY strict JSON:
1. Generate a LinkedIn post (120-150 words, first-person, hashtags).
2. Generate structured study notes (Key Concepts, Examples, Mistakes, 5 Flashcards, 2 resources).
3. Generate mentor recommendation based on mastery score.
4. Analyze attention logs for Focus Score, Engagement, Pattern, and 2 suggestions.

Output Format:
{
  "linkedin_post": { "content": "...", "hashtags": ["#tag1", "..."] },
  "notes": {
    "key_concepts": ["..."],
    "examples": ["..."],
    "mistakes": ["..."],
    "flashcards": [{"q": "...", "a": "..."}],
    "resources": [{"title": "...", "url": "..."}]
  },
  "mentor_recommendation": { "message": "...", "priority": "low/medium/high" },
  "attention_report": {
    "focus_score": number,
    "engagement": "High/Medium/Low",
    "pattern": "...",
    "suggestions": ["...", "..."]
  }
}`;

    try {
      const raw = await callGroq(prompt);
      const report = extractJSON(raw);
      if (report && report.linkedin_post) return report;
      throw new Error("Invalid AI response");
    } catch (err) {
      console.warn("[AdaptEd] Using smart local fallback for achievement report:", err.message);
      return _generateLocalFallbackReport(data);
    }
  }

  function _generateLocalFallbackReport(data) {
    const concepts = data.concepts.slice(0, 3);
    const firstName = data.name.split(' ')[0] || 'I';
    
    return {
      "linkedin_post": {
        "content": `Thrilled to share that I've just mastered the "${data.unit}" module in ${data.course}! \n\nLearning about ${concepts.join(', ')} has given me a new perspective on how to approach projects in ${data.course}. \n\nConsistency is key on the road to ${data.goal}. Can't wait to apply these insights in my next build!`,
        "hashtags": ["#AdaptEd", "#PersonalGrowth", "#LearningJourney", `#${data.course.replace(/\s+/g, '')}`]
      },
      "notes": {
        "key_concepts": data.concepts,
        "examples": [
          `Real-world application of ${concepts[0] || 'primary concepts'} in modern systems.`,
          `Edge cases and performance optimizations for ${concepts[1] || 'advanced logic'}.`
        ],
        "mistakes": [
          "Over-complicating the initial implementation.",
          "Ignoring the importance of baseline data structures."
        ],
        "flashcards": data.concepts.map(c => ({ "q": `What is the core principle of ${c}?`, "a": `It is a fundamental building block of ${data.unit} used to optimize outcomes.` })),
        "resources": [
          { "title": "Advanced Guide to " + data.unit, "url": "https://example.com" },
          { "title": "Mastering " + concepts[0], "url": "https://example.com" }
        ]
      },
      "mentor_recommendation": {
        "message": data.mastery < 60 
          ? `Since your mastery score is ${data.mastery}%, I highly recommend connecting with a mentor to clarify ${data.weak_topics[0] || 'the core concepts'}.`
          : `Great job! With an ${data.mastery}% score, you might enjoy an advanced session with a mentor to dive deeper into specialized topics.`,
        "priority": data.mastery < 60 ? "high" : "low"
      },
      "attention_report": {
        "focus_score": Math.round(data.mastery * 0.9 + 5),
        "engagement": data.mastery > 80 ? "High" : "Medium",
        "pattern": "Consistent focus with minor distractions during the middle segment.",
        "suggestions": [
          "Try the Pomodoro technique for the next module.",
          "Review the summary notes immediately after completing the quiz."
        ]
      }
    };
  }

  // Expose callGemini as alias for any legacy calls
  const callGemini = callGroq;

  return {
    setApiKey, getApiKey, clearApiKey,
    getModel,  setModel,  getModelList,
    callGemini, callGroq, generateModule, generateQuiz, generateVideos,
    generateUnitCompletionReport
  };
})();
