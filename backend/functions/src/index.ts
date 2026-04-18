/**
 * AdaptEd v2 — Firebase Cloud Functions Entry Point
 */
import * as admin from 'firebase-admin';

admin.initializeApp();

// ── Triggers ──────────────────────────────────────────────────────────────────
export { onSessionEnd } from './triggers/onSessionEnd';
export { onQuizSubmit } from './triggers/onQuizSubmit';
export { weeklyReportGenerator } from './triggers/weeklyReport';
export { onUserCreate } from './triggers/onUserCreate';

// ── HTTP Functions ────────────────────────────────────────────────────────────
export { generateLinkedInPost, generateAINotes } from './triggers/generateLinkedInPost';
