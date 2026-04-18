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
exports.createAlert = createAlert;
exports.notifyUser = notifyUser;
/**
 * Notification Service — sends Firebase Cloud Messaging alerts.
 */
const admin = __importStar(require("firebase-admin"));
const functions = __importStar(require("firebase-functions"));
const db = admin.firestore();
const messaging = admin.messaging();
/**
 * Creates a Firestore alert document and sends FCM push if tokens exist.
 */
async function createAlert(payload) {
    const alertRef = db.collection('alerts').doc();
    await alertRef.set({
        ...payload,
        read: false,
        createdAt: admin.firestore.FieldValue.serverTimestamp(),
    });
    // Send FCM push notification to parent if parentId provided
    if (payload.parentId) {
        const parentSnap = await db.doc(`users/${payload.parentId}`).get();
        const tokens = parentSnap.data()?.notifTokens ?? [];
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
            }
            catch (err) {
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
async function notifyUser(userId, title, body, data) {
    const userSnap = await db.doc(`users/${userId}`).get();
    const tokens = userSnap.data()?.notifTokens ?? [];
    if (tokens.length === 0)
        return;
    try {
        await messaging.sendEachForMulticast({ tokens, notification: { title, body }, data });
    }
    catch (err) {
        functions.logger.warn('User push notification failed:', err);
    }
}
//# sourceMappingURL=notificationService.js.map