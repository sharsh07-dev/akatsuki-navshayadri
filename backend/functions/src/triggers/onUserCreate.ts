/**
 * Trigger: onUserCreate
 * Fires on new Firebase Auth user creation → sets up Firestore profile.
 */
import * as admin from 'firebase-admin';
import * as functions from 'firebase-functions';

const db = admin.firestore();

export const onUserCreate = functions.auth.user().onCreate(async (user) => {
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
