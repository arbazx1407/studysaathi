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

## v39 — CHATGPT CUSTOMIZATION MERGE (2026-11-25)
Source: ChatGPT ka exported `index (7).html` (Drive id `1aiWEZKiVLgqUu54fiaWit7xG7v79Sq_O`, 2,325,377 B, md5 `7832a1dde90132253996bb6868d220ad`). Hamare v38 par hi fork tha — engine + v38 studio 100% intact mila.
- **Merge process**: Cloudflare export wrapper hataya (`rocket-loader` script + `type="…-text/javascript"` → plain `<script>`), stray `<foreignObject>` remove, **manifest link restore** (ChatGPT ke build se missing tha — PWA install toot jaata), HASHMAP dedupe (`#skully`/`#skelly`/`#manager`).
- **Naya content (ChatGPT)**: BANK 207 → **247** (+40 original Physics numericals), **Numerical Lab** tab (5 sets × 8 Q, `steps26` = given/find/formula/substitution/tip step-by-step hal + "Guru ka hint"), Practice tabs = Quiz · **Numerical Lab** · Cards · **Reference** (notes+formulas+PCB) · Doubts · Attendance, **exam countdown banner** (`countdown26`) home par, **Studies nav** (top + More sheet), route-change par scroll-to-top, Skelly → **Skully** rename + naya `skDesk`/`skStage` layout (ask chips: Kya karun/Free time/Backlog/Exam + live `skReadout`), free-time ab **buffer-aware `windowsFor()`** se, quiz pool shuffle + empty-pool guard + `qz.sel==null` guard, backup ab legacy schema-3 payload bhi accept karta hai, SW registration sirf production host (`arbazx1407.github.io/studysaathi/`) par.
- **Offline artwork embed**: Guru + Skully ki PNG art ab `offlineArt` base64 (768×740 / 724×768) — `assets/*.png` dependency khatam, truly single-file. Engine ka fallback path isi ko use karta hai. SS3D engine byte-identical (sirf fallback src line badli).
- **Fixes**: sw `ss-v39-1`, PRE se unused assets hataye. Emoji escapes 71 → 54 (baaki mood-face glyphs legacy).
- Tests: **smoke 41/41** (tests/smoke-v39.js — 5 assertions v39 UI par update: BANK 247+numericals, Skully naming, askSk chips + plan preview, embedded-art fallback), **v39 extra 16/16** (tests/v39extra.js — offline/no-CDN, PNG validity, PWA shell, numerical integrity, step solutions, Lab/Reference tabs, countdown, Studies nav, scroll reset, buffer-aware free time, backup schema tolerance, skully scene API, emoji baseline), **engine 9/9** (tests/engine3d.js — harness me ctx.save/restore + offlineArt global add). NO RUNTIME ERRORS.
- Local file: `index.html` = 2,325,452 B, md5 `1ee24482a69de82376710bde645879dd`; copies `index-v39.html`, `index-v38-backup.html`.
- **LIVE**: pending deploy (fresh PAT chahiye).
