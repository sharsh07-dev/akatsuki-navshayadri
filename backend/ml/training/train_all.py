"""
AdaptEd v2  Complete ML Training Pipeline
Trains all 4 models, evaluates, and saves as .pkl files.

Run: py -3.13 training/train_all.py  (from backend/ml/)
"""
import numpy as np
import pandas as pd
import pickle
import json
from pathlib import Path

from sklearn.model_selection import train_test_split, cross_val_score
from sklearn.preprocessing import StandardScaler, LabelEncoder
from sklearn.pipeline import Pipeline
import warnings
warnings.filterwarnings('ignore')

from sklearn.metrics import (
    mean_absolute_error, r2_score,
    classification_report, accuracy_score
)
from sklearn.ensemble import GradientBoostingRegressor, RandomForestClassifier
from sklearn.linear_model import Ridge
import xgboost as xgb

MODELS_DIR = Path('saved_models')
MODELS_DIR.mkdir(exist_ok=True)

print("=" * 60)
print("  AdaptEd v2  ML Training Pipeline")
print("=" * 60)

#  Load dataset 
df = pd.read_csv('data/adapted_dataset.csv')
print(f"\n Dataset loaded: {len(df)} rows, {len(df.columns)} features\n")

# 
# MODEL 1: Attention Score Predictor (Regression  XGBoost)
# 
print("" * 40)
print(" Model 1: Attention Score Predictor")
print("" * 40)

ATTENTION_FEATURES = [
    'session_duration_minutes',
    'inactivity_count',
    'avg_inactivity_seconds',
    'click_events',
    'scroll_events',
    'tab_switches',
    'video_watch_pct',
    'mouse_movements',
    'time_of_day_hour',
]

X_att = df[ATTENTION_FEATURES].values
y_att = df['attention_score'].values

X_tr, X_te, y_tr, y_te = train_test_split(X_att, y_att, test_size=0.2, random_state=42)

att_model = xgb.XGBRegressor(
    n_estimators=300,
    max_depth=6,
    learning_rate=0.05,
    subsample=0.8,
    colsample_bytree=0.8,
    min_child_weight=3,
    reg_alpha=0.1,
    reg_lambda=1.0,
    random_state=42,
    n_jobs=-1,
    verbosity=0,
)
att_model.fit(X_tr, y_tr)

y_pred = att_model.predict(X_te)
mae = mean_absolute_error(y_te, y_pred)
r2  = r2_score(y_te, y_pred)
print(f"  MAE: {mae:.2f} | R: {r2:.4f}")

cv_scores = cross_val_score(att_model, X_att, y_att, cv=5, scoring='r2')
print(f"  5-fold CV R: {cv_scores.mean():.4f}  {cv_scores.std():.4f}")

# Feature importance
importances = dict(zip(ATTENTION_FEATURES, att_model.feature_importances_))
top = sorted(importances.items(), key=lambda x: -x[1])[:3]
print(f"  Top features: {top}")

# Save
model_data = {
    'model': att_model,
    'features': ATTENTION_FEATURES,
    'metrics': {'mae': mae, 'r2': r2},
}
with open(MODELS_DIR / 'attention_model.pkl', 'wb') as f:
    pickle.dump(model_data, f)
print(f"   Saved: attention_model.pkl\n")


# 
# MODEL 2: Quiz Performance Predictor (Regression  Gradient Boosting)
# 
print("" * 40)
print(" Model 2: Quiz Performance Predictor")
print("" * 40)

PERF_FEATURES = [
    'avg_past_score',
    'attention_score',
    'difficulty_num',
    'time_per_question_sec',
    'days_since_last_session',
    'streak_days',
    'avg_session_minutes',
]

X_perf = df[PERF_FEATURES].values
y_perf = df['quiz_score'].values

X_tr, X_te, y_tr, y_te = train_test_split(X_perf, y_perf, test_size=0.2, random_state=42)

perf_model = Pipeline([
    ('scaler', StandardScaler()),
    ('model', GradientBoostingRegressor(
        n_estimators=250,
        max_depth=5,
        learning_rate=0.07,
        subsample=0.8,
        min_samples_split=10,
        random_state=42,
    )),
])
perf_model.fit(X_tr, y_tr)

y_pred = perf_model.predict(X_te)
mae = mean_absolute_error(y_te, y_pred)
r2  = r2_score(y_te, y_pred)
print(f"  MAE: {mae:.2f} | R: {r2:.4f}")

# Difficulty recommendation thresholds
# Based on predicted score: >75  bump up, <45  bump down
thresholds = {'upgrade': 75, 'downgrade': 45}
print(f"  Difficulty thresholds: {thresholds}")

model_data = {
    'model': perf_model,
    'features': PERF_FEATURES,
    'metrics': {'mae': mae, 'r2': r2},
    'difficulty_thresholds': thresholds,
}
with open(MODELS_DIR / 'performance_model.pkl', 'wb') as f:
    pickle.dump(model_data, f)
print(f"   Saved: performance_model.pkl\n")


# 
# MODEL 3: Learning Style Classifier (Multi-class  XGBoost)
# 
print("" * 40)
print(" Model 3: Learning Style Classifier")
print("" * 40)

STYLE_FEATURES = [
    'video_ratio',
    'reading_ratio',
    'quiz_attempt_rate',
    'note_count',
    'flashcard_usage',
    'avg_session_minutes',
]
STYLE_LABELS = ['visual', 'auditory', 'reading', 'kinesthetic']

X_style = df[STYLE_FEATURES].values
y_style = df['style_label'].values

X_tr, X_te, y_tr, y_te = train_test_split(X_style, y_style, test_size=0.2, random_state=42)

style_model = xgb.XGBClassifier(
    n_estimators=200,
    max_depth=5,
    learning_rate=0.08,
    subsample=0.8,
    random_state=42,
    n_jobs=-1,
    verbosity=0,
)
style_model.fit(X_tr, y_tr)

y_pred = style_model.predict(X_te)
acc = accuracy_score(y_te, y_pred)
print(f"  Accuracy: {acc:.4f}")
print(classification_report(y_te, y_pred, target_names=STYLE_LABELS, zero_division=0))

model_data = {
    'model': style_model,
    'features': STYLE_FEATURES,
    'labels': STYLE_LABELS,
    'metrics': {'accuracy': acc},
}
with open(MODELS_DIR / 'style_model.pkl', 'wb') as f:
    pickle.dump(model_data, f)
print(f"   Saved: style_model.pkl\n")


# 
# MODEL 4: Dropout Risk Classifier (Multi-class  Random Forest + XGBoost ensemble)
# 
print("" * 40)
print("  Model 4: Dropout Risk Classifier")
print("" * 40)

DROPOUT_FEATURES = [
    'days_since_last_active',
    'streak_days',
    'weekly_session_count',
    'avg_attention_7d',
    'avg_quiz_score_7d',
    'course_completion_pct',
]
DROPOUT_LABELS = ['low', 'medium', 'high']

X_drop = df[DROPOUT_FEATURES].values
y_drop = df['dropout_label'].values

X_tr, X_te, y_tr, y_te = train_test_split(X_drop, y_drop, test_size=0.2, random_state=42)

# Ensemble: soft-vote RF + XGB
rf = RandomForestClassifier(
    n_estimators=200, max_depth=8,
    min_samples_split=8, random_state=42, n_jobs=-1
)
xgb_clf = xgb.XGBClassifier(
    n_estimators=200, max_depth=5, learning_rate=0.08,
    random_state=42, n_jobs=-1, verbosity=0
)
rf.fit(X_tr, y_tr)
xgb_clf.fit(X_tr, y_tr)

# Soft voting
rf_proba  = rf.predict_proba(X_te)
xgb_proba = xgb_clf.predict_proba(X_te)
ensemble_proba = 0.5 * rf_proba + 0.5 * xgb_proba
y_pred = np.argmax(ensemble_proba, axis=1)

acc = accuracy_score(y_te, y_pred)
print(f"  Ensemble Accuracy: {acc:.4f}")
print(classification_report(y_te, y_pred, target_names=DROPOUT_LABELS, zero_division=0))

# Feature importance from RF
importances = dict(zip(DROPOUT_FEATURES, rf.feature_importances_))
top = sorted(importances.items(), key=lambda x: -x[1])[:3]
print(f"  Top risk factors: {top}")

model_data = {
    'rf_model': rf,
    'xgb_model': xgb_clf,
    'features': DROPOUT_FEATURES,
    'labels': DROPOUT_LABELS,
    'metrics': {'accuracy': acc},
    'feature_importance': importances,
}
with open(MODELS_DIR / 'dropout_model.pkl', 'wb') as f:
    pickle.dump(model_data, f)
print(f"   Saved: dropout_model.pkl\n")


#  Save model registry 
registry = {
    'version': '2.0.0',
    'trained_at': pd.Timestamp.now().isoformat(),
    'dataset_rows': len(df),
    'models': {
        'attention':   {'file': 'attention_model.pkl',   'type': 'regression', 'target': 'attention_score'},
        'performance': {'file': 'performance_model.pkl', 'type': 'regression', 'target': 'quiz_score'},
        'style':       {'file': 'style_model.pkl',       'type': 'multiclass', 'target': 'style_label'},
        'dropout':     {'file': 'dropout_model.pkl',     'type': 'multiclass', 'target': 'dropout_label'},
    }
}
with open(MODELS_DIR / 'registry.json', 'w') as f:
    json.dump(registry, f, indent=2)

print("=" * 60)
print(" All models trained and saved successfully!")
print(f"   Output directory: {MODELS_DIR.resolve()}")
print("=" * 60)
