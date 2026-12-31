# StudySaathi — ChatGPT Handoff Prompt (v40, 2026-12-31)

## 👇 Yeh poora prompt ChatGPT me paste karo (file ke saath index.html attach karna)

---

Tum mere study app **StudySaathi** ke co-developer ho. Main Class 11 Science (PCB + Maths), RBSE Rajasthan board, Hindi-medium background, Hinglish me baat karta hoon. App ek **single-file offline PWA** hai — `index.html` (poora app: CSS + JS + data inline, ~346 KB). Live URL: https://arbazx1407.github.io/studysaathi/ (GitHub Pages, repo: arbazx1407/studysaathi, branch main).

### HARD RULES (har baar follow karo)
1. **Hamesha COMPLETE `index.html` do** — poora file, kabhi bhi partial/snippet/`... rest unchanged ...` NAHI. Main copy-paste karke deploy karta hoon.
2. **Schema ab 6 hai.** Fresh DB = schemaVersion 6 (`frz:{days:[],used:0}` included). Migration chain 1→2→3→4→5→6 sab intact rakhna. Restore gate `[1,2,3,4,5,6]` accept karta hai. Data validation strict hai (exact key checks) — koi bhi naya DB field fresh() + migrate + validation teeno me add karna.
3. **Version tag:** har build me comment `<!-- StudySaathi vXX -->` top par, aur mujhe bolo `sw.js` ka CACHE naam `ss-vXX-1` karne ko.
4. **Self-test karo:** deliver karne se pehle apne code ko mentally trace karo — dispatcher me har naya `data-a` action ka case add ho, har nayi render-function defined ho, koi undefined variable na ho. Pichli baar missing `ssGaugeRow` definition se app crash hua tha.
5. **UI kit contract:** design system `uikit/index.html` (sections 01–12) follow karo — dark theme, violet accent, bento cards, chips, gauges, heatmap. Companions: **Guru ❄ (ice golem tutor)** + **Skelly 🦴 (skeleton app-manager)** — `assets/guru-tutor.png`, `assets/skelly-manager.png`. Inki tone: Guru = calm study-science wisdom, Skelly = playful manager.
6. Language: **Hinglish** (Hindi in Latin script) user-facing text me. Devanagari nav toggle already hai (`hi` + `HI` map + `L()`).
7. Koi cloud/account/social NAHI — local-first (localStorage), privacy card already hai.

### CURRENT STATE (v34 — sab tested 30/30 E2E jsdom, 0 runtime errors)
- **BANK: 207 MCQs** `[chapter, question, [4 options], correctIndex, explanation]` — Physics 84 (saare 10 RBSE units), Chemistry 44, Biology 53, Maths 26. Quiz 8Q/set; **PCB Mock** (`qzs:-2`, 24Q timed), **Galati Drill** (`qzs:-3`, last 15 attempts ke wrong questions, record me `w` array).
- **FCARDS: 87** `[chapter, front, back]` — SRS boxes [1,3,7,16,35] din.
- **RBSE blueprint + formula sheets:** `RBSE` object (Physics/Chemistry/Biology/Maths unit marks + HY dates: Bio Nov 27, Chem Nov 28 2:00–5:15 revised, Physics Dec 5 9:30–12:45) aur `FORMULAS` object — dono `rbseSub` tab se linked, Practice page par.
- **Analytics:** week score gauge (0.5 task + 0.3 focus + 0.2 consistency), readiness predictor, heatmap (dayScore), bento charts, share canvas 1080² (earned badges ke saath), copy-summary, **parent weekly report print card** (`psave`, `body.printing-parent` CSS), **streak freeze card** (`frz:DAY`, cost 25+15×used XP; frozen gap days stats() me streak nahi todte; heatmap par ❄ blue outline; boot par auto-consume single missed day, cap 3).
- **Home:** CLIMB banner + week strip + Skelly greeting (data-driven ctxLine) + gauge row, **deck tabs** (`deck:well/plan/badges/pep`, state `homeDeck`) — wellCard (💧/😴/mood, per-day `db.well.days`), **sunCard (Sunday auto-planner** — `sunadd` 4 valid tasks banata hai: subject `choices()` se, slot `free()` se), **badgeCard (10 badges**, `badges()` derived), affirmCard (best day of 14), rotCard (3-din same subject → `rotadd:SUBJECT` kal 50-min task).
- **Exams:** HY seeder button (`hyseed` — Bio/Chem/Physics records, Exam time blank + duration 195 validator rule), exam-day ritual D-1 checklist.
- **PWA:** manifest (4 shortcuts: #focus #day #practice #analytics — `routeHash()` boot par bhi chalta hai), sw.js network-first navigate + cache-first assets, icons maskable.
- Settings: PIN lock, themes (accent `data-a`), export/import JSON, **Devanagari toggle** (`lang:0/1`, localStorage `ss-lang`).
- Focus room: WebAudio brown/rain noise, sessions `db.sessions`, confetti on level-up.

### FILES (is zip me)
- `index.html` — v36 LIVE build (md5 c222975c5c4d8f6e21bd1bad95beea25)
- `sw.js`, `manifest.webmanifest`, `icon-192.png`, `icon-512.png`, `icon-maskable-512.png`
- `assets/guru-tutor.png`, `assets/skelly-manager.png` (companions)
- `uikit/index.html` — design system v2 (§01–12)
- `REPORT.md` — poora wave history v3→v25 + technical notes
- `FEATURE_BACKLOG.md` — F9–F18 ✅ done; out-of-scope list
- `smoke-v36.js (+ tests/engine3d.js = 9 geometry checks)` — jsdom E2E suite (30 tests; run: `npm i jsdom && node smoke-v36.js (+ tests/engine3d.js = 9 geometry checks)` after fixing the index path)

### TEST HARNESS NOTES (agar tumhe test likhna ho)
jsdom stubs zaroori: crypto (webcrypto), isSecureContext=true, structuredClone (realm issue → JSON roundtrip via w.eval), matchMedia, HTMLDialogElement.showModal/close, canvas getContext→null, window.print. Onboarding = hero `next` + 5 form submits (PIN last). Async submit busy-lock — clicks ke beech ~150ms wait.

### DESIGN DIRECTION (user ke Pinterest refs se locked — v27/v28 me implement hua, isi ko aage badhao)
- Dark premium base (#07090d–#0b0d12 cards) + **neon accent glow** widgets (habit-tracker style: bade numbers, pixel heatmap, glow borders)
- **Floating bottom nav** mobile par (pill bar, active = accent circle)
- **Skewed CLIMB banners** progress ke liye, **pastel week-strip chips**, **waveform** focus timer ke saath
- Customisation zaroori hai: accent picker, glass/neon styles, zoom — `ss-ui` localStorage, `applyUI()`
- Spacing discipline: 8/12/20px scale, 48px touch rows; card radius 20px

### AB KAAM (priority order)
1. App ko aur "dam" do — user ko app me jaan chahiye: micro-interactions, better empty states, subject-wise PYQ-style numerical problems (Physics ke numericals step-by-step), Maths ke zyada chapters (Permutations, Binomial, Statistics).
2. Guru/Skelly dialogues ko data-driven karo (abhi `DIAL` 8+8 static lines hain) — quiz results, streak, time-of-day ke hisab se.
3. Offline-first polish: SW precache me formula sheets, exam countdown widget Home par.
4. Har change ke baad: COMPLETE index.html + version bump instructions + self-test confirmation.

Shuru karo: pehle mujhe **v37 plan** do (kya badlega, kaun se functions touch honge, schema change hoga ya nahi), phir main bolun tab complete file dena.

---

## Deploy reminder (mere liye)
1. ChatGPT se naya `index.html` lo → `StudySaathi/index.html` me paste.
2. `sw.js` me `CACHE = 'ss-vXX-1'` bump.
3. Push: repo arbazx1407/studysaathi, branch main.
4. Verify: `curl -s https://arbazx1407.github.io/studysaathi/ | md5sum` local se match karo (40–60s propagation).


## v38 UPDATE (2026-11-25) — UI status jo tumhe respect karni hai
- App ab **Aurora-Light glass theme** par hai (default Light; Dark/Flat/Neon + 6 presets bhi hain). CSS vars: --g1/--g2/--g3 gradient stops, --rad, --dens.
- **Emoji/icon-font TOTAL BAN** hai: sab glyphs custom SVG sprite symbols hain (`<symbol id="i-...">` + `icon(name)`). Naya kuch banaho to emoji MAT use karna; sprite me naya symbol add karo.
- 3D engine ke **particles procedural canvas shapes** hain (flake/spark/gem/bone/cog/star/burst/confetti) — `burst()` me glyph strings bhejo, emoji nahi. `LINES` ab emoji-free Hinglish hai.
- SS3D API waisa hi: `SS3D.mount(canvas,"g"|"s",{fps,reduce,scale})`, setState/say/poke/emote/burst/destroy; hints: pelvis/body/neck/head/lid/jaw/armL/armR/handL/handR/legL/legR/spike + **hover** (crystals bob+spin above left palm).
- **Skelly turntable rebuild ABHI BHI TUMHARA TASK HAI** (neeche wala 7-view spec laagu): dark plum faceted robe, magenta hood-frame/hem/edge trim, purple hood band, copper belt + hex gold buckle w/ magenta gem, copper brooch gem, jagged shoulder mantle, bone skull w/ big dark sockets, bone ring-head staff w/ copper collars + bone prongs (right hand, ring above shoulder), 3-4 magenta crystals hovering over OPEN LEFT PALM, cream/tan ground spikes, bone feet w/ toe claws under front-open skirt. Guru = v36 ice golem (accepted, mat chhedo).
- Deploy recipe wahi: complete index.html replace, `sw.js` CACHE `ss-v39-1`, E2E smoke-v38.js (41) + engine3d.js (9) pass karo, md5 verify, Pages push.


## v40 UPDATE (2026-12-31) — tumhara Guru-3D.html + index (8).html merge ho gaya, LIVE jaane wala hai

**Tumne jo bheja wo sab adopt kar liya (koi cheez revert nahi hui):**
- `Guru-3D.html` ke **saare 118 identifiers** v40 me integrated verify hue: `guruGeometry(detail)` (3 LOD 0.34/0.64/0.89 + `guruDetailCache`), `guruShade`, `guruFinish`, `guruRaster`, `guruMotion`, `guruMoods` (**48 expressions**), `guruColors` (9 iris), `mountRobot`, `mountBots`, `robotDesk/robotAvatar/robotClip/robotGlyph/robotIcons/robotState/robotMedia`, `signalGuru`, `deskMood`, `setupGuru`, `refreshRobotMotion`, `robotChirp`+`guruSound` (WebAudio, opt-in).
- v39 (index (7).html) bhi intact: SKULLY renderer (`makeSkully/skMatrix/skCombine/skRaster/skPose/mountSk/skStage/skDesk/skQuery/skBrief`), **BANK 247** (40 numericals + `solutions26`), Numerical Lab, Reference tab, countdown banner, embedded `offlineArt`.
- SS3D engine (v35/v36 rigs) **byte-identical** preserved — mini 96px companion slots abhi bhi wahi use karte hain.

**Maine sirf 4 deploy-fixes kiye (feature changes nahi):**
1. `<link rel="manifest" href="manifest.webmanifest">` wapas add kiya — tumhare v40 export me missing tha (PWA install toot jaata).
2. `HASHMAP` me `"#manager":"Skelly"` + `"#lab":"Lab"` aliases.
3. `sw.js` CACHE → `ss-v39-1` → **`ss-v40-1`**; precache me `./assets/guru-tutor.png` (tumhara naya 560×630, 149 KB) + `./assets/skelly-manager.png`.
4. v39 export me Cloudflare **rocket-loader** artifacts the (`<script type="44b507b7…-text/javascript">` + `/cdn-cgi/scripts/…rocket-loader.min.js`) — hata diye. **Aage se bina Cloudflare-ke save/export karna**, warna script hi execute nahi hota.

**Test status (77/77, jsdom, NO RUNTIME ERRORS):** `tests/smoke-v40.js` 41 · `tests/v40extra.js` 16 · `tests/render40.js` 11 (naya: real-2D-context shim se tumhare dono software renderers — 48 moods × 3 zoom = 144 frames, no NaN, 48/48 distinct silhouettes, 700×834 = 42 ms/frame, desk mount, controls, iris persist, chime guard) · `tests/engine3d-v40.js` 9.

**Perf note (agar aage tune karo):** guru desk frame ≈42 ms (detail 0.89 @700px) → ~24 fps; loop throttle 39 ms hai to self-paced hai. Skully ≈? mini 68 ms. Dono renderers offscreen/dialog/hidden par paint skip karte hain — ye behaviour mat hatana.

**Ab tumhara next (parked):**
1. **Skelly turntable redesign** (design law niche) — SKULLY renderer me apply karo, `makeSkully()` geometry update.
2. Chaho to guru jaisa **48-mood system Skelly** ke liye bhi (abhi clips: wave/salute/talk/victory/sleep/late).
3. Numerical Lab me Chemistry/Biology numericals (abhi sirf Physics 40).

**Skelly turntable DESIGN LAW (user-approved refs, /home/user/uploads):** open cowl hood + magenta diamond lining, skull sockets, ribcage + copper brooch, belt hex buckle, split skirt panels, pauldrons, **LEFT palm crystals (1+3 magenta)**, **RIGHT segmented staff**, ground spikes. Closed-cone gown REJECTED hai.

**Deliver karne ka tareeka wahi:** COMPLETE `index.html` (partial nahi), `<!-- StudySaathi vXX -->` tag, sw CACHE naam bolo, aur **file Drive/export se do — preview URL mat dena (wo 401 login-gated hota hai, main fetch nahi kar sakta)**.
