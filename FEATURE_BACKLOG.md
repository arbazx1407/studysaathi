# StudySaathi — Feature Backlog (curated by Arbaz + agent review)
Prioritised candidate features for M5 / M6 / v2. Each entry: WHAT + WHY + acceptance hint.
Assets already in hand are marked [ASSET].

## MUST — fold into M5/M6
- F1 · Paper Practice (PYQ quiz mode): chapter-wise question bank built from OCR'd RBSE
  Class 11 papers [ASSET: ocr_phys/, ocr_phys_hin/, notes_phys/]. Timed MCQ + short-answer,
  instant check, wrong-notebook auto-adds to Backlog as revision card. Acceptance: 1 paper
  importable as JSON seed; quiz offline-capable.
- F2 · Formula flashcards + spaced repetition: decks per subject/chapter, SRS boxes
  1/3/7/16/35 days, due-today rail on Home. Acceptance: card create/edit/review loop,
  due count badge on nav.
- F3 · Weekly share card: canvas PNG (week stats, streaks, subject bars, quote) →
  WebShare/download. Acceptance: renders identically light/dark.
- F4 · Attendance: school days + PW lectures (present/late/absent), 75% guard warning,
  monthly strip. Acceptance: PW attendance only counts on scheduled lecture days.
- F5 · Doubt log: per-subject question box (open/solved), linked to chapter, solved-doubt
  XP. Acceptance: open doubts surface in Sunday planner as "clear doubts" block.
- F6 · Focus sounds: WebAudio-generated brown noise / rain / tick (no audio files,
  offline-safe), volume + auto-stop with session. Acceptance: zero network fetches.
- F7 · Readiness predictor: syllabus% + revision% + last test marks → predicted score band
  and "3 actions to move +10 marks". Acceptance: explainable (shows weights).
- F8 · Exam-day mode: D-1 ritual checklist (bag, admit card, sleep 10:30), D-day timeline
  template, countdown tile flip animation. Acceptance: checklist persists per exam.

## SHOULD — v2
- F9 ✅ · Sleep / water / mood mini-trackers as counter-habits with week dots.
- F10 ✅ · Sunday auto-planner: next week drafted from backlog + rotation + protected blocks;
  one-tap accept/edit.
- F11 ✅ · Print weekly planner (A4 print CSS, Monday-start grid).
- F12 ✅ · Streak freeze token: 1 per week, auto-consumed on missed day, shown as ❄ on dot.
- F13 ✅ · Parent/teacher summary: PIN-gated view + JSON/PDF export of week report.
- F14 ✅ · Devanagari label toggle (Hinglish ↔ Hindi) for nav + key screens (RBSE Hindi medium).

## DELIGHT — v2+
- F15 ✅ · Badge wall share + level-up confetti already specced in UI kit.
- F16 ✅ · "Aaj ka superhero": data-driven affirmation quoting user's own best day/streak.
- F17 ✅ · PWA shortcuts (long-press icon): Start Focus, Add Task, Today's Plan (M6 manifest).
- F18 ✅ · Subject rotation coach: interleaving suggestion when same subject 3 days straight.

## OUT OF SCOPE (decided)
- Cloud sync / accounts (local-first stays); social features; ads; AI chat inside app.
