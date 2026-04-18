// ============================================================
// auth.js — Authentication System for AdaptEd
// ============================================================

const Auth = (() => {
  const USERS_KEY    = 'adapted_users';
  const SESSION_KEY  = 'adapted_session';

  // ── Helpers ─────────────────────────────────────────────
  function hash(str) {
    let h = 0;
    for (let i = 0; i < str.length; i++) {
      h = Math.imul(31, h) + str.charCodeAt(i) | 0;
    }
    return (h >>> 0).toString(16);
  }

  function getUsers() {
    try { return JSON.parse(localStorage.getItem(USERS_KEY) || '[]'); }
    catch { return []; }
  }

  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  // ── Signup ───────────────────────────────────────────────
  function signup(name, email, password) {
    if (!name || name.trim().length < 2) throw new Error('Please enter your full name.');
    if (!email || !email.includes('@')) throw new Error('Please enter a valid email address.');
    if (!password || password.length < 6) throw new Error('Password must be at least 6 characters.');

    const users = getUsers();
    if (users.find(u => u.email.toLowerCase() === email.toLowerCase().trim())) {
      throw new Error('An account with this email already exists.');
    }

    const user = {
      id: UI.uuid(),
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password: hash(password),
      createdAt: new Date().toISOString(),
      currentTopic: null,
      currentModuleIndex: 0,
      difficulty: 'intermediate',
      weakTopics: [],
      strengths: [],
      performanceHistory: [],
      learningPath: [],
      totalModulesCompleted: 0,
      totalXP: 0,
      streak: 0,
      lastActiveDate: new Date().toDateString()
    };

    users.push(user);
    saveUsers(users);
    _createSession(user.id);
    return user;
  }

  // ── Login ────────────────────────────────────────────────
  function login(email, password) {
    if (!email || !password) throw new Error('Please fill in all fields.');
    const users = getUsers();
    const user = users.find(u => u.email.toLowerCase() === email.toLowerCase().trim());
    if (!user) throw new Error('No account found with this email address.');
    if (user.password !== hash(password)) throw new Error('Incorrect password. Please try again.');

    // Update streak
    const today = new Date().toDateString();
    const updates = { lastActiveDate: today };
    if (user.lastActiveDate !== today) {
      const yesterday = new Date(Date.now() - 86400000).toDateString();
      updates.streak = user.lastActiveDate === yesterday ? (user.streak || 0) + 1 : 1;
    }
    const idx = users.findIndex(u => u.id === user.id);
    users[idx] = { ...user, ...updates };
    saveUsers(users);

    _createSession(user.id);
    return users[idx];
  }

  // ── Logout ───────────────────────────────────────────────
  function logout() {
    localStorage.removeItem(SESSION_KEY);
  }

  // ── Session ──────────────────────────────────────────────
  function _createSession(userId) {
    localStorage.setItem(SESSION_KEY, JSON.stringify({ userId, createdAt: Date.now() }));
  }

  function getSession() {
    try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); }
    catch { return null; }
  }

  function getCurrentUser() {
    const session = getSession();
    if (!session) return null;
    return getUsers().find(u => u.id === session.userId) || null;
  }

  function updateUser(updates) {
    const session = getSession();
    if (!session) return null;
    const users = getUsers();
    const idx = users.findIndex(u => u.id === session.userId);
    if (idx === -1) return null;
    users[idx] = { ...users[idx], ...updates };
    saveUsers(users);
    return users[idx];
  }

  function isLoggedIn() {
    return !!getSession() && !!getCurrentUser();
  }

  return { signup, login, logout, getSession, getCurrentUser, updateUser, isLoggedIn };
})();
