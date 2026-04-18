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
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateAINotes = exports.generateLinkedInPost = void 0;
/**
 * HTTP Function: generateLinkedInPost
 * Callable by authenticated students to generate AI LinkedIn posts.
 */
const admin = __importStar(require("firebase-admin"));
const functions = __importStar(require("firebase-functions"));
const axios_1 = __importDefault(require("axios"));
const db = admin.firestore();
const GEMINI_API_KEY = functions.config().gemini?.key ?? '';
exports.generateLinkedInPost = functions.https.onCall(async (data, context) => {
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'Login required');
    }
    const userId = context.auth.uid;
    const { courseId, courseTitle, masteryScore, recentTopics } = data;
    if (!courseTitle) {
        throw new functions.https.HttpsError('invalid-argument', 'courseTitle required');
    }
    // Fetch user info
    const userSnap = await db.doc(`users/${userId}`).get();
    const user = userSnap.data();
    const prompt = `You are a professional LinkedIn post writer for a student.

Student: ${user?.name}
Recently completed: ${courseTitle}
Topics studied: ${(recentTopics ?? []).join(', ')}
Mastery score: ${masteryScore ?? 70}%

Write a compelling, authentic LinkedIn post (max 250 words) that:
- Shares a specific technical insight they learned
- Shows genuine enthusiasm and growth mindset  
- Includes 3-5 relevant hashtags
- Ends with a question to drive engagement
- Sounds human, not robotic

Output ONLY the post text.`;
    try {
        const geminiRes = await axios_1.default.post(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`, { contents: [{ parts: [{ text: prompt }] }] }, { timeout: 15000 });
        const draft = geminiRes.data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
        // Save to Firestore
        const postRef = db.collection('linkedin_posts').doc();
        await postRef.set({
            userId,
            courseId,
            draft,
            status: 'draft',
            generatedAt: admin.firestore.FieldValue.serverTimestamp(),
            publishedAt: null,
            engagementHint: 'Ask to publish this from the LinkedIn tab in AdaptEd.',
        });
        return { postId: postRef.id, draft };
    }
    catch (err) {
        functions.logger.error('Gemini call failed:', err.message);
        throw new functions.https.HttpsError('internal', 'AI generation failed');
    }
});
/**
 * HTTP Function: generateAINotes
 * Generates AI study notes for a completed lesson.
 */
exports.generateAINotes = functions.https.onCall(async (data, context) => {
    if (!context.auth) {
        throw new functions.https.HttpsError('unauthenticated', 'Login required');
    }
    const userId = context.auth.uid;
    const { lessonId, courseId, lessonTitle, transcript } = data;
    if (!lessonTitle) {
        throw new functions.https.HttpsError('invalid-argument', 'lessonTitle required');
    }
    const prompt = `Generate structured study notes for the following lesson.

Lesson: ${lessonTitle}
${transcript ? `Content: ${transcript.slice(0, 2000)}` : ''}

Format as Markdown with:
1. ## Key Concepts
2. ## Important Formulas / Code
3. ## Common Mistakes  
4. ## Summary (3 bullet points)
5. Generate exactly 3 flashcard Q&A pairs at the end in format:
   FLASHCARD: [question] | [answer]

Be concise, technical, and use examples.`;
    try {
        const geminiRes = await axios_1.default.post(`https://generativelanguage.googleapis.com/v1beta/models/gemini-pro:generateContent?key=${GEMINI_API_KEY}`, { contents: [{ parts: [{ text: prompt }] }] }, { timeout: 15000 });
        const content = geminiRes.data.candidates?.[0]?.content?.parts?.[0]?.text ?? '';
        // Parse flashcards from content
        const flashcards = [];
        const fcMatches = content.matchAll(/FLASHCARD:\s*(.+?)\s*\|\s*(.+)/g);
        for (const match of fcMatches) {
            flashcards.push({ front: match[1].trim(), back: match[2].trim(), mastered: false });
        }
        const cleanContent = content.replace(/FLASHCARD:.+/g, '').trim();
        // Save note
        const noteRef = db.collection('notes').doc();
        await noteRef.set({
            userId,
            lessonId,
            courseId,
            title: `${lessonTitle} — AI Notes`,
            content: cleanContent,
            tags: [],
            createdAt: admin.firestore.FieldValue.serverTimestamp(),
            updatedAt: admin.firestore.FieldValue.serverTimestamp(),
            aiGenerated: true,
        });
        // Save flashcards as subcollection
        const batch = db.batch();
        flashcards.forEach(fc => {
            const fcRef = noteRef.collection('flashcards').doc();
            batch.set(fcRef, {
                ...fc,
                reviewCount: 0,
                lastReviewedAt: null,
            });
        });
        await batch.commit();
        return { noteId: noteRef.id, content: cleanContent, flashcardCount: flashcards.length };
    }
    catch (err) {
        functions.logger.error('AI notes generation failed:', err.message);
        throw new functions.https.HttpsError('internal', 'AI generation failed');
    }
});
//# sourceMappingURL=generateLinkedInPost.js.map