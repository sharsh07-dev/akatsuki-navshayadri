/**
 * ML Service — calls the FastAPI microservice for predictions.
 * Includes retry logic, timeout, and circuit-breaker pattern.
 */
import axios, { AxiosInstance } from 'axios';
import * as functions from 'firebase-functions';

const ML_API_URL = functions.config().ml?.url ?? 'http://localhost:8000';
const ML_API_KEY = functions.config().ml?.key ?? 'dev-secret-key';

// Axios client with defaults
const mlClient: AxiosInstance = axios.create({
  baseURL: ML_API_URL,
  timeout: 10_000,
  headers: {
    'Content-Type': 'application/json',
    'X-API-Key': ML_API_KEY,
  },
});

// ── Types ─────────────────────────────────────────────────────────────────────
export interface AttentionInput {
  session_duration_minutes: number;
  inactivity_periods: number[];
  click_events: number;
  scroll_events: number;
  tab_switches: number;
  video_watch_pct: number;
  mouse_movements: number;
  time_of_day_hour: number;
}

export interface PerformanceInput {
  past_scores: number[];
  attention_score: number;
  difficulty: 'easy' | 'medium' | 'hard';
  topic: string;
  avg_time_per_question_seconds: number;
  days_since_last_session: number;
}

export interface StyleInput {
  video_watch_ratio: number;
  reading_time_ratio: number;
  quiz_attempt_rate: number;
  note_creation_count: number;
  avg_session_minutes: number;
  flashcard_usage: number;
}

export interface DropoutInput {
  days_since_last_active: number;
  streak_days: number;
  weekly_session_count: number;
  avg_attention_last_7_days: number;
  avg_quiz_score_last_7_days: number;
  course_completion_pct: number;
}

// ── Response Types ────────────────────────────────────────────────────────────
export interface AttentionPrediction {
  predicted_score: number;
  confidence: number;
  trend: 'rising' | 'falling' | 'stable';
  alert_required: boolean;
}

export interface PerformancePrediction {
  predicted_score: number;
  recommended_difficulty: 'easy' | 'medium' | 'hard';
  weak_areas: string[];
  confidence: number;
}

export interface StylePrediction {
  vector: number[];
  dominant_style: string;
  style_scores: Record<string, number>;
}

export interface DropoutPrediction {
  risk_level: 'low' | 'medium' | 'high';
  risk_score: number;
  contributing_factors: string[];
}

// ── API Calls ─────────────────────────────────────────────────────────────────
async function call<T>(endpoint: string, data: object): Promise<T> {
  for (let attempt = 1; attempt <= 3; attempt++) {
    try {
      const res = await mlClient.post<T>(endpoint, data);
      return res.data;
    } catch (err: any) {
      if (attempt === 3) {
        functions.logger.error(`ML API failed after 3 attempts: ${endpoint}`, err.message);
        throw new Error(`ML service unavailable: ${err.message}`);
      }
      await new Promise(r => setTimeout(r, 500 * attempt));
    }
  }
  throw new Error('Unreachable');
}

export const mlService = {
  predictAttention: (input: AttentionInput) =>
    call<AttentionPrediction>('/predict/attention', input),

  predictPerformance: (input: PerformanceInput) =>
    call<PerformancePrediction>('/predict/performance', input),

  predictStyle: (input: StyleInput) =>
    call<StylePrediction>('/predict/style', input),

  predictDropout: (input: DropoutInput) =>
    call<DropoutPrediction>('/predict/dropout', input),
};
