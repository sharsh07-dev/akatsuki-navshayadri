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
exports.onUserCreate = void 0;
/**
 * Trigger: onUserCreate
 * Fires on new Firebase Auth user creation → sets up Firestore profile.
 */
const admin = __importStar(require("firebase-admin"));
const functions = __importStar(require("firebase-functions"));
const db = admin.firestore();
exports.onUserCreate = functions.auth.user().onCreate(async (user) => {
    const uid = user.uid;
    functions.logger.info(`New user created: ${uid}`);
    await db.doc(`users/${uid}`).set({
        id: uid,
        name: user.displayName ?? 'New User',
        email: user.email ?? '',
        phone: user.phoneNumber ?? '',
        role: 'student', // Default role; updated in onboarding
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
        xp: 0,
        level: 1,
        streakDays: 0,
        lastActiveAt: admin.firestore.FieldValue.serverTimestamp(),
        learningDNA: {
            preferredStyle: 'visual',
            peakHours: [10, 14, 20],
            avgSessionMinutes: 30,
            topicInterests: [],
        },
        style_profile: {
            vector: [0.25, 0.25, 0.25, 0.25],
            dominantStyle: 'visual',
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        },
        parentId: null,
        mentorId: null,
        notifTokens: [],
    }, { merge: true });
    // Initialize predictions doc
    await db.doc(`predictions/${uid}`).set({
        userId: uid,
        updatedAt: admin.firestore.FieldValue.serverTimestamp(),
        attention: { predicted_score: 70, confidence: 0.5, trend: 'stable' },
        performance: { predicted_score: 70, recommended_difficulty: 'medium', weak_topics: [] },
        dropout_risk: { risk_level: 'low', risk_score: 0.1, factors: [] },
        learning_style: { vector: [0.25, 0.25, 0.25, 0.25], dominant: 'visual' },
    });
    return null;
});
//# sourceMappingURL=onUserCreate.js.map