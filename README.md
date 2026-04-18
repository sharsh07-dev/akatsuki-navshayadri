# AdaptEd — Adaptive AI Learning Platform

AdaptEd is a next-generation education platform that leverages artificial intelligence to create a truly personalized learning experience. By analyzing student performance and real-time engagement, the platform dynamically adjusts content difficulty, generates tailor-made study resources, and helps students build their professional presence.

## 🚀 Key Features

- **Adaptive Learning Engine**: Real-time quiz generation that adjusts difficulty based on mastery scores (Bloom's Taxonomy inspired).
- **ML-Powered Attention Tracking**: Native face-detection and focus analysis to provide feedback on student engagement.
- **LinkedIn Creator Agent**: Automated storytelling AI that converts learning milestones into professional LinkedIn content.
- **AI Study Notes**: Automatically generated summaries, flashcards, and resources based on localized performance data.
- **Seamless Dashboards**: Specialized interfaces for Students, Mentors, and Parents to track progress.

## 🛠️ Tech Stack

- **Frontend**: React.js, Vite, Tailwind CSS, Framer Motion
- **AI Agents**: Groq (Llama-3.1), Google Gemini (Optional fallback)
- **ML**: OpenCV / TensorFlow.js for localized attention monitoring
- **Backend/Integrations**: LinkedIn OAuth 2.0, FastAPI (Proxy), Fast2SMS (Notifications)

## 📁 Project Structure

```text
├── frontend/             # React application (Vite)
│   ├── src/
│   │   ├── components/   # UI & Shared Components
│   │   ├── pages/        # Dashboard & Feature Pages
│   │   ├── services/     # API & AI integrations
│   │   └── engine/       # Adaptive Logic
├── linkedinagent/        # Dedicated LinkedIn Proxy Service
├── architecture.md         # Detailed System Design
└── prototype.md           # Prototype & Workflow Explanation
```

## 🚥 Getting Started

1. **Install Dependencies**:
   ```bash
   cd frontend && npm install
   ```

2. **Run Development Server**:
   ```bash
   npm run dev
   ```

3. **Configure Environment**:
   Copy `.env.example` to `.env` and provide your API keys for Groq/LinkedIn.

---

Created with ❤️ by **Team Akatsuki**
