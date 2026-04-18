"""
AdaptEd v2 — Pydantic Schemas for FastAPI request/response validation.
"""
from pydantic import BaseModel, Field, field_validator
from typing import List, Optional, Dict, Annotated
from enum import Enum


class DifficultyEnum(str, Enum):
    easy   = 'easy'
    medium = 'medium'
    hard   = 'hard'


# ── Request Schemas ────────────────────────────────────────────────────────────

class AttentionRequest(BaseModel):
    session_duration_minutes: float = Field(..., ge=0, le=480)
    inactivity_periods: List[float] = Field(default_factory=list)
    click_events: int = Field(..., ge=0)
    scroll_events: int = Field(..., ge=0)
    tab_switches: int = Field(..., ge=0)
    video_watch_pct: float = Field(..., ge=0, le=100)
    mouse_movements: int = Field(..., ge=0)
    time_of_day_hour: int = Field(..., ge=0, le=23)

    class Config:
        json_schema_extra = {
            "example": {
                "session_duration_minutes": 45.0,
                "inactivity_periods": [30, 60, 20],
                "click_events": 85,
                "scroll_events": 55,
                "tab_switches": 2,
                "video_watch_pct": 78.5,
                "mouse_movements": 220,
                "time_of_day_hour": 10
            }
        }


class PerformanceRequest(BaseModel):
    past_scores: Annotated[List[float], Field(min_length=1, max_length=20)]
    attention_score: float = Field(..., ge=0, le=100)
    difficulty: DifficultyEnum
    topic: str = Field(..., min_length=1, max_length=100)
    avg_time_per_question_seconds: float = Field(..., ge=1, le=600)
    days_since_last_session: float = Field(..., ge=0, le=365)


class StyleRequest(BaseModel):
    video_watch_ratio: float = Field(..., ge=0, le=1)
    reading_time_ratio: float = Field(..., ge=0, le=1)
    quiz_attempt_rate: float = Field(..., ge=0, le=1)
    note_creation_count: int = Field(..., ge=0)
    avg_session_minutes: float = Field(..., ge=0)
    flashcard_usage: float = Field(..., ge=0, le=1)


class DropoutRequest(BaseModel):
    days_since_last_active: float = Field(..., ge=0, le=365)
    streak_days: int = Field(..., ge=0)
    weekly_session_count: int = Field(..., ge=0, le=7)
    avg_attention_last_7_days: float = Field(..., ge=0, le=100)
    avg_quiz_score_last_7_days: float = Field(..., ge=0, le=100)
    course_completion_pct: float = Field(..., ge=0, le=100)


# ── Response Schemas ───────────────────────────────────────────────────────────

class TrendEnum(str, Enum):
    rising  = 'rising'
    falling = 'falling'
    stable  = 'stable'


class AttentionResponse(BaseModel):
    predicted_score: float
    confidence: float
    trend: TrendEnum
    alert_required: bool
    breakdown: Dict[str, float]


class PerformanceResponse(BaseModel):
    predicted_score: float
    recommended_difficulty: DifficultyEnum
    weak_areas: List[str]
    confidence: float
    improvement_tips: List[str]


class StyleResponse(BaseModel):
    vector: List[float]
    dominant_style: str
    style_scores: Dict[str, float]
    recommendation: str


class DropoutResponse(BaseModel):
    risk_level: str
    risk_score: float
    contributing_factors: List[str]
    intervention_message: str


class HealthResponse(BaseModel):
    status: str
    models_loaded: Dict[str, bool]
    version: str
