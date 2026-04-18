# System Architecture — AdaptEd

AdaptEd is designed as a modular, AI-first platform. The architecture separates student interaction logic from the heavy AI processing and ML tracking, ensuring a responsive and secure experience.

## 🏗️ High-Level Design

The system follows a Three-Tier architecture with a primary focus on Edge-AI for attention tracking and Cloud-AI for content generation.

```mermaid
graph TD
    User((Student)) --> FE[React Frontend]
    FE --> AE[Adaptive Engine]
    FE --> AT[Attention Tracker - Local ML]
    
    AE --> |Prompt Engineering| AI[Groq/Gemini API]
    AI --> |JSON Content| AE
    
    FE --> |OAuth Flow| LA[LinkedIn Agent]
    LA --> |Secure Proxy| LB[LinkedIn Backend]
    LB --> |API Request| LI[LinkedIn Platform]
    
    FE --> DB[(Local/Cloud Database)]
```

## 🧠 Core Modules

### 1. Adaptive Learning Engine
- **Logic**: Uses a weighted scoring system based on response time and accuracy.
- **Mastery Tracking**: Calculates "Mastery Improvement" (ΔM) after each unit.
- **Generation**: Dynamically calls Llama-3.1 via Groq to generate MCQ questions that bridge specific knowledge gaps.

### 2. Attention Tracking Pipeline
- **Method**: Local browser-based face mesh detection.
- **Focus Score**: Calculated by tracking eye-gaze and head pose.
- **Output**: Real-time logs fed into the `UnitCompletionReport` to correlate attention with quiz performance.

### 3. LinkedIn Creator Agent
- **Secure Integration**: Uses a Python FastAPI proxy to handle OAuth secrets, keeping keys off the client-side.
- **AI Storytelling**: Context-aware prompt that transforms dry course stats into engaging first-person narratives.

## 🔄 System Workflow

1. **Initialization**: Student selects a course; the Engine retrieves current mastery level.
2. **Engagement**: While the quiz runs, the Attention Tracker monitors focus levels.
3. **Synthesis**: Upon completion, the platform aggregates quiz scores and attention data.
4. **Action**:
    - Generates personalized study notes.
    - Recommends mentors if mastery is low.
    - Offers a LinkedIn post generation for celebration.

## 🔒 Security & Performance
- **Zero-Trust Keys**: Sensitive API keys are managed via environment variables and never exposed in the browser.
- **Throttling**: Built-in request queuing for Groq API to stay within free-tier rate limits.
- **Client-Side Processing**: ML models run locally to ensure privacy and low latency.
