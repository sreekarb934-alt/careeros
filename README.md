<<<<<<< HEAD
# NEXTPATH — The AI Career Intelligence System
### Your Future. Decoded.

NEXTPATH is a full-stack, AI-powered career intelligence platform built for students to discover tailored career paths, follow adaptive multi-horizon roadmaps, close skill gaps with daily missions, build portfolio-ready projects, explore matched opportunities, and collaborate with a context-aware AI Career Agent.

---

## Key Capabilities

- **Personalized Multi-Step Onboarding**: Captures academic level, stream, subjects, interests, current skills, strengths, learning style, daily hours, and goals.
- **AI Career Discovery Engine**: Generates 3 tailored career recommendations with indicative fit estimates, required vs. missing skills, progression ladders, and industry opportunities.
- **Interactive Multi-Horizon Roadmap**: 30-day, 90-day, 6-month, and long-term milestones with status tracking, priority filters, and custom milestone creation/deletion.
- **Learn & Upskill Intelligence**: Visual skill-gap radar, weekly study bar chart, structured learning sequence, and interactive Today's Mission planner.
- **Project Studio**: Beginner, intermediate, and advanced project blueprints with step-by-step plans, portfolio tips, and roadmap integration.
- **Opportunity Radar**: Clearly labeled sample opportunities across 8 categories (Hackathons, Buildathons, Internships, Scholarships, Competitions, Workshops, Fellowships, Developer Events) ranked by profile fit.
- **Context-Aware AI Career Agent**: Streaming career strategist with access to your live profile, roadmap, skill gaps, and projects — including user-confirmed workspace actions.
- **Instant Competition Demo Mode**: Click **Explore Demo** or **Load Demo Student** at any time to explore a complete sample student journey without API credentials.

---

## Architecture

- **Frontend**: React 19, TypeScript, Vite, Tailwind CSS v4, Framer Motion, Recharts, Lucide Icons (`src/`).
- **Backend**: Node.js + Express (`server/`) serving `/api/*` and the production SPA bundle (`dist/`).
- **AI Service Layer**:
  - `GeminiAIProvider` (`server/services/ai/geminiProvider.ts`): Server-side Google Gemini API (`generateContent` structured JSON + SSE `streamGenerateContent`) when `GEMINI_API_KEY` is configured.
  - `DemoAIProvider` (`server/services/ai/demoProvider.ts`): Contextual fallback & zero-config demonstration provider, transparently labeled in the UI.
- **Persistence Layer**:
  - `FirestoreStorageProvider` when `USE_FIRESTORE=true` and GCP credentials are configured.
  - `LocalJsonStorageProvider` (`./data/sessions.json`) + browser `localStorage` cache by default.

---

## Local Development

1. Install dependencies:
   ```bash
   npm install
   ```
2. Optional: copy `.env.example` to `.env` and add `GEMINI_API_KEY`:
   ```bash
   cp .env.example .env
   ```
   *(If `GEMINI_API_KEY` is omitted, NEXTPATH runs seamlessly with the clearly labeled Demo AI Provider.)*
3. Start development servers (Express API on `:8080` + Vite dev server on `:5173`):
   ```bash
   npm run dev
   ```
4. Typecheck & Production Build:
   ```bash
   npm run typecheck
   npm run build
   npm start
   ```

---

## Deploying to Google Cloud Run

A production multi-stage `Dockerfile` is included at the repository root.

```bash
# 1. Build & deploy directly from source using Cloud Build + Cloud Run
gcloud run deploy nextpath \
  --source . \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --port 8080 \
  --set-env-vars "NODE_ENV=production,GEMINI_MODEL=gemini-2.5-flash" \
  --set-secrets "GEMINI_API_KEY=GEMINI_API_KEY:latest"
```

*Never commit `.env` or real API keys to version control.*
=======
# careeros
AI-powered CareerOS platform
>>>>>>> f7a85423262b08df5202c7fd204d45532da3394e
