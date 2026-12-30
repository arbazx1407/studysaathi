# StudySaathi — M1 UI Blueprint (Guru + Skelly centric)

Source: user-approved blueprint (2026-12-30). Status per screen below.

## Screens

| Screen | Blueprint ask | Status |
|---|---|---|
| Home | Animated Skelly hero, pending tasks, Start/Replan/Ask, daily progress, next exam, focus/streak/XP, timeline, Generate Plan | ✅ v27-v31 (CLIMB banner, week strip, gauge row, deck tabs, data-driven Skelly line) + v33 rail |
| Guru — Personal Tutor ❄️ | Animated Guru + ice crystals, subject chips, doubt box, Explain/Hint/Practice, continue learning, wrong-answer analysis, weak chapters, difficulty by accuracy, offline KB | ✅ **v33** (`guruPage()`, `askGuru()`, `mistakesCard()`, `weakChapters()`, localStorage `ss-guru`) |
| Skelly — Personal Manager 🦴 | Animated Skelly, free time, Manage Today / Fix Backlog, schedule health, pending, overdue, habits, suggestions, Preview → Apply, conflict detection | ✅ **v33** (`skellyPage()`, `skelStats()`, `skelSuggestions()`, `skfix`, clash detection) |
| My Day | Day/Week/Calendar, NOW marker, locked routine rows, Auto Plan / Ask Skelly | ✅ v4-v22 timeline + week strip; NOW marker via scroll-to-current-minute. Ask Skelly = v33 page |
| Studies | Overall syllabus %, per-subject bars, chapter matrix L N D R T, HY notes/papers, Practice / Ask Guru | ✅ chapter matrix + HY seeder (v18-v26); Ask Guru link added in v33 rail/palette |
| Practice | Quiz / Numericals / Cards / Formulas / Doubts / Attendance, Guru's recommendation, recent accuracy | ✅ quiz engine + Numerical Lab + cards + formula sheet + attendance; recommendation = weak chapter (v33) |
| Focus Room | Animated Guru, 25:00, session pips 1/4, subject + chapter, Pause/Stop/Settings, Rain/Brown/Silent | ✅ pomodoro + WebAudio soundscapes + wave animation (v27); animated companion = v33 state `focus` |
| Habits / Goals / Exams / Analytics / Weekly Review / Achievements / Settings / Onboarding+Lock | as listed | ✅ all live (v4-v29); Settings now includes Look & feel (v28) + Feature guide (v29) |

## Companion motion system (v33)

| State | Guru | Skelly | Trigger |
|---|---|---|---|
| idle | floating + ice FX ❄ | floating + bone FX 🦴 | default |
| think | faster bob, orbiting FX | same | doubt submitted (420 ms) |
| teach | tilt + bright halo | — | answer rendered |
| good | jump + green halo | jump | last quiz perfect / streak ≥ 7 |
| bad | shake + red halo | shake | last quiz < 50% / overdue ≥ 3 |
| done | jump | victory bounce | all today's tasks done |
| focus | slow breathing, dim FX | quiet mode | pomodoro running |
| plan | tilt + orbiting FX | animated calendar | preview open |
| level | crystal burst | confetti | level up / streak milestone (v31) |

Implemented as CSS classes `st-*` on `.cstage`, plus `.fx i` particles and `.halo` glow.
`@media (prefers-reduced-motion: reduce)` disables all of it.
3D rigged models would need separate assets — current look is layered 2D (drop-shadow + halo + parallax FX).

## Theme tokens (v33)

`--ice` = #67e8f9 (dark) / #087eaa (light) — Guru.
`--bone` = #fbbf24 (dark) / #b45309 (light) — Skelly.
Existing: dark/light/auto, `ss-ui` accent presets (incl. PacBuck #0f6b5b), flat/glass/neon, zoom, 20px radius, ≥44px targets, mobile bottom nav + desktop rail.

## Navigation

Mobile bottom nav (v34): Home · My Day · Guru · Skelly · Focus · More.
Desktop: top nav (Home/My Day/Focus/Studies + extra: Guru, Skelly, Habits, Exams, Goals, Rewards, Analytics, Practice, Settings) + fixed right companion rail (≥1100px).
Ctrl+K / ⌘ Khojo palette reaches everything (28+ entries).

## Roadmap

- M1 blueprint — ✅ approved
- M2 core app + responsive UI — ✅ (v27-v29, v34)
- M3 exam countdown, pomodoro, SRS, Sunday planning — ✅ (earlier waves)
- M4 Guru tutoring engine + animations — ✅ **v33** (offline KB; open-ended AI needs separate integration)
- M5 Skelly management engine + scheduling — ✅ **v33**
- M6 integration, migration, offline testing, polish — ✅ ongoing (schema 6 frozen, 40/40 E2E, SW cache per release)
