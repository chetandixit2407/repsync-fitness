# RepSync — AI Build & Transparency Notes

> *Template & build log documenting tools, key prompts, guest-first animation choices, and verification steps for Round 2 review.*

---

## 1. Tools & Stack Used

- **Frontend:** React 19, TypeScript, Tailwind CSS v4, Lucide icons, `Manrope` (Google Fonts)
- **Backend Proxy:** Express (`server.ts`) + Vite middleware in dev (`tsx server.ts`)
- **AI Integration:** `@google/genai` (`ai.interactions.create`, model `gemini-helium`) strictly server-side with `store: false`, paired with an in-browser deterministic heuristic engine for zero-key operation
- **Generated Sample Assets:** 3 custom sample meal images generated once via `generate_image` (`src/assets/images/meal_*.jpg`) for offline-resilient Check-In testing

---

## 2. Key Prompts & System Instructions

### A. 60-Second Routine Adaptation (`/api/ai/adapt-routine`)
- **System Instruction:** Instructs the model to act as a warm, non-judgmental beginner coach designing place-appropriate micro-routines (`Home`, `Gym`, `Park`) for `5 / 10 / 15 min`, never shaming missed days and never giving medical advice.
- **Structured Output:** JSON schema enforcing `title`, `subtitle`, `adaptationReason`, `confidence`, and 3–4 exercises with `name`, `durationSec`, `targetReps`, and a concise simulated `formCue`.

### B. Qualitative Check-In Tagger (`/api/ai/analyze-checkin`)
- **System Instruction:** Instructs the model to output 2–3 qualitative food/effort tags (e.g., `"Home-style protein + fiber"`, `"Hydration check"`, `"Light snack"`) and a 1–2 sentence supportive note while **explicitly forbidding** calorie math, macro grams, food shaming, or medical claims.

### C. Deterministic Offline Heuristic Fallback (`src/data/demoData.ts`)
- Guarantees 100% functional behavior in zero-key environments via `generateHeuristicRoutine` and `analyzeCheckInHeuristic`, surfaced transparently in the **AI Lab** drawer.

---

## 3. Guest-First Animation & UX Choices

- **Skippable Entry Transition (`EntryTransition.tsx`):**
  - Displays a 1.25s GPU-composited lime radial pulse (`transform`, `opacity`) and `RepSync` brand lockup reveal, followed by a minimal Guest Pass card (`Entering as Aarav • Guest Demo`, `Continue as Guest`, and `Switch Demo Profile`).
  - Includes an immediately accessible **"Skip to App"** button from frame 1 and respects `prefers-reduced-motion: reduce`.
  - Persists `repsync_entry_seen_v1` in `localStorage` so repeat visits land directly in the dashboard, with a **"Replay Guest Entry Transition"** button inside **AI Lab**.
- **Dashboard Micro-Interactions (`src/index.css`):**
  - Staggered card entrance (`translateY(14px) -> 0`, `opacity: 0 -> 1`, ~`70ms` step) triggered on tab entry and after closing the Guest Pass overlay.
  - Tactile card hover/press (`translateY(-2px)` on hover, `scale(0.98)` on active) and soft `#B7FF00` glow border (`rgba(183, 255, 0, 0.28)`) on primary focal cards.
  - GPU-composited `scaleX` transitions on progress meters and ripple-pop micro-feedback on **Spot Me** / **Nudge** pill actions.
  - Keyed crossfade (`repsync-crossfade`) when toggling the guilt-free `"Not today"` 3-min stretch & walk swap.

---

## 4. Manual Edits & Verification Checklist

*Update the bracketed placeholders below if you make final manual tweaks before pushing to GitHub:*

- [x] Verified zero-key offline mode works across Today, Crew, Check-In, and AI Lab
- [x] Verified `npm run lint` (`tsc --noEmit`) passes with 0 errors
- [x] Verified `npm run build` (`vite build`) succeeds cleanly
- [x] Audited repo for hardcoded API keys, tokens, PII, and medical claims
- [ ] `[Optional: Add notes on final manual UI tweaks or browser smoke tests]`
- [ ] `[Optional: Add Loom / demo recording link or live deployment URL]`
