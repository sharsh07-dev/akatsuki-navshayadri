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
exports.onSessionEnd = void 0;
/**
 * Trigger: onSessionEnd
 * Fires when a session document is updated with status = "completed".
 *
 * Flow:
 *  1. Extract raw activity data
 *  2. Call ML → attention prediction
 *  3. Store prediction in /predictions/{userId}
 *  4. If attention < 40 → create parent alert
 *  5. Update streak + check dropout risk
 */
const admin = __importStar(require("firebase-admin"));
const functions = __importStar(require("firebase-functions"));
const mlService_1 = require("../services/mlService");
const notificationService_1 = require("../services/notificationService");
const db = admin.firestore();
exports.onSessionEnd = functions.firestore
    .document('sessions/{sessionId}')
    .onUpdate(async (change, context) => {
    const before = change.before.data();
    const after = change.after.data();
    // Only trigger on completion
    if (before.status === after.status)
        return null;
    if (after.status !== 'completed')
        return null;
    const userId = after.userId;
    const sessionId = context.params.sessionId;
    functions.logger.info(`Session completed: ${sessionId} for user ${userId}`);
    try {
        // ── 1. Build attention input ────────────────────────────────────────────
        const raw = after.raw_activity ?? {};
        const durationMinutes = (after.durationSeconds ?? 0) / 60;
        const startedAt = after.startedAt;
        const timeOfDayHour = startedAt?.toDate().getHours() ?? 10;
        const attentionInput = {
            session_duration_minutes: durationMinutes,
            inactivity_periods: raw.inactivityPeriods ?? [],
            click_events: raw.clickEvents ?? 0,
            scroll_events: raw.scrollEvents ?? 0,
            tab_switches: raw.tabSwitches ?? 0,
            video_watch_pct: raw.videoWatchPct ?? 0,
            mouse_movements: raw.mouseMovements ?? 0,
            time_of_day_hour: timeOfDayHour,
        };
        // ── 2. ML Prediction ────────────────────────────────────────────────────
        const attentionResult = await mlService_1.mlService.predictAttention(attentionInput);
        const attentionScore = attentionResult.predicted_score;
        // ── 3. Update session with attention score ──────────────────────────────
        await change.after.ref.update({ attention_score: attentionScore });
        // ── 4. Store prediction ─────────────────────────────────────────────────
        await db.doc(`predictions/${userId}`).set({
            userId,
            'attention.predicted_score': attentionScore,
            'attention.confidence': attentionResult.confidence,
            'attention.trend': attentionResult.trend,
            'attention.generatedAt': admin.firestore.FieldValue.serverTimestamp(),
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        }, { merge: true });
        // ── 5. Low attention alert ──────────────────────────────────────────────
        if (attentionScore < 40) {
            const userSnap = await db.doc(`users/${userId}`).get();
            const parentId = userSnap.data()?.parentId;
            const userName = userSnap.data()?.name ?? 'Student';
            await (0, notificationService_1.createAlert)({
                type: 'low_attention',
                userId,
                parentId,
                message: `${userName}'s focus score dropped to ${Math.round(attentionScore)}% during today's session.`,
                severity: attentionScore < 20 ? 'critical' : 'warning',
                metadata: { sessionId, attentionScore, duration: durationMinutes },
            });
        }
        // ── 6. Update user streak ───────────────────────────────────────────────
        await updateStreak(userId);
        // ── 7. Dropout risk check (async, non-blocking) ─────────────────────────
        checkDropoutRisk(userId).catch(err => functions.logger.error('Dropout check failed:', err));
        return { success: true, attentionScore };
    }
    catch (err) {
        functions.logger.error(`onSessionEnd failed for ${sessionId}:`, err.message);
        return null;
    }
});
async function updateStreak(userId) {
    const userRef = db.doc(`users/${userId}`);
    const userSnap = await userRef.get();
    if (!userSnap.exists)
        return;
    const lastActive = userSnap.data()?.lastActiveAt;
    const now = new Date();
    let streakDays = userSnap.data()?.streakDays ?? 0;
    if (lastActive) {
        const diffHours = (now.getTime() - lastActive.toDate().getTime()) / (1000 * 3600);
        if (diffHours < 24) {
            // Already studied today, no streak change
        }
        else if (diffHours < 48) {
            // Studied yesterday — increment streak
            streakDays += 1;
        }
        else {
            // Streak broken
            streakDays = 1;
        }
    }
    else {
        streakDays = 1;
    }
    await userRef.update({
        streakDays,
        lastActiveAt: admin.firestore.FieldValue.serverTimestamp(),
    });
}
async function checkDropoutRisk(userId) {
    const userSnap = await db.doc(`users/${userId}`).get();
    if (!userSnap.exists)
        return;
    const user = userSnap.data();
    // Get last 7 days of sessions
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 3600 * 1000);
    const sessionsSnap = await db.collection('sessions')
        .where('userId', '==', userId)
        .where('endedAt', '>=', admin.firestore.Timestamp.fromDate(sevenDaysAgo))
        .where('status', '==', 'completed')
        .get();
    const sessions = sessionsSnap.docs.map(d => d.data());
    const avgAttention = sessions.length > 0
        ? sessions.reduce((s, ses) => s + (ses.attention_score ?? 50), 0) / sessions.length
        : 50;
    // Get last 7 days of quizzes
    const quizzesSnap = await db.collection('quizzes')
        .where('userId', '==', userId)
        .where('submittedAt', '>=', admin.firestore.Timestamp.fromDate(sevenDaysAgo))
        .get();
    const avgQuizScore = quizzesSnap.docs.length > 0
        ? quizzesSnap.docs.reduce((s, d) => s + (d.data().score ?? 0), 0) / quizzesSnap.docs.length
        : 50;
    const lastActive = user.lastActiveAt;
    const daysSinceActive = lastActive
        ? (Date.now() - lastActive.toDate().getTime()) / (1000 * 3600 * 24)
        : 30;
    const dropoutInput = {
        days_since_last_active: daysSinceActive,
        streak_days: user.streakDays ?? 0,
        weekly_session_count: sessions.length,
        avg_attention_last_7_days: avgAttention,
        avg_quiz_score_last_7_days: avgQuizScore,
        course_completion_pct: 50, // Would compute from mastery
    };
    const dropoutResult = await mlService_1.mlService.predictDropout(dropoutInput);
    await db.doc(`predictions/${userId}`).set({
        'dropout_risk.risk_level': dropoutResult.risk_level,
        'dropout_risk.risk_score': dropoutResult.risk_score,
        'dropout_risk.factors': dropoutResult.contributing_factors,
        'dropout_risk.generatedAt': admin.firestore.FieldValue.serverTimestamp(),
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    }, { merge: true });
    // Alert parent if high risk
    if (dropoutResult.risk_level === 'high') {
        const parentId = user.parentId;
        await (0, notificationService_1.createAlert)({
            type: 'dropout_risk',
            userId,
            parentId,
            message: `${user.name} shows high dropout risk (score: ${Math.round(dropoutResult.risk_score * 100)}%). Factors: ${dropoutResult.contributing_factors.join(', ')}.`,
            severity: 'critical',
            metadata: dropoutResult,
        });
    }
}
//# sourceMappingURL=onSessionEnd.js.map