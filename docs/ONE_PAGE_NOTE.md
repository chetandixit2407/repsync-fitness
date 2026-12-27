# RepSync — One-Page Product Note

**Tagline:** *Every rep moves you forward*  
**Submission:** AI Product Intern Challenge — Round 2

---

## 1. Target User & Problem

**Who we are building for:** Gen Z beginners and irregular movers (students, early-career professionals, desk workers aged 18–26) who *want* to feel more consistent with movement but bounce off traditional fitness apps within a week.

**The core friction:**
- **Onboarding walls:** Mandatory signups, height/weight forms, and goal quizzes before seeing any value.
- **Streak-shaming:** Red X calendars and broken-streak alerts turn one busy exam or work day into an all-or-nothing quit moment.
- **Hyper-competitive social feeds:** Public leaderboards and intense gym aesthetics intimidate nervous beginners.
- **Calorie & macro anxiety:** Logging every gram of food creates guilt rather than sustainable awareness.

---

## 2. Key Product Decisions

1. **Zero-Login Guest Entry (with Skippable Guest Pass)**
   - Opens directly into a working guest session (`Aarav` + 3 crewmates) inside a focused 9:16 mobile frame on desktop or full-bleed on mobile.
   - A 1.25s lime radial pulse and skippable Guest Pass card give the app polish and optional demo profile switching (`Aarav`, `Maya`, `Kabir`) without ever blocking access.
2. **Guilt-Free `"Not today"` Swap & Comeback Framing**
   - Missing a day surfaces a calm comeback banner (*"Welcome back — missed days don't erase your crew's reps"*) instead of punitive red indicators.
   - Tapping `"Not today"` crossfades the main workout card into a **3-Min Gentle Stretch & Walk** so low-energy days still preserve momentum.
3. **Shared Crew Rep Meter (Collaborative, Not Ranked)**
   - Social accountability shifts from competitive leaderboards to a shared weekly pool (`Aarav + Maya + Kabir + Riya`).
   - 1-tap `Spot Me`, `Nudge`, and `Join 5-Min Sync` actions remove group-chat friction and celebrate micro-effort.
4. **Qualitative Food & Effort Check-In**
   - Photo, sample meal, or voice/text note check-ins return supportive, qualitative labels (*"Home-style protein + fiber"*, *"Hydration check"*)—explicitly excluding calorie math and macro grams.
5. **Honest AI Transparency (`AI Lab`)**
   - Users and reviewers can inspect the active prompt context, confidence score, and toggle between **Offline Heuristic Mode** (zero-key deterministic fallback) and **Live Gemini API** (`/api/ai/*` server proxy).

---

## 3. Non-Medical Framing & Guardrails

- All workout suggestions, simulated form cues, and check-in reflections are strictly **non-medical habit support**.
- System prompts and deterministic heuristics explicitly forbid calorie counting, macro prescriptions, diagnostic language, and streak-shaming.

---

## 4. Next Improvements (Post-Round 2 Roadmap)

- **Real-Time Crew Sync Rooms:** Lightweight WebSocket or ephemeral room state so two friends can see live rep ticks during a shared `5-Min Sync`.
- **On-Device Pose Estimation:** Optional WebGPU/MediaPipe landmark overlay in the Form Camera card while keeping all video frames 100% local to the device.
- **Calendar & Energy-Aware Smart Defaults:** Local-only adjustment of default session length (`5 / 10 / 15 min`) based on user time-of-day patterns.
