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
exports.updateMastery = updateMastery;
exports.awardXP = awardXP;
/**
 * Mastery Service — updates topic mastery nodes after quiz results.
 */
const admin = __importStar(require("firebase-admin"));
const functions = __importStar(require("firebase-functions"));
const db = admin.firestore();
const DIFFICULTY_WEIGHTS = {
    easy: 0.5,
    medium: 1.0,
    hard: 1.5,
};
/**
 * Recalculates master score for a topic after quiz submission.
 * Uses exponential moving average to smooth score changes.
 */
async function updateMastery(userId, courseId, topic, quizScore, difficulty, attentionScore) {
    const masteryRef = db.doc(`mastery/${userId}_${courseId}`);
    const snap = await masteryRef.get();
    const weight = DIFFICULTY_WEIGHTS[difficulty] ?? 1.0;
    // Weighted score: quiz performance * attention factor * difficulty multiplier
    const adjustedScore = Math.min(100, quizScore * weight * (0.7 + (attentionScore / 100) * 0.3));
    if (!snap.exists) {
        // Initialize mastery doc for new user-course pair
        await masteryRef.set({
            userId,
            courseId,
            nodes: [],
            overallScore: adjustedScore,
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        });
        return;
    }
    const data = snap.data();
    const nodes = data.nodes ?? [];
    const nodeIdx = nodes.findIndex(n => n.concept.toLowerCase() === topic.toLowerCase());
    if (nodeIdx >= 0) {
        // EMA: 70% new, 30% old — recent performance weighted higher
        const oldScore = nodes[nodeIdx].masteryScore;
        nodes[nodeIdx].masteryScore = Math.round(0.7 * adjustedScore + 0.3 * oldScore);
        // Unlock children if mastery > 60%
        if (nodes[nodeIdx].masteryScore >= 60) {
            nodes[nodeIdx].children.forEach(childId => {
                const child = nodes.find(n => n.id === childId);
                if (child)
                    child.isUnlocked = true;
            });
        }
    }
    const overallScore = Math.round(nodes.reduce((s, n) => s + n.masteryScore, 0) / Math.max(nodes.length, 1));
    await masteryRef.update({
        nodes,
        overallScore,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    functions.logger.info(`Mastery updated: user=${userId} topic=${topic} score=${adjustedScore}`);
}
/**
 * Awards XP for quiz completion and updates user level.
 */
async function awardXP(userId, amount, reason) {
    const userRef = db.doc(`users/${userId}`);
    const userSnap = await userRef.get();
    if (!userSnap.exists)
        return;
    const currentXP = userSnap.data().xp ?? 0;
    const newXP = currentXP + amount;
    const newLevel = Math.floor(newXP / 500) + 1;
    await db.runTransaction(async (tx) => {
        tx.update(userRef, {
            xp: newXP,
            level: newLevel,
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        });
        tx.set(userRef.collection('xp_log').doc(), {
            amount,
            reason,
            timestamp: admin.firestore.FieldValue.serverTimestamp(),
        });
    });
}
//# sourceMappingURL=masteryService.js.map