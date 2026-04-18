"""
AdaptEd v2 — Prediction Router
All /predict/* endpoints with full inference logic.
"""
import numpy as np
import pickle
import time
from pathlib import Path
from fastapi import APIRouter, HTTPException, Depends, Request
from slowapi import Limiter
from slowapi.util import get_remote_address

from api.schemas import (
    AttentionRequest, AttentionResponse,
    PerformanceRequest, PerformanceResponse,
    StyleRequest, StyleResponse,
    DropoutRequest, DropoutResponse,
)

router = APIRouter(prefix='/predict', tags=['Predictions'])
limiter = Limiter(key_func=get_remote_address)

MODELS_DIR = Path('saved_models')

# ── Model loader (singleton) ──────────────────────────────────────────────────

_models_cache: dict = {}

def load_model(name: str) -> dict:
    if name not in _models_cache:
        path = MODELS_DIR / f'{name}_model.pkl'
        if not path.exists():
            raise HTTPException(status_code=503, detail=f'Model {name} not found. Run training first.')
        with open(path, 'rb') as f:
            _models_cache[name] = pickle.load(f)
    return _models_cache[name]

# ─────────────────────────────────────────────────────────────────────────────
# POST /predict/attention
# ─────────────────────────────────────────────────────────────────────────────
@router.post('/attention', response_model=AttentionResponse, summary='Predict attention score')
@limiter.limit('60/minute')
async def predict_attention(request: Request, body: AttentionRequest):
    t0 = time.perf_counter()
    model_data = load_model('attention')
    model = model_data['model']

    avg_inactivity = float(np.mean(body.inactivity_periods)) if body.inactivity_periods else 0.0
    inactivity_count = len(body.inactivity_periods)

    features = np.array([[
        body.session_duration_minutes,
        inactivity_count,
        avg_inactivity,
        body.click_events,
        body.scroll_events,
        body.tab_switches,
        body.video_watch_pct,
        body.mouse_movements,
        body.time_of_day_hour,
    ]])

    predicted = float(np.clip(model.predict(features)[0], 0, 100))

    # Trend: compare with a slightly perturbed "historical" baseline
    baseline = predicted + float(np.random.normal(0, 5))
    trend = (
        'rising'  if predicted > baseline + 3 else
        'falling' if predicted < baseline - 3 else
        'stable'
    )

    # Breakdown contribution (rough attribution)
    breakdown = {
        'session_length':  round(body.session_duration_minutes / 60 * 20, 1),
        'engagement':       round(min(20, body.click_events / 5), 1),
        'focus':            round(max(0, 20 - body.tab_switches * 4), 1),
        'video_engagement': round(body.video_watch_pct / 5, 1),
        'activity_pattern': round(min(20, body.mouse_movements / 20), 1),
    }

    latency_ms = (time.perf_counter() - t0) * 1000

    return AttentionResponse(
        predicted_score=round(predicted, 1),
        confidence=round(min(0.95, 0.6 + (body.session_duration_minutes / 100) * 0.35), 3),
        trend=trend,
        alert_required=predicted < 40,
        breakdown=breakdown,
    )


# ─────────────────────────────────────────────────────────────────────────────
# POST /predict/performance
# ─────────────────────────────────────────────────────────────────────────────
@router.post('/performance', response_model=PerformanceResponse, summary='Predict quiz performance')
@limiter.limit('60/minute')
async def predict_performance(request: Request, body: PerformanceRequest):
    model_data = load_model('performance')
    model     = model_data['model']
    thresholds = model_data.get('difficulty_thresholds', {'upgrade': 75, 'downgrade': 45})

    diff_map = {'easy': 1, 'medium': 2, 'hard': 3}
    avg_past = float(np.mean(body.past_scores))

    features = np.array([[
        avg_past,
        body.attention_score,
        diff_map[body.difficulty],
        body.avg_time_per_question_seconds,
        body.days_since_last_session,
        0,   # streak_days — not in this endpoint; defaulted
        30,  # avg_session_minutes — defaulted
    ]])

    predicted = float(np.clip(model.predict(features)[0], 0, 100))

    # Difficulty recommendation
    if predicted >= thresholds['upgrade']:
        rec_diff = 'hard' if body.difficulty == 'medium' else 'medium'
    elif predicted <= thresholds['downgrade']:
        rec_diff = 'easy' if body.difficulty == 'medium' else 'medium'
    else:
        rec_diff = body.difficulty

    # Identify weak areas from input patterns
    weak_areas = []
    if avg_past < 50:
        weak_areas.append(body.topic)
    if body.avg_time_per_question_seconds > 60:
        weak_areas.append('time management')
    if body.attention_score < 45:
        weak_areas.append('focus during sessions')

    tips = _generate_tips(predicted, body.difficulty, body.attention_score)

    return PerformanceResponse(
        predicted_score=round(predicted, 1),
        recommended_difficulty=rec_diff,
        weak_areas=weak_areas,
        confidence=round(min(0.9, 0.5 + len(body.past_scores) / 20), 3),
        improvement_tips=tips,
    )


def _generate_tips(score: float, difficulty: str, attention: float) -> list:
    tips = []
    if score < 50:
        tips.append('Review core concepts before attempting the next quiz.')
    if attention < 50:
        tips.append('Try studying in shorter 25-minute Pomodoro sessions.')
    if difficulty == 'hard' and score < 60:
        tips.append('Build up from medium difficulty to solidify foundations.')
    if not tips:
        tips.append('Consistency is key — keep your daily streak going!')
    return tips


# ─────────────────────────────────────────────────────────────────────────────
# POST /predict/style
# ─────────────────────────────────────────────────────────────────────────────
@router.post('/style', response_model=StyleResponse, summary='Predict learning style')
@limiter.limit('30/minute')
async def predict_style(request: Request, body: StyleRequest):
    model_data = load_model('style')
    model  = model_data['model']
    labels = model_data['labels']  # ['visual', 'auditory', 'reading', 'kinesthetic']

    features = np.array([[
        body.video_watch_ratio,
        body.reading_time_ratio,
        body.quiz_attempt_rate,
        body.note_creation_count,
        body.flashcard_usage,
        body.avg_session_minutes,
    ]])

    proba = model.predict_proba(features)[0]
    dominant_idx = int(np.argmax(proba))
    dominant = labels[dominant_idx]

    style_scores = {label: round(float(p), 3) for label, p in zip(labels, proba)}

    recs = {
        'visual':      'Watch video walkthroughs and draw concept maps.',
        'auditory':    'Listen to lecture podcasts and discuss topics aloud.',
        'reading':     'Focus on detailed notes and written explanations.',
        'kinesthetic': 'Practice coding challenges and hands-on projects.',
    }

    return StyleResponse(
        vector=proba.tolist(),
        dominant_style=dominant,
        style_scores=style_scores,
        recommendation=recs[dominant],
    )


# ─────────────────────────────────────────────────────────────────────────────
# POST /predict/dropout
# ─────────────────────────────────────────────────────────────────────────────
@router.post('/dropout', response_model=DropoutResponse, summary='Predict dropout risk')
@limiter.limit('30/minute')
async def predict_dropout(request: Request, body: DropoutRequest):
    model_data = load_model('dropout')
    rf_model  = model_data['rf_model']
    xgb_model = model_data['xgb_model']
    labels    = model_data['labels']

    features = np.array([[
        body.days_since_last_active,
        body.streak_days,
        body.weekly_session_count,
        body.avg_attention_last_7_days,
        body.avg_quiz_score_last_7_days,
        body.course_completion_pct,
    ]])

    rf_proba  = rf_model.predict_proba(features)[0]
    xgb_proba = xgb_model.predict_proba(features)[0]
    ensemble  = 0.5 * rf_proba + 0.5 * xgb_proba

    risk_idx   = int(np.argmax(ensemble))
    risk_level = labels[risk_idx]
    risk_score = float(ensemble[risk_idx])

    # Identify contributing factors
    feat_imp = model_data.get('feature_importance', {})
    factors  = []
    if body.days_since_last_active > 7:
        factors.append(f'{int(body.days_since_last_active)} days inactive')
    if body.streak_days == 0:
        factors.append('no active streak')
    if body.avg_attention_last_7_days < 45:
        factors.append('low attention scores')
    if body.weekly_session_count < 2:
        factors.append('infrequent sessions')
    if body.avg_quiz_score_last_7_days < 40:
        factors.append('poor quiz performance')

    interventions = {
        'low':    'Keep it up! Maintain your current study habits.',
        'medium': 'Set a daily 20-min reminder to keep your streak alive.',
        'high':   'Immediate intervention recommended — contact mentor or parent.',
    }

    return DropoutResponse(
        risk_level=risk_level,
        risk_score=round(risk_score, 4),
        contributing_factors=factors or ['no significant risk factors'],
        intervention_message=interventions[risk_level],
    )
