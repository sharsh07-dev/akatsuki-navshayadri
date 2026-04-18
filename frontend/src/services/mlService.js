/**
 * AdaptEd v2 — ML Service Client
 * Interfaces with the FastAPI ML backend for real-time predictions.
 */

const ML_BASE_URL = import.meta.env.VITE_ML_API_URL || 'http://localhost:8000';
const ML_API_KEY = import.meta.env.VITE_ML_API_KEY || 'dev-secret-key';

const mlFetch = async (endpoint, data) => {
    try {
        const response = await fetch(`${ML_BASE_URL}/predict${endpoint}`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'X-API-Key': ML_API_KEY
            },
            body: JSON.stringify(data)
        });

        if (!response.ok) {
            const errorData = await response.json();
            throw new Error(errorData.detail || `ML API Error: ${response.status}`);
        }

        return await response.json();
    } catch (error) {
        console.error(`Error calling ML endpoint ${endpoint}:`, error);
        return null;
    }
};

/**
 * Predict attention score based on user activity
 */
export const predictAttention = async (activityData) => {
    return await mlFetch('/attention', {
        session_duration_minutes: activityData.duration || 1,
        inactivity_periods: activityData.inactivityPeriods || [],
        click_events: activityData.clickEvents || 0,
        scroll_events: activityData.scrollEvents || 0,
        tab_switches: activityData.tabSwitches || 0,
        video_watch_pct: activityData.videoWatchPct || 0,
        mouse_movements: activityData.mouseMovements || 0,
        time_of_day_hour: new Date().getHours()
    });
};

/**
 * Predict performance on a topic
 */
export const predictPerformance = async (performanceData) => {
    return await mlFetch('/performance', {
        past_scores: performanceData.pastScores || [70],
        attention_score: performanceData.attentionScore || 70,
        difficulty: performanceData.difficulty || 'medium',
        avg_time_per_question_seconds: performanceData.avgTimePerQuestion || 45,
        days_since_last_session: performanceData.daysSinceLast || 1,
        topic: performanceData.topic || 'General'
    });
};

/**
 * Predict learning style preferences
 */
export const predictStyle = async (usageData) => {
    return await mlFetch('/style', {
        video_watch_ratio: usageData.videoRatio || 0.5,
        reading_time_ratio: usageData.readingRatio || 0.3,
        quiz_attempt_rate: usageData.quizRate || 0.2,
        note_creation_count: usageData.notesCount || 0,
        flashcard_usage: usageData.flashcardsCount || 0,
        avg_session_minutes: usageData.avgDuration || 30
    });
};

/**
 * Predict dropout risk
 */
export const predictDropoutRisk = async (userData) => {
    return await mlFetch('/dropout', {
        days_since_last_active: userData.daysInactive || 0,
        streak_days: userData.streak || 0,
        weekly_session_count: userData.weeklySessions || 0,
        avg_attention_last_7_days: userData.avgAttention || 70,
        avg_quiz_score_last_7_days: userData.avgQuiz || 70,
        course_completion_pct: userData.completionPct || 0
    });
};

export default {
    predictAttention,
    predictPerformance,
    predictStyle,
    predictDropoutRisk
};
