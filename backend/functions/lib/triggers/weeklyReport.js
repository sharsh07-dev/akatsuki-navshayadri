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
exports.weeklyReportGenerator = void 0;
/**
 * Scheduled: weeklyReportGenerator
 * Runs every Sunday at 8 AM IST. Aggregates user data and generates insights.
 */
const admin = __importStar(require("firebase-admin"));
const functions = __importStar(require("firebase-functions"));
const notificationService_1 = require("../services/notificationService");
const db = admin.firestore();
exports.weeklyReportGenerator = functions.pubsub
    .schedule('0 2 * * 0') // UTC 2:30 = IST 8:00 Sunday
    .timeZone('Asia/Kolkata')
    .onRun(async () => {
    functions.logger.info('Weekly report generation started');
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 3600 * 1000);
    // Get all active students
    const studentsSnap = await db.collection('users')
        .where('role', '==', 'student')
        .get();
    const batch = db.batch();
    let processed = 0;
    for (const studentDoc of studentsSnap.docs) {
        const userId = studentDoc.id;
        const user = studentDoc.data();
        try {
            // Aggregate weekly data
            const [sessionsSnap, quizzesSnap] = await Promise.all([
                db.collection('sessions')
                    .where('userId', '==', userId)
                    .where('endedAt', '>=', admin.firestore.Timestamp.fromDate(sevenDaysAgo))
                    .where('status', '==', 'completed')
                    .get(),
                db.collection('quizzes')
                    .where('userId', '==', userId)
                    .where('submittedAt', '>=', admin.firestore.Timestamp.fromDate(sevenDaysAgo))
                    .get(),
            ]);
            const sessions = sessionsSnap.docs.map(d => d.data());
            const quizzes = quizzesSnap.docs.map(d => d.data());
            const totalStudyMinutes = sessions.reduce((s, ses) => s + (ses.durationSeconds ?? 0) / 60, 0);
            const avgAttention = sessions.length > 0
                ? sessions.reduce((s, ses) => s + (ses.attention_score ?? 0), 0) / sessions.length
                : 0;
            const avgQuizScore = quizzes.length > 0
                ? quizzes.reduce((s, q) => s + ((q.score / q.maxScore) * 100), 0) / quizzes.length
                : 0;
            // Generate the weekly insights report
            const insights = generateInsights({
                studyMinutes: totalStudyMinutes,
                sessionCount: sessions.length,
                quizCount: quizzes.length,
                avgAttention,
                avgQuizScore,
                streakDays: user.streakDays ?? 0,
            });
            // Store report in user document
            const reportRef = db.collection('users').doc(userId)
                .collection('weekly_reports').doc();
            batch.set(reportRef, {
                weekOf: admin.firestore.Timestamp.fromDate(sevenDaysAgo),
                generatedAt: admin.firestore.FieldValue.serverTimestamp(),
                stats: {
                    totalStudyMinutes: Math.round(totalStudyMinutes),
                    sessionCount: sessions.length,
                    quizCount: quizzes.length,
                    avgAttention: Math.round(avgAttention),
                    avgQuizScore: Math.round(avgQuizScore),
                    streakDays: user.streakDays ?? 0,
                },
                insights,
            });
            // Notify parent of weekly report
            if (user.parentId) {
                await (0, notificationService_1.createAlert)({
                    type: 'achievement',
                    userId,
                    parentId: user.parentId,
                    message: `📊 ${user.name}'s weekly report: ${Math.round(totalStudyMinutes)} min studied, ${Math.round(avgAttention)}% avg focus.`,
                    severity: 'info',
                    metadata: { totalStudyMinutes, avgAttention, avgQuizScore },
                });
            }
            processed++;
        }
        catch (err) {
            functions.logger.error(`Report failed for user ${userId}:`, err.message);
        }
    }
    await batch.commit();
    functions.logger.info(`Weekly reports generated for ${processed} students`);
    return null;
});
function generateInsights(stats) {
    const insights = [];
    if (stats.studyMinutes >= 300) {
        insights.push('🔥 Outstanding week! You studied over 5 hours.');
    }
    else if (stats.studyMinutes >= 120) {
        insights.push('✅ Good effort — you hit 2+ hours of study time.');
    }
    else if (stats.studyMinutes < 60) {
        insights.push('⚠️ Study time was low this week. Try to aim for 30 min/day.');
    }
    if (stats.avgAttention >= 75) {
        insights.push('🧠 Excellent focus levels maintained throughout the week.');
    }
    else if (stats.avgAttention < 45) {
        insights.push('💡 Focus dipped this week. Consider shorter, more frequent sessions.');
    }
    if (stats.avgQuizScore >= 80) {
        insights.push(`🏆 Quiz performance was top-tier at ${Math.round(stats.avgQuizScore)}%.`);
    }
    else if (stats.avgQuizScore < 50 && stats.quizCount > 0) {
        insights.push('📚 Quiz scores suggest review needed — revisit weak topics.');
    }
    if (stats.streakDays >= 7) {
        insights.push(`⚡ ${stats.streakDays}-day streak! You're on fire!`);
    }
    else if (stats.streakDays === 0) {
        insights.push('🎯 Start a streak this week — even 10 minutes daily helps.');
    }
    if (insights.length === 0) {
        insights.push('📈 Keep going — consistency is the key to mastery.');
    }
    return insights;
}
//# sourceMappingURL=weeklyReport.js.map