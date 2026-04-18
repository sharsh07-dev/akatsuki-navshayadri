/**
 * Mastery Service — updates topic mastery nodes after quiz results.
 */
import * as admin from 'firebase-admin';
import * as functions from 'firebase-functions';

const db = admin.firestore();

interface MasteryNode {
  id: string;
  concept: string;
  masteryScore: number;
  isUnlocked: boolean;
  prerequisites: string[];
  children: string[];
  courseId: string;
}

const DIFFICULTY_WEIGHTS: Record<string, number> = {
  easy: 0.5,
  medium: 1.0,
  hard: 1.5,
};

/**
 * Recalculates master score for a topic after quiz submission.
 * Uses exponential moving average to smooth score changes.
 */
export async function updateMastery(
  userId: string,
  courseId: string,
  topic: string,
  quizScore: number,
  difficulty: string,
  attentionScore: number,
): Promise<void> {
  const masteryRef = db.doc(`mastery/${userId}_${courseId}`);
  const snap = await masteryRef.get();

  const weight = DIFFICULTY_WEIGHTS[difficulty] ?? 1.0;
  // Weighted score: quiz performance * attention factor * difficulty multiplier
  const adjustedScore = Math.min(100,
    quizScore * weight * (0.7 + (attentionScore / 100) * 0.3)
  );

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

  const data = snap.data()!;
  const nodes: MasteryNode[] = data.nodes ?? [];
  const nodeIdx = nodes.findIndex(n => n.concept.toLowerCase() === topic.toLowerCase());

  if (nodeIdx >= 0) {
    // EMA: 70% new, 30% old — recent performance weighted higher
    const oldScore = nodes[nodeIdx].masteryScore;
    nodes[nodeIdx].masteryScore = Math.round(0.7 * adjustedScore + 0.3 * oldScore);

    // Unlock children if mastery > 60%
    if (nodes[nodeIdx].masteryScore >= 60) {
      nodes[nodeIdx].children.forEach(childId => {
        const child = nodes.find(n => n.id === childId);
        if (child) child.isUnlocked = true;
      });
    }
  }

  const overallScore = Math.round(
    nodes.reduce((s, n) => s + n.masteryScore, 0) / Math.max(nodes.length, 1)
  );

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
export async function awardXP(
  userId: string,
  amount: number,
  reason: string,
): Promise<void> {
  const userRef = db.doc(`users/${userId}`);
  const userSnap = await userRef.get();
  if (!userSnap.exists) return;

  const currentXP = userSnap.data()!.xp ?? 0;
  const newXP = currentXP + amount;
  const newLevel = Math.floor(newXP / 500) + 1;

  await db.runTransaction(async tx => {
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
