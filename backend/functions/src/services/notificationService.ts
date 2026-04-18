/**
 * Notification Service — sends Firebase Cloud Messaging alerts.
 */
import * as admin from 'firebase-admin';
import * as functions from 'firebase-functions';

const db = admin.firestore();
const messaging = admin.messaging();

export type AlertType =
  | 'low_attention'
  | 'missed_session'
  | 'achievement'
  | 'quiz_result'
  | 'dropout_risk';

export type Severity = 'info' | 'warning' | 'critical';

interface AlertPayload {
  type: AlertType;
  userId: string;
  parentId?: string;
  message: string;
  severity: Severity;
  metadata?: Record<string, any>;
}

/**
 * Creates a Firestore alert document and sends FCM push if tokens exist.
 */
export async function createAlert(payload: AlertPayload): Promise<string> {
  const alertRef = db.collection('alerts').doc();

  await alertRef.set({
    ...payload,
    read: false,
    createdAt: admin.firestore.FieldValue.serverTimestamp(),
  });

  // Send FCM push notification to parent if parentId provided
  if (payload.parentId) {
    const parentSnap = await db.doc(`users/${payload.parentId}`).get();
    const tokens: string[] = parentSnap.data()?.notifTokens ?? [];

    if (tokens.length > 0) {
      try {
        await messaging.sendEachForMulticast({
          tokens,
          notification: {
            title: `AdaptEd Alert — ${payload.severity.toUpperCase()}`,
            body: payload.message,
          },
          data: {
            alertId: alertRef.id,
            type: payload.type,
            userId: payload.userId,
          },
          android: {
            priority: payload.severity === 'critical' ? 'high' : 'normal',
          },
          apns: {
            payload: {
              aps: {
                sound: payload.severity === 'critical' ? 'default' : undefined,
                badge: 1,
              },
            },
          },
        });
      } catch (err) {
        functions.logger.warn('FCM send failed:', err);
      }
    }
  }

  functions.logger.info(`Alert created: ${payload.type} for user ${payload.userId}`);
  return alertRef.id;
}

/**
 * Sends push notification directly to a user (e.g. achievement).
 */
export async function notifyUser(
  userId: string,
  title: string,
  body: string,
  data?: Record<string, string>,
): Promise<void> {
  const userSnap = await db.doc(`users/${userId}`).get();
  const tokens: string[] = userSnap.data()?.notifTokens ?? [];
  if (tokens.length === 0) return;

  try {
    await messaging.sendEachForMulticast({ tokens, notification: { title, body }, data });
  } catch (err) {
    functions.logger.warn('User push notification failed:', err);
  }
}
