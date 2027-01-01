# StudySaathi — Unattended Wave Report (v3 → v4)
Date: 2026-12-30 · Agent-run milestones while ChatGPT was rate-limited & Arbaz at school.

## Live URLs
- App: https://arbazx1407.github.io/studysaathi/ (v4, PWA-installable, offline-capable)
- UI Kit v2 (visual contract): https://arbazx1407.github.io/studysaathi/uikit/
- Feature backlog: https://arbazx1407.github.io/studysaathi/BACKLOG.md
- Companions: /assets/guru-tutor.png (Guru · Tutor), /assets/skelly-manager.png (Skelly · Manager)
- Physics PYQ notes app (linked in Studies): https://arbazx1407.github.io/azz1427/
- Local session preview: port 8080 panel ("StudySaathi app")

## Waves completed this session
### Wave A — M4.5 UI Excellence (kit alignment)
- Segmented radial gauge (52 ticks, glow, center disc): Home READINESS card, Analytics WEEK SCORE, Exams predictor gauge
- Pixel heatmap (7×18, 5 accent steps, tinted card): Analytics consistency
- Bento stat cards (sparkline + icon tile): Analytics KPI row
- Page-transition fade, nav active-pill slide, level-up confetti (18 particles, reduced-motion safe)
- Companions integrated: Skelly greets on Home with rotating Hinglish manager lines; Guru coaches in Focus room; dialogue arrays 8+8, no immediate repeat
- Motion/depth/type tokens per kit; typography already embedded (v3 pull-forward)

### Wave B — M5 Analytics + Backlog MUST F1–F8
- F1 Paper Practice: 56-question RBSE Class 11 PYQ-style bank (7 chapters, Hinglish, answers + explanations) embedded offline; Mixed/chapter sets, 8Q rounds, result gauge, attempt history
- F2 Flashcards: 29 formula seeds, SRS boxes 1/3/7/16/35 days, due badge, flip + Again/Good/Easy grading
- F3 Share card: 1080×1080 canvas PNG (week focus bars, tasks, streak, quote) download/share
- F4 Attendance: week grid, school P/A/L + PW toggle per day
- F5 Doubt log: add/solve/reopen/delete per doubt
- F6 Focus sounds: WebAudio-generated brown noise + rain (zero files, offline), chips in Focus room
- F7 Readiness predictor: 40% syllabus + 30% revision + 30% streak factor gauge + top-3 weak subjects
- F8 Exam-day ritual: D-1 checklist per next exam (6 items, persisted)
- Analytics page: week score gauge, bento KPIs, subject-wise focus bars, heatmap, weekly reflection (saved per ISO week)
- Schema 3→4 migration (practice/att/ritual/refl/sounds/say keys), backup checksum flow untouched

### Wave C — M6 PWA Release shell
- manifest.webmanifest (standalone, shortcuts, maskable icon, hi-Latn lang)
- sw.js: precache shell+companions+icons; navigate = network-first w/ offline fallback; assets = cache-first + background revalidate; old-cache cleanup; controllerchange auto-reload
- Icons 192/512/maskable generated (violet gradient + ◈ diamond)
- SW registration guarded to HTTPS; update lifecycle toast via reload

## Testing (jsdom E2E, tests/smoke-v4.js — 11/11 PASS, 0 runtime errors)
onboarding hero+5 steps · home Skelly+gauge(52 ticks) · nav Analytics/Practice · analytics (gauge/bento/heatmap/predictor) · quiz full 8Q round + attempt record · flashcards add/flip/grade · doubts add/solve · attendance toggle · focus Guru + sound chips guard · exams no-crash · persistence schema4 + quiz record
Run again anytime: cd /tmp/tst && node ss.js (jsdom stubs: crypto/isSecureContext/structuredClone-realm/matchMedia/dialog)

## Bugs found & fixed in ChatGPT's v3 during integration
1. Nav dispatcher had explicit page list — Analytics/Practice cases added
2. (verified OK) restore gate accepts schema [1,2,3] + migrate to 4 — exports now write v4; NOTE: old v1-3 backups still restore fine, v4 backups need this build+ (acceptable, documented)

## Remaining / next wave (v2 backlog SHOULD+DELIGHT)
- Sunday auto-planner upgrade, sleep/water/mood counters, streak freeze token, print planner, Devanagari toggle, parent summary, PWA shortcuts wiring (#focus/#day hash routing), badge-wall share
- Physical tablet QA by Arbaz (install prompt, offline cold start, drag touch, iPad Safari)
- ChatGPT handoff: when credits reset, give it this report + BACKLOG.md; it can continue from v4 (schema 4)

## Workspace housekeeping (done earlier this session)
147MB → 71MB: removed Unselected files/, google_drive/ ref, duplicate physics zips, graded cache, consumed screenshots, .idsig sidecars, old renderer. Kept: photos, keystore+backup, OCR/notes source, apk-src, StudySaathi versions.

---

## Addendum — v5 → v10 waves (2026-12-30, self-built + tested + deployed)

All live at https://arbazx1407.github.io/studysaathi/ (single index.html, SW cache bumped each version).

- **v5** (md5 a439ea55): wellness counters (water/sleep/mood), affirmation card, 3-day rotation coach, My Day print planner + print CSS, RBSE Physics blueprint card, copy weekly summary, hash routing (#focus/#day/...), schema 5.
- **v6** (md5 4ff7e45e): **Chemistry + Biology question banks** — 24 Chem (Mole/Atomic/Periodicity/Bonding) + 25 Bio (Living World/Cell/Plant Kingdom/Morphology) MCQs in Hinglish → BANK 105; routeHash() now also runs at boot (PWA shortcut cold start).
- **v7** (md5 4061fda3): **Streak Freeze token** (Analytics → 🛡 card; costs 25+15×used XP; frozen gap days don't break streaks in stats()) + **Sunday auto-planner** (sunCard on Home, "Plan ko tasks banao" creates 4 valid tasks via choices()+free()). **Schema 6** (`frz:{days:[],used:0}`), migration 5→6, restore gate [1..6].
- **v8** (md5 476570235): 24 new Chem/Bio **flashcards** → FCARDS 53; **Parent weekly report** card on Analytics with print-only CSS (`body.printing-parent`).
- **v9** (md5 142ee16b): **RBSE blueprint tabs Physics/Chemistry/Biology** with official BSER 2026-27 unit marks + HY dates (Phy Dec 5 9:30–12:45; Chem Nov 28 2:00–5:15 revised; Bio Nov 27 9:30–12:45).
- **v10** (md5 4cb08d07, LIVE): **PCB Mock** — 24Q mixed Physics/Chem/Bio, timed; attempt seconds saved in quiz record (`s`), shown in Recent attempts.

**Tests:** `tests/smoke-v10.js` (jsdom E2E) — 24/24 PASS, 0 runtime errors. Covers onboarding, nav, quiz, mock timer, flashcards, doubts, attendance, focus, exams, wellness, print, RBSE tabs, csum/psave, freeze, sunday planner, hash routing, schema-6 persistence.

**Research sources:** BSER Class 11 syllabus 2026-27 unit marks (jagranjosh/careers360/matrixhighschool); HY timetable Nov 25–Dec 12, two shifts.

**Patcher discipline (lesson):** every patch script must guard `count==1` per replace (see /tmp/patch5.py pattern) — patch4.py silent no-ops caused the v4→v5 rework.
- **v11** (md5 2a32e43a, LIVE): +26 Chemistry MCQs covering Thermodynamics, Equilibrium, Redox, Organic Basics, Hydrocarbons → **BANK 131** (Physics 56 / Chem 44 / Bio 31). PCB Mock pool now draws from all units.
- **v12** (md5 bdda9070, LIVE): +22 Biology MCQs (Animal Kingdom, Biomolecules, Cell Division, Plant & Human Physiology) → **BANK 153** (Physics 56 / Chem 44 / Bio 53).
- **v13** (md5 cf93c09a, LIVE): +28 Physics MCQs (Bulk Matter, Thermodynamics, Kinetic Theory, Oscillations & Waves) → **BANK 181**, ab Physics ke saare 10 RBSE units covered. Mock pool = full PCB.
- **v14** (md5 ea66389c, LIVE): Exams page par "HY exams bharo (RBSE)" button — Bio Nov 27, Chem Nov 28, Physics Dec 5 auto-seed with dedupe (Exam records me time blank, duration 195 — validator rule).
- **v15** (md5 7e62b896, LIVE): **Badge wall** — 10 derived badges (streaks, level, quiz count, accuracy, mock, focus hours, cards, wellness) on Home + Analytics.
- **v16** (md5 0905ae8e, LIVE): **Formula sheets** for Physics/Chemistry/Biology on Practice, tab-linked with RBSE blueprint (rbseSub).
- **v17** (md5 e8ebdc6e, LIVE): **Galati Drill** — har attempt ke wrong questions record hote hain (`w` array), Practice par "Retry galat sawal" card (last 15 attempts se match, max 12Q set).
- **v18** (md5 7ddff0a1, LIVE): **Devanagari toggle** — Settings → भाषा/Language; hi mode me nav buttons Hindi (होम/मेरा दिन/फोकस/पढ़ाई/आदतें/परीक्षा/लक्ष्य/इनाम/रिपोर्ट/अभ्यास/सेटिंग), localStorage `ss-lang` persisted.
- **v19** (md5 26e66587, LIVE): share card canvas par earned badges row (emojis + x/10).
- **v20** (md5 99fc2726, LIVE): +22 Chem/Bio flashcards → **FCARDS 75** (Physics 29 / Chem 24 / Bio 22).
- **v21** (md5 066d2e74, LIVE): PCB readiness card on Practice — Physics/Chemistry/Bio ke bank size, attempted Qs, accuracy meters.
- **v22** (md5 d247f218, LIVE): heatmap par ❄ frozen-day marker (blue outline), missed-day par auto streak-freeze (single gap only, cap 3 uses), wellness card me 7-din dots.
- **v23** (md5 d479ca79, LIVE): +26 **Maths** MCQs (Sets, Trigonometry, Complex Numbers, Sequences, Limits, Straight Lines) → **BANK 207** (Physics 84 / Chem 44 / Bio 53 / Maths 26). Quiz chips me Maths chapters auto-add (CHS BANK se derive hota hai).
- **v24** (md5 7683ac4d, LIVE): Maths blueprint tab (units: Sets 11, Algebra 13, Trig 10, Coordinate 10, Vectors 7, Calculus 6, Stats 13) + Maths formula sheet.
- **v25** (md5 11cde770, LIVE): +12 Maths flashcards → **FCARDS 87** (Physics 29 / Chem 24 / Bio 22 / Maths 12).

**Current live state (v25):** BANK 207 MCQs (Phy 84 / Chem 44 / Bio 53 / Maths 26), FCARDS 87, schema 6, SW cache ss-v25-1, 30 E2E tests green (tests/smoke-v25.js).
- **v26** (md5 612fe603, LIVE): **UI management overhaul** — Home: 5 coach cards ka dher → ek deck with tabs (💧 Wellness / 📅 Plan / 🏆 Badges / 🦸 Pep); Practice: RBSE blueprint + formula sheet + PCB readiness ek collapsible `<details class="ref">` me; Analytics: subject-focus+heatmap aur badges+freeze+parent grouped collapsibles. 30/30 tests.
- **v27 PREMIUM UI** (md5 d5ab0fb4, LIVE) — user ke Pinterest refs se design language:
  - **Floating bottom nav** (mobile <900px): pill bar, active tab = accent-filled rounded button (ref: mobile navigation bar pin)
  - **Week strip**: Mon–Sun date chips, today = accent tint, past = dim; tap → us din ka My Day (ref: pastel planner)
  - **CLIMB banner**: skewed gradient banner with 42px week-score % + hatched overlay (ref: anime CLIMB banners)
  - **Focus waveform**: 28 animated bars jo timer chalne par pulse karte hain (ref: waveform silhouettes)
  - **Neon stat numbers**: gradient-clipped 32px bold figures (ref: habit-tracker dark widgets)
  - Card radius 20px unified; 31/31 E2E tests.
- **v28 GRAPHICS + CUSTOMISATION** (md5 2375815e, LIVE): Settings → "🎨 Look & feel": 6 accent presets (incl. PacBuck #0f6b5b) + free color-picker, card styles Flat/Glass/Neon (backdrop-blur / neon glow borders), text zoom 92/100/108%, ambient animated orb background (main::before), neon heatmap glow. Persisted in localStorage `ss-ui` {hex,style,zoom}; `applyUI()` runs in render() after theme(). 32/32 tests.
- **v29** (md5 4570e477): **Ctrl+K command palette** (26 entries: pages/actions/looks/help, live filter, synthetic dispatch), **Feature guide** modal (9 groups), **subject-tinted task rows** (SUBJC pastel map), micro-interactions (press scale, card enter anim), **level-up overlay**.
- **v30** (md5 9422dc18): **data-driven Guru/Skelly** — ctxLine() composes lines from last quiz accuracy, streak, today's tasks/focus, time-of-day (no more static rotation).
- **v31** (md5 91ae2718, LIVE): **first-launch 4-step tour** (bottom nav → palette → deck → guide; ss-tour flag), **streak milestone overlays** at 7/14/21/30/50 din + confetti. 36/36 E2E tests (tests/smoke-v31.js).
- **v32** (md5 91ae2718→ superseded): **companion rail** — ≥1100px par right side 2 fixed slots (Guru/Skelly), mood classes, live stats, quick actions.
- **v33** (md5 a7ac98d8): **dedicated Guru + Skelly pages** (M1 blueprint ka M4/M5 core):
  - `cstage(who,state,px)` motion-state stage: halo + floating FX (Guru ❄/✨/📐, Skelly 🦴/⚙️/📅) + 9 states (idle/think/teach/good/bad/done/focus/plan/level) driven by real data (timer, last quiz, tasks, streak, overdue).
  - **Guru engine (offline):** subject chips → doubt box → `askGuru()` matches BANK(207)+FCARDS(87)+FORMULAS by token overlap → concept, formula sheet rows, 4-step method (numerical vs theory variant), 3 same-type solved sawal, weak-chapter list, revision due. Hint mode = first formula/step only. Practice = quiz of matched chapter. History in localStorage `ss-guru`. `mistakesCard()` = wrong-answer analysis from last 15 quizzes (`r.w`), top-5 chapters + Galti Drill.
  - **Skelly engine:** `skelStats()` = free time (awake − school − task minutes − 90 chores), pending, overdue, habits %, day score, **schedule health** = .45·day + .30·habits + .25·(100−20·overdue). `skelSuggestions()` = 6 rule-based nudges (backlog, overload, low free time, weak chapter accuracy, SRS due, exam ≤7 din). Preview Plan → Apply, **Fix Backlog** (overdue → today), **time-clash detection** between today's tasks.
  - Theme tokens `--ice` (Guru #67e8f9 / light #087eaa) + `--bone` (Skelly #fbbf24 / #b45309); reduced-motion respected.
- **v34** (md5 585561f1, LIVE): bottom nav = Home/My Day/**Guru**/**Skelly**/Focus/More (companions ek tap door, mobile par); GUIDE me 2 naye sections; rail buttons ab Guru/Skelly pages kholte hain. 40/40 E2E (tests/smoke-v34.js).
- **v35** (md5 25aab128, LIVE): **SS3D — in-app software 3D engine** (zero deps, zero network). Rigged hierarchical skeletons: Skelly = 51 bones/parts (skull+jaw+teeth, glowing eye sockets, 4 rib pairs + sternum + iliac wings, spine, arms/hands, legs/feet); Guru = hooded mage (open-front hood shell, glowing eyes, beard, staff + ice orb, book, 5 orbiting ice crystals). Perspective projection + painter's sort + Lambert/spec/rim shading (Guru ice rim, Skelly amber rim). **Interactions: drag = orbit, wheel/pinch = zoom, tap = poke (squash + particle burst + Hinglish reaction line), double-tap = spin.** Living: breathing, blinking lids, jaw-sync speech, head tracks pointer, idle micro-emotes every 7-15s. 9 mood poses (idle/think/teach/good/bad/done/focus/plan/level) driven by app data; quiz right/wrong → cheer/sad; level-up & milestones → cheer burst. Canvas 2D @30fps (rail 20fps), auto-fit camera, area culling, color cache; `prefers-reduced-motion` freezes; Settings/palette me 3D↔2D-art toggle (purane phones); no-WebGL/2d-context → PNG fallback. tests/engine3d.js (9 checks: render bounds, 9 poses distinct, orbit, poke, jaw-sync, blink, crystal orbit, zoom clamp, PNG fallback). preview/*.png = actual renderer output.
- **v36** (md5 c222975c, LIVE): **ref-matched low-poly 3D models** (user ke Pinterest refs ke same-to-same):
  - **Skelly = hooded skeleton mage**: bent-tip teal hood + pink rim/arch trim, skull (dark sockets + glow pupils + jaw/teeth), rib window (4 rib pairs + sternum over black cavity), gold brooch + belt with pink gem, teal gown with pink edge panels + hem, wide teal sleeves with pink trim, bony arms + 3-finger hands, bone feet/toes under hem, **ring-headed staff** with gold grips, **5 floating pink crystals** (orbit), ground spikes.
  - **Guru = ice golem**: faceted 7-side rock torso, dark face cavity with **glowing cyan slit eyes** + cream brow/cheek plates + jaw, **3 ice shards on head**, shoulder pauldrons with ice shards, chunky arms + big fists with cream knuckles + ice shards, stubby legs + cream toe caps, chest diamond plate + cyan gem, belt diamond + gem, cyan glow strips.
  - New materials (teal/pink/gold/rock/plate/ice/pinkGlow/spike/cav), torusFull primitive, finger cones; poses retuned (victory arms up-out so sleeves don't cover face). preview/*.png updated = actual renderer output. 41 E2E + 9 engine tests PASS.

## v38 — AURORA-LIGHT STUDIO (2026-11-25)
- **Emoji/icon-font BAN**: poore app se ~90 emoji/glyph hatsaye; 30+ **custom futuristic SVG symbols** sprite me (guru, skelly, shield, dna, medal, gauge, cards, drp, tools, loop, rule, moon, hero, wave, spark, bolt, flask, doc, user3d, robot mood faces m1-m5, quest, chk, xmark...). Toasts me `[[ic:name]]` placeholder → SVG.
- **3D particles procedural**: burst/poke particles ab canvas-drawn shapes (flake/spark/gem/bone/cog/star/burst/confetti) — koi glyph text nahi. Dialogue lines se emoji clean.
- **Aurora-Light theme (default)**: animated aurora mesh background + fine grid mask, glassmorphism cards (blur+saturate, gradient ring, inner top-light, hover lift+glow), gradient headings, gradient primary buttons with shine sweep, floating glass bnav with **active bubble lift**, holo-pod dark stage with neon rim, gradient scrollbars/selection. Dark mode bhi polished; Flat escape-hatch; Neon preserved.
- **Refs wave (17 Pinterest screens)**: (1) Day-ritual timeline — MORNING·ACTIVATE / MIDDAY·RESET / EVENING·RELEASE neon tiles + glowing vertical rail + dots, profile times + task-done % se data-driven. (2) Week strip → **circular day badges** with conic progress rings (sleep-app ref). (3) **Ring rail**: Tasks/Focus/Accuracy circular progress chips. (4) Analytics: **segmented multi-colour arc gauge** "Aaj ka balance" + 2×2 stat tiles (subject-wise hours). (5) **Theme studio**: segmented Auto/Light/Dark, glow accent dots, radius + density sliders, smooth-anim & bold-focus switches, 6 **preset theme cards** (Minimal/Pastel/Bold/Dark/Gradient/Neutral), **palette stack** preview, **bot-face picker** + glow colour (robot mood refs). (6) Empty states me **pixel night-desert scene** SVG. (7) Neon glow divider lines. (8) 48px rows spacing rule.
- Prefs migration: `ss-uigen37` flag (schema 6 untouched) → existing users ek baar Light+glass par; naye installs default Light. ss-ui me gen37/rad/dens/anim/focus/bot/botCol (localStorage alag, schema safe).
- Tests: E2E 41/41 (harness ko StudySaathi-key filter + svg-aware regex), engine 9/9, NO RUNTIME ERRORS. sw `ss-v38-1`.
- **LIVE**: md5 `3c4b248423fb7a8ee768c613c27aeca3`, sw ss-v38-1, poll 4 · commit `11f373b` · https://arbazx1407.github.io/studysaathi/
- Models: v36 rigs unchanged (Guru accepted; Skelly turntable rebuild ChatGPT handoff me pending).

## v39 — CHATGPT MERGE #1: SKULLY RENDERER + NUMERICAL LAB (2026-12-30)
Source: ChatGPT export `index (7).html` (Drive id `1aiWEZKiVLgqUu54fiaWit7xG7v79Sq_O`, 2,325,377 B, md5 `7832a1dde90132253996bb6868d220ad`) — built on top of our v38 (sirf 1 identifier lost: `odl`, unused).
- **SKULLY — offline software 3D renderer** (SS3D se alag, Skelly page ke liye dedicated): `makeSkully()` geometry, `skMatrix`/`skCombine` 4×4 transforms, `skRaster(w,h)` z-buffered triangle rasteriser (Uint32 pixels + Float32 depth), `skPose(name,t,clip,age,aim)` clips (wave/salute/talk/victory/sleep/late…), `mountSk()` rAF loop (desk 33 ms / mini 68 ms throttle, offscreen+dialog+hidden skip, `prefers-reduced-motion` freeze), `skStage()` UI (drag rotate, ± zoom, pause, spin, pose buttons, `.skHint` line), `skDialog` full-screen expand.
- **Skully desk**: `skDesk()` + `skQuery/skReadout/skBrief` — next task / free time / backlog / exam answers live data se, har answer me CTA button.
- **Numerical Lab**: `BANK` 207 → **247** (40 original Physics numericals), `solutions26` step-by-step Map, `labView()` 5 sets × 8 Q, `questionView()` MCQ + solution steps, `shuffle26`, `countdown26` exam banner.
- Reference tab, Studies nav + More sheet, buffer-aware free-time windows, route-change scroll-to-top, backup export/verify **schema-tolerant** (`schemaVersion: data.schemaVersion`, 3↔6 accept) — DB schema 6 frozen, koi migration change nahi.
- **Embedded offline artwork**: `offlineArt` = guru + manager PNG base64 (2D-mode fallback), fonts Poppins/Inter base64 woff2 — zero network deps.
- Deploy fixes (mine): Cloudflare **rocket-loader** artifacts hataye (`<script type="…-text/javascript">` → `<script>`, cdn-cgi script removed — warna app hi na chalti), `<link rel="manifest">` wapas, HASHMAP `#manager`, sw `ss-v39-1`, `assets/guru-tutor.png` + `assets/skelly-manager.png` precache.

## v40 — CHATGPT MERGE #2: GURU ROBOT 3D + 48 EXPRESSIONS (2026-12-31)
Source: `index (8).html` (title "StudySaathi v40", 1,684,474 chars) + `Guru-3D.html` (54 KB standalone) — Guru-3D.html ke **saare 118 identifiers v40 me maujood** (fully integrated), v39 ka kuch bhi lost nahi (LOST = 0).
- **GURU — offline software 3D robot renderer**: `guruGeometry(detail)` mesh (3 LOD: 0.34 / 0.64 / 0.89 by width, `guruDetailCache`), `guruShade`/`guruFinish` (Lambert + rim + occlusion + glaze), `guruRaster(w,h)` z-buffer rasteriser, `guruMotion` (breathing, blink, gaze `lookX/lookY`, idle turn), `mountRobot()` rAF loop (desk 39 ms / mini 115 ms throttle, offscreen/dialog/hidden skip, reduced-motion freeze, `canvas.respond()` + `canvas.syncMotion()` API).
- **48 expressions** (`guruMoods`): idle, hello, curious, happy, delighted, excited, wink, surprised, bored, sleepy, asleep, awake, sad, disappointed, angry, annoyed, worried, dizzy, shy, thinking, teaching, focus, proud, dance, stretch, sneeze, wave, agree, disagree, cheer, encourage, confused, calm, listening, relieved, laugh, frustrated, embarrassed, determined, impressed, sick, scared, yawn, pose, left, right, sing, break — sab ke silhouettes distinct (test verified 48/48).
- **robotDesk UI**: status light (mood label), `.robotTalk` live line, Pat / Dance / Sleep / **All 48** gallery panel, auto-rotate, zoom ±, reset view, expand → `robotModal` full viewer, drag-rotate + hold-to-pat + double-tap-to-wink, idle routine (14 s baad wave/listening/stretch/curious/yawn/pose/calm cycle).
- **9 iris colours** (`guruColors`: Aqua/Blue/Violet/Purple/Pink/Green/Yellow/Orange/Red) → localStorage `ss-guru-iris`.
- **Chimes (opt-in, default OFF)**: `robotChirp(mood)` WebAudio melodies (sing/dance/asleep/delighted/cheer/sneeze/sad…), `AudioContext` lazily user-gesture par, `robotState.sound` guard, try/catch — koi autoplay violation nahi.
- **Cross-page bots**: `robotAvatar()` (bnav/rail mini guru) + `robotClip()` (chat rows), `mountBots()`, `signalGuru(mood)` → saare `.guruBot` canvas 3.8 s tak wahi mood dikhate hain (quiz right/wrong, level-up, doubt answer), `deskMood()` = guruBusy→thinking / answer→teaching|curious / timer→focus|break / state→proud|encourage|cheer.
- **Size win**: guru fallback PNG 671 KB (768×740) → **149 KB (560×630)**; single file 2.32 MB → **1,686,822 B (1.68 MB)**.
- `cstage()` split: Guru page par bada stage = robotDesk (SS3D cstage nahi); Skelly page par = skStage; mini 96 px slots ab bhi SS3D `canvas.c3d` + halo (+ `.fx` ≥140 px) — SS3D engine **byte-identical** to v38 (diff = 0).
- Deploy fixes (mine): `<link rel="manifest">` wapas (v40 export me missing tha), HASHMAP `#manager` + `#lab`, sw `ss-v40-1`, naya `assets/guru-tutor.png`.
- **Tests 77/77**: `tests/smoke-v40.js` 41 (3 assertions v40 markup par update: robotDesk/guruBot + "Guru se poochho" heading + deskMood thinking), `tests/v40extra.js` 16, `tests/render40.js` **11 new** (real-2D-context shim se dono software renderers: 48 moods × 3 zoom = 144 frames no-NaN, 700×834 frame 42 ms, skully 21 frames, desk mount, controls, iris persistence, chime guard, SS3D coexistence), `tests/engine3d-v40.js` 9. NO RUNTIME ERRORS.
- **PENDING DEPLOY**: md5 `58bc7f47a0e32ed76c8eebc18cfa5627`, sw `ss-v40-1` — push ke liye fresh PAT chahiye.

## OPS — apna build/server/deploy pipeline (2026-12-31)
User directive: **UI waves = ChatGPT, app-building/server/ops = Arena agent.** Isliye `tools/` banaya (repo me versioned):
- **`tools/devserver.js`** — zero-dep Node dev server (port 8000, 0.0.0.0): workspace app serve karta hai; html/sw/manifest `no-store`, png/woff2 immutable cache, `Service-Worker-Allowed: /`, sahi MIME (manifest = application/manifest+json), `/healthz` JSON (bytes+md5), extension-less routes par SPA fallback, path-traversal guard. Live preview isi se chalta hai.
- **`tools/check.sh [target.html]`** — test gate: structural sanity (single inline script, no CDN/Cloudflare artifacts, manifest link, 0 raw emoji) → `node --check` → 4 suites (smoke 41 + extras 16 + renderers 11 + engine 9 = **77**) → ALL GREEN. jsdom on-demand install (snapshot me node_modules persist nahi hota). `SS_TARGET`/`SS_ENG` env se kisi bhi candidate file par gate chalta hai (target alag ho to SS3D span `tools/_extract_engine.py` se extract).
- **`tools/ingest-cg.sh <export>`** — ChatGPT export intake: rocket-loader/cdn-cgi sanitize, manifest link restore, md5 pair, identifier diff (NEW/LOST + engine markers), phir poora gate sanitized file par. Promote nahi karta — decision mera.
- **`tools/deploy.sh <PAT> [msg]`** — gate → workspace sync → commit → push (PAT sirf inline push URL me, error logs se scrub) → live poll 8×15s md5 + sw cache → LIVE ✅ line.
- Test files ab target-aware hain (`SS_TARGET` env / argv[2]) — smoke/v40extra/render40/engine3d-v40.
- Ingest demo (v40 export): NEW=0 LOST=0, gate 77/77 — sanitizer + gate production-ready.
- **PENDING:** live deploy v40 — 4 local commits (`fda40b3` v39, `050376d` v40, `e08ff1b` docs, `671dff1` wave-prompt) push ke liye fresh PAT chahiye.

## v41 — CHATGPT 50-WAVE MEGA MERGE (2026-12-31)
Source: `index (9).html` (title v41, 1,745,118 B, md5 `0e148aa9d9044057c0105df6487a31cb`) — ChatGPT ne `PROMPT-V41-50WAVES.md` ki **saari 50 waves** implement kiye (file me `/* == WAVE nn == */` comments मौजूद, 50/50). CF artifacts is baar 0 (export discipline follow hui). LOST identifiers: sirf `cf` (unused var).
- **W23-25 Focus Studio**: `.studio41` + `.orbit41` dial, `#elapsed41` SVG progress ring, 3× `.mile41` milestone dots, zen mode (`body.zen41`, `[data-wave="zen"/"exit"]`), `live41()` — document.title countdown + `.mini41` pills (bnav notch, rail, robotTop) + ring dashoffset rAF; `suggestion41()` break coach curve 5/5/5/10/15/15 (`totals41().run` se); `smart41()` Smart-break card.
- **W5 liquid notch**: `.float41` button bnav me (7th, `data-float`), bot face ya mini timer; slide animation.
- **W19-21 bots**: `botFace(mood,hue,shape)` 30 SVG faces (`faces41`), `extras41` accessories, customizer = 22 `shapes41` + 12 `sw41` hues + pose tabs + `png41()` export + Copy JSON; `ss-ui.botShape/botHue`.
- **W4/W9/W11/W13**: Settings 7 groups (`group:0-6`), theme studio v2 (font/glow-line pickers, grid+tick toggles), `palettes41` 10 presets, `lines41` 18 glow-lines (`style41()` --gh/--gw/--gl vars set karta hai).
- **W16/W18/W26-30/W37/W39-42**: Smart-break card, `lost41()` 404 mascot page, tablet icon-rail CSS (`#app > nav:not(.bnav)` 72px @900px, 2-col @1180px), emoji sweep (fx glyphs gaye), `data-grid41`/`data-focus` root attrs, toast v2 (`#notice.show` + undo ring), dialog::backdrop blur.
- **Mere fixes (3 null-ctx guards — crash-proofing, design change nahi):** orbit41 ambient canvas, `confetti()` ctx, `png41()` export ctx (jsdom me getContext null hota hai; real browsers me defensive).
- **Mere test updates (redesign-intent preserved):** dbsolve ✅-glyph → stat-flip assert; "Focus room" → "Focus Studio"; tour 3→6-step loop; bnav 6 nav + float41 notch; rail focus nav heading.
- **Naya suite `tests/v41extra.js` (14)**: groups, arrays (10/18/30/22), dial structure, live timer title+pill+notch, zen, coach curve, botFace distinct+emoji-free, customizer persist, 404, smart card, tablet CSS, emoji sweep, a11y toggles, toast v2. **Gate ab 91 tests** (41+16+14+11+9).
- manifest link restore (export me phir missing), sw `ss-v41-1`. Artwork PNGs unchanged (149KB+653KB precache).
- **LIVE**: md5 `e93790f19807dda984989abfa5515ab7`, sw `ss-v41-1`, poll 3/8 · commit `73cd8a1` · https://arbazx1407.github.io/studysaathi/ (2026-12-31 02:44 UTC)

## v42 — CHATGPT POLISH PASS: intro splash + display fonts + Skully audio (2026-12-31)
Source: `index (10).html` (title v42, 1,974,818 B, md5 `957c765a7ffb40e8f014a13081b6118c`), CF artifacts 0, 50 WAVE comments refine pass. CSS +181 KB (embedded display typefaces).
- **Intro splash** `#teaIntro`: boot par overlay, click/keydown/error/timeout se dismiss (ek baar).
- **10 @font-face embedded**: Poppins/Inter/PoppinsHindi + display **Ethnocentric** (fallback **Orbitron**) — theme studio font picker 6 options, `#activeType43` live region `reportType43()` se active font report karta hai (`document.fonts` check).
- **Scully audio feedback** (opt-in, default OFF): `skSound42` + `skNote42(m)` WebAudio tones per mood (angry/spell/wave…), skStage par sound/mute glyph button (`robotGlyph`), `skFX42`/`skMotion42`/`skPanel42`/`skBook` (mood book panel) — Skelly stage ab richer.
- `load41` loader cleanly removed (0 dangling refs).
- **Mere fixes:** `document.fonts?.addEventListener?.` + `Array.from(document.fonts || [])` guards (jsdom/purane WebViews me FontFaceSet undefined → boot crash), 3 null-ctx guards re-apply (confetti/orbit/png41 — GPT ne apne base se rebuild kiya tha isliye v41 guards kho gaye the).
- **Tests:** `tests/v42extra.js` (4: intro dismiss, fonts+picker+report, skFX42 present, clean removals) + render40 me Skully sound-toggle test (real-ctx harness; jsdom null-ctx par onclick attach hi nahi hota) → **gate 96** (41+16+14+12+9+4).
- manifest link restore (teeesri baar), sw `ss-v42-1`. Artwork PNGs unchanged.
- **LIVE**: md5 `fb44c8a771926eca5a5a2488e509904d`, sw `ss-v42-1`, poll 5/8 · commit `030193b` · https://arbazx1407.github.io/studysaathi/

## v43 — MERI BUILD: academy-driven a11y/contrast fixes + SW update plumbing + CI gates (2026-12-31)
Source: v42 `index.html` (`fb44c8a7…`) + `academy/` (1000 waves, 12 tracks). ChatGPT unavailable (limit) → yeh round poora mera: research → training → measured audit → fixes → gates.

### Academy (training)
`academy/README.md` + T01–T12 = **1000 waves** (contiguous, 0 dupes, verified by script). Har wave: rule + number/mechanism + `SS:` application. Sources: WCAG 2.2 + WAI, W3C DTCG, OKLCH/Radix material, web.dev Core Web Vitals 2026, feature-flag production literature, OpenPWA/Workbox, learning-science RCTs, aur GitHub se clone karke padhe: `samber/cc-skills` (frontend-design-deslop) + `LottieFiles/motion-design-skill`.

### Measured audit (`APPLY-V43.md`)
v42 ko script se measure kiya: 623 hex literals / 317 unique / 0 oklch; 109 of 116 font-size px (29 distinct sizes, 68 sub-14px, 13 weights, 15 line-heights); z-index max 2147483646; 56 keyword `ease` vs 3 cubic-bezier; 5 layout-prop transitions; art = 801,582 B (41%); 0 IntersectionObserver; DOM 307 nodes ✅. Score 9 green / 15 partial / 12 defect → 55-item wave-cited backlog.

### Fixes shipped (har ek numerically verified, WCAG 2.2 AA)
| # | Defect | Before | After | Rule |
|---|---|---|---|---|
| 1 | CTA `.primary` white label on gradient | worst stop **3.54:1** | 18% scrim `rgba(15,17,26,.18)` → **5.01:1** | W038 W037 |
| 2 | Dark CTA label `#0f111a` on same gradient | **3.30:1** | `#fff` + scrim → **5.01:1** | W640 |
| 3 | `.dot.on` dark: white on `--success` #4ade80 | **1.74:1** | `#0f111a` → **10.80:1** | W640 |
| 4 | Rail `.active` dark: white on `--brand` #a78bfa | **2.72:1** | `#0f111a` → **6.92:1** | W640 |
| 5 | Small text `color:var(--accent,#7c3aed)` ×5 | dark **2.49:1** | `var(--brand)` → light 5.05 / dark 5.22 (light me pixel-identical) | W617 W012 |
| 6 | `--now` #e11d48 | 4.14:1 | #c81e43 → **4.98** | W021 |
| 7 | `--error` #dc2626 | 4.26 | #c92222 → **4.96** | W021 |
| 8 | `--success`/`--biology` #15803d | 4.43 | #137536 → **5.11** | W021 |
| 9 | `--ice` #0891b2 / #087eaa (13px text) | 3.25 / 4.05 | #0c7691 → **4.61** | W021 |
| 10 | `--pw`/`--xp` #a16207 | 4.34 | #9b5e07 → **4.63** | W021 |
| 11 | `--bone` #b45309 ×2 | 4.43 | #b05109 → **4.60** | W021 |

Worst-case surface set = `--sidebar/--bg/--card/--input/--elevated` (light theme). Koi hue change nahi — sirf lightness, identity same.

### SW / update plumbing (real user-facing bug: installed PWA purane version par atka rehta tha)
- `register("sw.js", { updateViaCache: "none" })` — SW script HTTP cache se serve nahi hoga [W843]
- `controllerchange` → idle ho to turant reload; **focus session chal rahi ho to defer** + toast "Naya version ready — session khatam hone par update ho jayega" [W841 W850]
- first-claim guard (`hadController43`) → pehli install par page reload nahi hota
- `visibilitychange` → `registration.update()` (long-lived SPA din tak navigate nahi karta) [W844]
- sw.js navigation handler: `if (net && net.ok)` — 404/500 response cache me nahi jayega [W857]
- sw cache `ss-v43-1`; version string 5 jagah bump (comment, title, document.title ×2, About row) [W947]

### Naye gates (ab har deploy par)
- **`tools/contrast.js`** — theme-aware WCAG gate: dono themes (light default + `[data-mode="Dark"]`) me har `color:` declaration ko resolved tokens + own/ancestor background ke against test karta hai; cascade specificity se loser rules suppress; disabled/placeholder exempt (W026); gradient/art panels "unverifiable". Result: **31 fails → 0** (125 pass, 86 unverifiable, 15 cascade-superseded). Baseline = 0 (zero tolerance).
- **`tools/perf.js`** — 33-metric size/budget **ratchet** (bytes, gzip, art, font-faces, px sizes, sub-14, weights, hex count, z-index, layout-prop transitions, easing tokens, observers, intervals, unguarded getContext, manifest link, CDN artifacts, emoji). Metrics sirf improve ho sakte hain; hard invariants (unguarded getContext / missing manifest / CDN / emoji) hamesha fail.
- **`tests/v43extra.js`** — 6 tests: token ratios, dark on-colours, CTA scrim math, `--brand` text usage, sw.js contract, SW plumbing + version consistency.
- Gate ab: struct + node --check + 41 + 16 + 14 + 12 + 9 + 4 + 6 = **102 tests + 2 gates**.

### LIVE
- md5 \`18a20272d882b40d05abd537fc1ac65f\`, sw \`ss-v43-1\`, 1,976,609 B (gzip 1,200,716 B) — commit \`8aa8d77\`, poll 3/8, https://arbazx1407.github.io/studysaathi/

---

## v44 — Art compression + type-scale completion (2026-11-25, **LIVE** — commit 5068f4d, poll 3/8, md5 585185de0e20174c9cb0bf1e1cb6abf4, sw ss-v44-1, wire gzip 482,942 B)

**Headline:** single-file weight **1,976,609 B → 1,019,348 B (−48.4 %)**; wire gzip **1,200,716 → 479,131 B (−60.1 %)**; inline art **801,582 B (41 % of file) → 82,212 B (8 %)** — P4 budget (≤400 KB) cleared with 5× headroom.

**Kya kiya**
1. **PNG → WebP inline art.** Guru blob: q95, 27,684 B, PSNR **51.45 dB** composited on white / app-dark / card-light (meanΔ 0.45/255, 0.36 % pixels >8Δ); alpha channel byte-exact (180,321 transparent pixels identical). Skelly blob: q92, 54,528 B, PSNR **48.16 dB** (meanΔ 1.19, 0.26 % >8Δ). 2×-zoom side-by-side inspection: indistinguishable (flat-color low-poly art compresses ideally). PIL-only pipeline (sandbox me pngquant/oxipng/cwebp nahi).
2. **Dead precache removed.** `assets/guru-tutor.png` + `assets/skelly-manager.png` (801 KB) were precached by sw.js but referenced **zero** times by index.html (art lives inline). Files re-saved as `.webp` mirrors, fat PNGs deleted, `PRE` list trimmed to the 6 entries the app actually fetches. First-install cache fill −801 KB.
3. **sw.js `ss-v43-1` → `ss-v44-1`**; version strings bumped in all five anchors (comment/title×2/manifest-name/house tuple).
4. **Type-scale completion:** 3 `clamp()` font-sizes ke literal px bounds (12/15, 10/13, 8/10 px) → rem tokens (≤2 px snap); CSS me ab **zero literal px font-size**, 116/116 decls tokenized ya documented fluid exceptions (`font-size:0` icon-only hack ×2, `cqw` container-clock ×2).
5. **`<html lang="en">` → `lang="hi-Latn"`** — Hinglish copy ka sahi tag (manifest already `hi-Latn`); SR pronunciation fix.

**Gate:** 102 → **113 tests** + contrast (0 failing pairs) + perf ratchet (re-baselined at v44 numbers).
- `tests/v44extra.js` (11): no png data-URI left · 2 webp blobs · art ≤400 KB decoded · webp mirrors on disk & png gone · PRE hygiene · CACHE bump · type scale (10 tokens, 0 px, exceptions codified) · 4 weights (+@font-face variable-range descriptor exempt) · z −1…100 · lang hi-Latn · manifest icons.
- `v43extra` version-consistency test ab **sw CACHE se version derive** karta hai (hardcoded v43 string hataya) — future bumps pe test patch nahi karna padega.
- `smoke-v40` fallback-art + `v40extra` artwork contract ab **magic-byte validate** karte hain (`RIFF…WEBP` ya `\x89PNG`) — format-agnostic, truncation-safe.
- Test-engine bug fix: `String.match(/…(…)/g)` groups nahi deta (`m[1]` =char #2) → `matchAll`; ye bug pehle silently 'o' values compare kar raha tha.

**Perf snapshot (v44):** bytes 1,019,348 · gzip 479,131 · art 82,212 (8 %) · fontFaces 10 · pxSizes 0/116 · distinct 10 · sub14 30 · weights 4 · hex 625/236u · zMax 100 · IO 0.

---

## v45 — Skelly 132-reaction port + W760 offscreen freeze + P0/P3 motion (2026-11-25, **LIVE** — commit 8ee98ba, poll 3/8, md5 1940ad6e0fa3998e04ecc4e0aed1beb3, sw ss-v45-1)

**Source:** user-uploaded `index (11).html` (v43-base export, 1,984,483 B). Export me naye Skelly features the par **8 regressions** bhi: manifest link deleted, saare v43 contrast tokens reverted, CTA scrim removed, dark `.dot.on` override removed, `document.fonts` guards removed (v42 boot-killer), 3 null-ctx guards removed, SW update plumbing deleted. Standing ingest law follow kiya: **file promote nahi ki — sirf features surgical port kiye** (14 hunks, content-anchor splices, pure v43 base se diff karke).

**Ported features**
1. **132-reaction expression engine:** `skScores` (12 groups × 9 expressions → joint tracks, pitch/roll/tempo/bounce/arm-lift + 2 light colours), `skPalette`/`skExtra`/`skAct` hooks, spectral tint mixing in the pixel loop (`skEnvelope`-driven `light` term per channel).
2. **Reaction browser:** search input + group select + dynamic `.skGrid` (`skFilter43`), live count label, `refresh43` wiring on moods button.
3. **Five spell geometries:** `spells43 = [spell, shield, frost, storm, nova]` — har spell ka apna star-polygon + secondary glow tone; `seal()` ab halo-aware.
4. Copy: "All 24" → "All 132 reactions", tour line updated, tap-sequence 7 → 13 moods.

**Ported bug fix (GPT export ka latent crash):** `seal()` me `ink` **numeric** const (`0x100e1a`) `addColorStop()`/`glow()` me ja raha tha — spec ke anusar number→`"1050906"` coerce hota hai → **SyntaxError har spell frame par**. Local `inkCss = "#100e1a"` string const se fix; test lock lagaya.

**Apni academy implementation (isi round me)**
- **W760 offscreen freeze:** `ssSeen(el)` + single shared `IntersectionObserver` (rootMargin 96 px, feature-guarded — jsdom me no-op). Guru `frozen()`, Skelly `isFrozen()`, aur `live41` ring/milestone writes ab offscreen skip; `canvas.ssWake` hooks se scroll-back par loop resume. Continuous rAF burn sirf visible canvases par.
- **P0 transform-not-layout:** `.swt` knob `left→translateX(20px)`, `.primary` shine `left→translateX(455%)` (skew preserved), `.bar i` ki dead width-transition removed (node-replace hone se animate hoti hi nahi thi). `layoutPropTransitions 3 → 0`.
- **P3 motion tokens:** `--dur-1…5` (100/150/200/300/500 ms) + `--ease-out cubic-bezier(.16,1,.3,1)` / `--ease-in cubic-bezier(.7,0,.84,0)` / `--ease-ring linear`; converted transitions tokens use karte hain.

**Metrics:** bytes 1,019,348 → **1,030,549** (+11.2 KB feature growth, justified re-baseline); gzip 479,131 → **483,365**; art 82,212 (8%); layoutTrans **0**; IO **0→3**; beziers 3→5 (do curve tokens); hex metric ab **split**: `hexUniqueCss 194` (ratcheted theme surface) vs `hexUniqueJs 122` (informational art data — skScores tones content hain, theme nahi; T01 intent).

**Gate:** 113 → **123 tests** (`tests/v45extra.js` 10: port locks, ink-type lock, IO freeze wiring, motion tokens, zero layout transitions, export-regression locks, tokenized ported CSS) + contrast 0 fail + perf ratchet (v45 baseline).

---

## v46 + Pahaadi Truck game (2026-11-25, **LIVE** — commit dcfd9e2, poll 5/8, app md5 38c2ea00d6d05cb7caa7e9cf7254c8ba, sw ss-v46-1; game: /truck/ 200, truck-sw truck-v1)

**v46 (app):** sw.js navigate handler ab **shell-scoped** — `isShell` predicate (scope pathname ya uska index.html) gate karta hai shell-cache put aur offline fallback ko. Wajah: `/truck/` sub-app host karna tha; purana handler kisi bhi navigation (yahan tak ki `/academy/`, `/truck/`) ka response `./index.html` cache key me daal deta → offline app shell ki jagah game HTML milta. W857 ka natural extension. CACHE `ss-v46-1`, version strings v46.

**Pahaadi Truck · Offroad Risk Run** (`truck/index.html`, 28 KB single file + `truck/sw.js`):
- **Concept:** user ka brief — offroad pahadi, bekaar/risk bhari sadak. Top-down winding cliff road: khai dono taraf, tang pul (edge posts), rocks/logs/oil-slicks, fuel+cargo tension, seeded procedural terrain (har run nayi sadak, pehle 150 m ramp-in).
- **Controls:** keyboard (arrows/WASD, Space brake, P pause, M mute, R restart) + touch pad (SVG arrows, GAS toggle, BRAKE hold) — sab real `<button>`, aria-labels, `aria-pressed`.
- **Discipline:** koi CDN/external asset/emoji nahi (pad arrows bhi inline SVG); canvas art 100% procedural; token palette + 6-step rem type scale + 4 weights; transform-only motion; reduced-motion par shake/particles/fog off; single rAF + dt clamp + `document.hidden` freeze + particle cap 60 + DPR cap 2; apna SW scope `/truck/` cache `truck-v1`, `updateViaCache:"none"`.
- **Audio:** WebAudio engine hum (speed-pitch) + crash/pickup blips, gesture ke baad start, M se mute persist.
- **Tests:** `tests/truck-game.js` (10) — jsdom headless gameplay with **spec-validating canvas stub** (addColorStop invalid color par browser-jaisa SyntaxError — isi ne port-stage par numeric-ink bug class pakda tha); boot/SW/start/physics/cliff-fall/fuel-exhaust/visibility-pause/mute/best-score/600-frame soak.
- **Bugs jo test ne pakde:** negative dt (clock-jump) clamp; jsdom `prerender` visibility shim; stuck-key test hygiene; curve ramp-in balance (no-input run 5 s me na mare).

**Gate:** 123 → **137 tests** (truck 10 + v46extra 4) + contrast 0 + perf ratchet (v46 baseline; +1 B gzip = version-string entropy, justified).
