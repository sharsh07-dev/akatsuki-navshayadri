"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.onQuizSubmit = void 0;
/**
 * Trigger: onQuizSubmit
 * Fires when a new quiz attempt document is created.
 *
 * Flow:
 *  1. Predict performance → recommended difficulty
 *  2. Update mastery score for the topic
 *  3. Award XP
 *  4. Notify parent of quiz result
 *  5. Update style prediction based on engagement pattern
 */
const admin = __importStar(require("firebase-admin"));
const functions = __importStar(require("firebase-functions"));
const mlService_1 = require("../services/mlService");
const masteryService_1 = require("../services/masteryService");
const notificationService_1 = require("../services/notificationService");
const db = admin.firestore();
exports.onQuizSubmit = functions.firestore
    .document('quizzes/{quizId}')
    .onCreate(async (snap, context) => {
    const quiz = snap.data();
    const userId = quiz.userId;
    const quizId = context.params.quizId;
    functions.logger.info(`Quiz submitted: ${quizId} by user ${userId}`);
    try {
        // ── 1. Fetch historical data ─────────────────────────────────────────────
        const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 3600 * 1000);
        const pastQuizzesSnap = await db.collection('quizzes')
            .where('userId', '==', userId)
            .where('submittedAt', '>=', admin.firestore.Timestamp.fromDate(thirtyDaysAgo))
            .orderBy('submittedAt', 'desc')
            .limit(10)
            .get();
        const pastScores = pastQuizzesSnap.docs.map(d => d.data().score);
        // ── 2. Build performance prediction input ────────────────────────────────
        const performanceInput = {
            past_scores: pastScores.length > 0 ? pastScores : [50],
            attention_score: quiz.attentionDuringQuiz ?? 70,
            difficulty: quiz.difficulty ?? 'medium',
            topic: quiz.topic ?? 'general',
            avg_time_per_question_seconds: quiz.questions?.length
                ? (quiz.timeTakenSeconds ?? 120) / quiz.questions.length
                : 30,
            days_since_last_session: 1,
        };
        // ── 3. ML Prediction ─────────────────────────────────────────────────────
        const perfResult = await mlService_1.mlService.predictPerformance(performanceInput);
        // ── 4. Store performance prediction ─────────────────────────────────────
        await db.doc(`predictions/${userId}`).set({
            userId,
            'performance.predicted_score': perfResult.predicted_score,
            'performance.recommended_difficulty': perfResult.recommended_difficulty,
            'performance.weak_topics': perfResult.weak_areas,
            'performance.generatedAt': admin.firestore.FieldValue.serverTimestamp(),
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        }, { merge: true });
        // ── 5. Update quiz doc with ML insights ──────────────────────────────────
        await snap.ref.update({
            masteryImpact: Math.round((quiz.score / quiz.maxScore) * 15 *
                (quiz.difficulty === 'hard' ? 1.5 : quiz.difficulty === 'medium' ? 1.0 : 0.7)),
            recommendedNextDifficulty: perfResult.recommended_difficulty,
        });
        // ── 6. Update mastery ────────────────────────────────────────────────────
        await (0, masteryService_1.updateMastery)(userId, quiz.courseId, quiz.topic, (quiz.score / quiz.maxScore) * 100, quiz.difficulty, quiz.attentionDuringQuiz ?? 70);
        // ── 7. Award XP ──────────────────────────────────────────────────────────
        const xpGained = calculateXP(quiz.score, quiz.maxScore, quiz.difficulty);
        await (0, masteryService_1.awardXP)(userId, xpGained, `Quiz: ${quiz.topic}`);
        // ── 8. Notify user of achievement ────────────────────────────────────────
        const pct = Math.round((quiz.score / quiz.maxScore) * 100);
        if (pct >= 80) {
            await (0, notificationService_1.notifyUser)(userId, pct === 100 ? '🏆 Perfect Score!' : '🎉 Great Result!', `You scored ${pct}% on ${quiz.topic}. +${xpGained} XP earned!`);
        }
        // ── 9. Notify parent ──────────────────────────────────────────────────────
        const userSnap = await db.doc(`users/${userId}`).get();
        const user = userSnap.data();
        if (user.parentId) {
            await (0, notificationService_1.createAlert)({
                type: 'quiz_result',
                userId,
                parentId: user.parentId,
                message: `${user.name} scored ${pct}% on the ${quiz.topic} quiz (${quiz.difficulty} level).`,
                severity: pct < 40 ? 'warning' : 'info',
                metadata: { quizId, score: quiz.score, maxScore: quiz.maxScore, topic: quiz.topic },
            });
        }
        // ── 10. Update learning style async ──────────────────────────────────────
        updateLearningStyle(userId).catch(err => functions.logger.error('Style update failed:', err));
        return { success: true, xpGained, recommendation: perfResult.recommended_difficulty };
    }
    catch (err) {
        functions.logger.error(`onQuizSubmit failed for ${quizId}:`, err.message);
        return null;
    }
});
function calculateXP(score, maxScore, difficulty) {
    const pct = score / maxScore;
    const base = pct * 50;
    const multiplier = difficulty === 'hard' ? 2.0 : difficulty === 'medium' ? 1.5 : 1.0;
    return Math.round(base * multiplier);
}
async function updateLearningStyle(userId) {
    // Aggregate engagement data for style prediction
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 3600 * 1000);
    const [sessionsSnap, notesSnap, quizzesSnap] = await Promise.all([
        db.collection('sessions')
            .where('userId', '==', userId)
            .where('endedAt', '>=', admin.firestore.Timestamp.fromDate(sevenDaysAgo))
            .get(),
        db.collection('notes').where('userId', '==', userId).get(),
        db.collection('quizzes')
            .where('userId', '==', userId)
            .where('submittedAt', '>=', admin.firestore.Timestamp.fromDate(sevenDaysAgo))
            .get(),
    ]);
    const sessions = sessionsSnap.docs.map(d => d.data());
    const totalSessions = sessions.length;
    const avgVideoWatch = totalSessions > 0
        ? sessions.reduce((s, ses) => s + (ses.raw_activity?.videoWatchPct ?? 0), 0) / totalSessions
        : 0;
    const styleInput = {
        video_watch_ratio: avgVideoWatch / 100,
        reading_time_ratio: 0.4, // Would be derived from reading session types
        quiz_attempt_rate: quizzesSnap.docs.length / Math.max(totalSessions, 1),
        note_creation_count: notesSnap.docs.length,
        avg_session_minutes: totalSessions > 0
            ? sessions.reduce((s, ses) => s + (ses.durationSeconds ?? 0), 0) / totalSessions / 60
            : 30,
        flashcard_usage: 0, // Would be computed from flashcard interactions
    };
    const styleResult = await mlService_1.mlService.predictStyle(styleInput);
    await db.doc(`predictions/${userId}`).set({
        'learning_style.vector': styleResult.vector,
        'learning_style.dominant': styleResult.dominant_style,
        'learning_style.generatedAt': admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });
    // Update user's style_profile too
    await db.doc(`users/${userId}`).update({
        'style_profile.vector': styleResult.vector,
        'style_profile.dominantStyle': styleResult.dominant_style,
        'style_profile.updatedAt': admin.firestore.FieldValue.serverTimestamp(),
    });
}
//# sourceMappingURL=onQuizSubmit.js.map