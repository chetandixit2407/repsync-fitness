# RepSync

**Every rep moves you forward**

RepSync is a mobile-first, zero-friction social fitness micro-habit web app built for Round 2 of the AI Product Intern Challenge. It opens directly in any browser with **zero mandatory login, zero signup, and zero installation**, loading immediately into a working guest demo (`Aarav` + crewmates `Maya`, `Kabir`, and `Riya`) with persisted `localStorage` state.

## Browser & Viewport Experience

- **Zero-Login Guest Entry:** Launches with a skippable 1.25s–1.8s Guest Pass entry transition (`Skip to App` / `Continue as Guest` / `Switch Demo Profile`) and persists a `localStorage` flag so repeat visits land cleanly. You can replay the entry transition anytime from **AI Lab**.
- **Desktop / Laptop 9:16 Mobile Frame:** On larger screens (`sm:` and up), the entire app renders inside a centered **9:16 mobile phone frame** with a subtle dark metallic outer bezel (`#050706` surrounding stage).
- **Mobile Screens:** Fills the mobile viewport cleanly edge-to-edge with thumb-friendly touch targets (`>= 44px`).

## Core Features

1. **Today (Home & 60-Second Starter)**
   - **No-Guilt Comeback Banner:** Warmly welcomes returning users (*"Welcome back — missed days don't erase your crew's reps"*) without red X marks or streak-shaming.
   - **Retake 60s Setup:** 3-question drawer (Time: `5 / 10 / 15 min`, Place: `Home / Gym / Park`, Comfort: `Nervous beginner / Some experience`) that adapts your daily micro-routine.
   - **One Small Step Today:** Primary `Start Session` CTA + guilt-free `Not today` secondary CTA that smoothly crossfades into a restorative **3-Min Gentle Stretch & Walk**.
   - **Interactive Workout Runner:** Countdown timer, `+1 Rep` tap counter, GPU-composited progress bar, and simulated non-medical form cues.
2. **Crew (Social Beyond Group Chat)**
   - **Shared Crew Rep Meter:** Combines weekly micro-reps across `Aarav`, `Maya`, `Kabir`, and `Riya` with no punitive leaderboards.
   - **1-Tap Actions:** Working `Spot Me`, `Nudge` (with ripple/pop micro-feedback), and `Join 5-Min Sync` mini-sessions.
   - **1-Tap Friend Challenge:** Generates and copies a shareable challenge invite link.
3. **Check-In (Low-Friction Food & Effort Log)**
   - **Zero Calorie Math:** Pick a sample meal photo, upload a photo, or record/type a quick voice/text note to receive qualitative labels (e.g., *Home-style protein + fiber*, *Hydration check*, *Light snack*) and supportive feedback.
   - **Optional Form Camera Preview:** On-device browser camera preview with graceful fallback to a simulated posture alignment guide if camera permission is denied or unavailable.
4. **AI Lab (Honest AI Transparency)**
   - Inspects prompt context, adaptation logic, latency, and confidence score.
   - Toggle between **Offline Heuristic Mode** and **Live Gemini API** mode, plus **Replay Guest Entry Transition**.

## Design Tokens

| Token | Value | Usage |
| --- | --- | --- |
| App Background | `#050706` | Root canvas |
| Radial Top Glow | `#101A10` | Soft ambient top glow |
| Card Surface | `linear-gradient(155deg, #0E1410 0%, #151F16 100%)` | Elevated cards (`1px solid rgba(255, 255, 255, 0.09)`, `18px` radius) |
| Primary Accent | `#B7FF00` | Primary CTAs, active nav tab, progress meter, glow borders |
| Primary Text | `#F4F7F2` | Headlines and body copy |
| Secondary Text | `#A4AEA5` | Supporting metadata and captions |
| Accent Button Ink | `#101800` | High-contrast dark ink on `#B7FF00` buttons |
| Typography | `Manrope` (fallback `Gilroy`, sans-serif) | Loaded via Google Fonts with `tabular-nums` on timers & reps |

## Local Run & Build Commands

```bash
# 1. Install dependencies
npm install

# 2. Start local Express + Vite dev server on port 3000
npm run dev

# 3. Type-check and create production build
npm run lint
npm run build
```

## Offline / Mock Fallback & Optional Gemini Setup

- **Works with Zero Keys:** RepSync runs out of the box in **Offline Heuristic Mode** using deterministic rule-based routine adaptation and qualitative check-in tagging. No API key is required to test every flow.
- **Optional Live Gemini API:** If `GEMINI_API_KEY` is configured in your environment (see `.env.example`), the Express server routes (`/api/ai/adapt-routine` and `/api/ai/analyze-checkin`) use `@google/genai` (`gemini-helium` via `ai.interactions.create`) strictly server-side so no API key is ever exposed to the browser. If Live mode is selected without a key, the UI reports the status honestly and offers a 1-tap fallback to Offline Heuristic Mode.

## Non-Medical Disclaimer

All workout routines, simulated form cues, and food/effort check-in notes in RepSync are intended solely for general habit-building support and demonstration purposes. RepSync does not provide medical, clinical, diagnostic, or nutritional-prescription advice.
