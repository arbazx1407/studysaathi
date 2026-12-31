# StudySaathi — MEGA WAVE PROMPT · v41 (50 waves ek saath)

## Kaise use karna hai
1. ChatGPT me ye poora prompt paste karo **aur saath me `index.html` (v40) attach karo** (ya Drive se bhejo). Reference images bhi attach karo — har wave ke aage image ka exact filename likha hai (ye sab `/home/user/uploads/` me saved hain).
2. ChatGPT se expect karo: **EK complete `index.html`** jisme saari 50 waves implemented hon, plus `sw.js` cache naam (`ss-v41-1`) bataya hua.
3. Wapas milne par main (Arena agent) tests chalake deploy karunga — isliye niche diye **TEST CONTRACT** wale selectors/functions kabhi mat rename karna.

---

## HARD RULES (v40 tak jo follow hua, wahi aage)
1. **Hamesha COMPLETE single-file `index.html`** — CSS+JS+data inline. Kabhi bhi partial / `...rest unchanged...` NAHI. Koi CDN, koi external font/image/script NAHI (fonts + artwork base64 embedded hain — waise hi rakho).
2. **DB schema 6 FROZEN.** `schemaVersion: 6`, migration chain 1→6 intact. Naya persistent field chahiye to **localStorage alag key** me rakho (`ss-ui`, `ss-3d`, `ss-guru-iris` jaise) — `fresh()`/`migrate()`/validation mat chhedo. `BANK` (247) aur `FCARDS` (87) **append-only** — index shift mat karna (Numerical Lab `BANK.slice(207,247)` par depend karta hai).
3. **Emoji BAN.** Har nayi icon = custom inline SVG stroke icon (existing `icon(name)` sprite me add karo). Dialogue lines, fx layer, toasts — sab se emoji glyphs hatao/canvas particles se replace karo.
4. **Hinglish copy** (Latin script Hindi) user-facing text me. Tone: Guru = shaant tutor, Skully = playful manager.
5. **Renderers mat todo:** `SS3D` (byte-identical rakhna), `guruRaster/mountRobot/robotDesk` (48 moods), `skRaster/mountSk/skStage` (Scully) — inke function names, `canvas.respond()`, `canvas.syncMotion()`, `signalGuru()`, `deskMood()` API same rahें. Naye bots/moods inhi ke pattern par banao.
6. **Perf budget:** mid-range Android par 60fps UI; har naya glow/blur `filter:` ek shared SVG `<defs>` se aaye (duplicate mat karo); rAF loops offscreen/dialog-hidden/`document.hidden` par skip hon (existing pattern copy karo); `prefers-reduced-motion` sab jagah respect ho.
7. **Version tag:** top par `<!-- StudySaathi v41 -->`, aur bolo sw CACHE `ss-v41-1`.
8. **Export discipline:** file **bina Cloudflare/rocket-loader wrapper** dena (`<script type="…-text/javascript">` ya `/cdn-cgi/…` wala garbage pichli baar aaya tha — app execute hi nahi hui). Preview URL mat dena (401 login-gated hota hai); **Drive/file export** se complete HTML bhejo.
9. Har wave ke code block ke upar comment: `/* == WAVE nn: title == */` (CSS me `/* Wnn */`) taaki main diff kar saku.

---

## CURRENT STATE (v40 — jo already hai, dobara mat banana)
- Views: Home (CLIMB banner, week strip conic rings, ritual timeline, ring rail, balance arc gauge, night-scene empty states), My Day, Focus (`focusRoom()`), Studies, **Guru** (robotDesk + 48 moods + doubt engine `askGuru()`), **Skelly** (skStage software-3D + `skDesk/skQuery/skBrief`), Habits, Exams, Goals, Rewards, Analytics, Practice (quiz + PCB mock + Galati Drill + **Numerical Lab 40Q**), Reference, Settings (theme studio: Auto/Light/Dark, accent dots, radius/density sliders, 6 presets, palette stack, bot picker), More sheet.
- Engines: `SS3D` (mini 96px companions), `guruRaster` (Guru robot, 3 LOD), `skRaster` (Scully), `offlineArt` PNG fallbacks, WebAudio chimes (opt-in), Ctrl+K palette, GUIDE modal, first-launch tour, backup export/import (schema-tolerant).
- Timer abhi: `db.timer = {mode, startTimestamp, accumulatedMs, goalMs, subject, label, task?}`; presets `[25,5],[50,10],[90,15]` + Custom; `clockControls()`; history `db.sessions` (label/day/subject/ms/complete/task). **Ye UI bahut basic/odd hai — Wave 23-25 me poora redesign.**
- Nav: top nav + mobile `.bnav` (Home/My Day/Guru/Skelly/Focus/More) + ≥1100px companion rail.

---

# PART A — GLOBAL DESIGN LAWS (har wave inko follow kare)

## A1. COLOR SYSTEM — "mixed colours bekaar" ka permanent fix (sabse pehle karo)
Abhi har card apna gradient/accent le raha hai → screen rainbow lagti hai. Naya law:
- **Tokens sirf:** `--brand:#7c3aed` (+`--brand2:#a78bfa`), `--ice:#0891b2` (Guru), `--bone:#b45309`/`#f59e0b` (Scully), semantic `--ok:#059669 --warn:#d97706 --danger:#dc2626 --info:#0284c7`, neutrals `--surf --surf2 --line --text --muted` (Light+Dark dono set). Dark me brand `#a78bfa`, ice `#22d3ee`.
- **Rule 1:** ek screen par **max 2 hue** (brand + ek companion/semantic) + neutrals. Teesra hue sirf semantic state (danger/ok) ke liye.
- **Rule 2:** gradient **sirf** (a) primary CTA, (b) headings ke text-clip, (c) progress rings/gauges, (d) aurora background — kahin aur nahi. Card backgrounds solid `--surf` rahें.
- **Rule 3:** semantic colours fixed meaning rakhen — success=ok, pending/warn=warn, overdue/error=danger, info/link=info. Subject tints (`SUBJC`) pastel rahein aur sirf 8% opacity border/left-rail me.
- **Rule 4:** glow/shadow ka colour = us element ke hue se `color-mix(in oklab, X 30%, transparent)` — random neon mat phenko.
- Reference: `Screenshot_2026-12-30-19-13-49-458_com.pinterest.png` (colour meanings) ko **Guide → "Colour meanings"** section banao (12 cards: Red/Orange/Yellow/Green/Teal/Blue/Purple/Pink/Black/White/Gray/Gold — icon + trait + 4 keywords), taaki user khud samjhe kaunsa accent kyun.

## A2. RADIUS LAW (nested corners)
Ref: `Screenshot_2026-12-31-07-21-40-587_com.pinterest.png` — outer radius = inner radius + padding.
```css
.card{ --pad:16px; border-radius:var(--rad); padding:var(--pad); }
.card > *, .card input, .card select, .card .chip, .inset{
  border-radius:max(4px, calc(var(--rad) - var(--pad)));
}
```
Poore app me audit: buttons-inside-cards, insets, dialog panels, bnav ke andar chips — sab is formula par.

## A3. SPACING + DENSITY
4/8px scale (`--s1:4 --s2:8 --s3:12 --s4:16 --s5:24 --s6:32`). Density slider (`ss-ui.dens`) ab sirf padding scale kare: Relaxed=1.15 / Standard=1 / Tight=0.85 multiplier via `calc()`. Row height baseline 48px touch.

## A4. CHUNKING (Miller's law)
Ref: `Screenshot_2026-12-30-19-14-14-316_com.pinterest.png` — 16 flat rows ki jagah 5-6 grouped cards. **Settings poora rebuild:** groups = Profile & PIN / Study & Exams / Appearance (theme studio) / Companions (Guru+Scully bots) / Sound & Motion / Data & Backup / About & Guide. Har group card: icon tile + title + 1-line desc + chevron → andar rows. Guide modal bhi grouped.

## A5. MOTION LAW
Press = `scale(.97)` 90ms; card enter = 12px rise + fade, 40ms stagger (max 6); page switch = 140ms fade/slide; sab `--anim` toggle + reduced-motion se gate ho. Koi infinite animation background ke alawa nahi jo paint area > 30% screen ho.

---

# PART B — TIMER REDESIGN (user ka #1 demand: "sabse best UI wala timer")

Maujuda `focusRoom()` ko **Focus Studio** banao. Data model wahi (`db.timer`, `db.sessions`, prefs `focus/short`) — sirf UI/UX naya.

**B1. Dial:** 260px SVG ring — track `--line`, progress `stroke="url(#tgrad)"` (brand→ice 2-stop), `pathLength="100"` + `stroke-dashoffset` se ms-accurate; ring ke bahar 60 tick marks (har 5 min bada tick); 25/50/75% par milestone dots jo pass hone par glow karein; center me `font-variant-numeric: tabular-nums` se **72px mm:ss**, niche label (`Focus · Physics · task title`), aur ek chhota ring-break preview (break minutes ka mini arc).
**B2. States:** idle (preset chips 25/5·50/10·90/15 + Custom dial-slider 5–120 min step 5), running (dial + pause/reset + "+5 min" ghost btn), paused (dial dim + resume pulse), last-60s (ring `--warn` → pulse glow + soft tick sound agar enabled), complete (confetti canvas burst + `signalGuru('cheer')` + Scully react + break-suggest card).
**B3. Ambient:** dial ke peeche canvas par slow particle waves (existing particle system reuse) jo session ke subject-tint se hue lein; break mode par colour ice→teal shift.
**B4. Zen mode:** fullscreen button → nav/bnav/rail hide, sirf dial + time + exit; `screen wake lock` (`navigator.wakeLock`, try/catch) + document.title me live countdown (`25:00 · Focus`).
**B5. Mini timer:** bnav ke center notch (Wave 5) me live mm:ss pill; tap → Focus page. Companion rail + Guru robot desk par bhi chhota ring chip.
**B6. Session flow:** focus complete → **Break coach card**: pichhle consecutive sessions dekhte hue break suggest (1→5m, 2→5m, 3→10m, 4+→15m "lambe break lo"), one-tap `start break`; break complete → wapas focus preset. Din ka summary strip: today's focus minutes ring + session count + longest streak chip (db.sessions se).
**B7. History:** niche session list = liquid-glass rows (date · subject · task · mm:ss · Complete/Partial chip) + "week focus bar chart" chhota sparkline.

Ref mood: `Screenshot_2026-12-31-07-20-36-636_com.pinterest.png` ka segmented arc + bada number + stat tiles ka layout language (colour tokens hamare rahenge).

---

# PART C — TABLET / LARGE-SCREEN SPEC (768–1366px, portrait+landscape)
- **C1. Left icon rail (≥900px):** 72px fixed rail — logo mark, 9 nav icons (custom SVG) + active pill glow, niche Settings+More. Top nav hide; `.bnav` hide (mobile <900px par wahi). Rail icons par tooltip label (hover/long-press).
- **C2. Content grid:** `main { max-width:1180px; margin-inline:auto; }` aur har view ke liye 2-col template jahan sense ho: Home = (ritual+week+gauge) | (companion column sticky: Guru clip + Scully clip + ring rail), Guru = robotDesk sticky left | doubt engine right, Skelly = skStage left | desk right, Analytics = bento 3-col + heatmap full-row, Practice = quiz left | formula/reference right, Settings = group list left | panel right (ref `Screenshot_2026-12-30-19-12-48-857_com.pinterest.png` ka bottom screenshot exactly yehi layout hai).
- **C3. Touch & input:** targets ≥44px; hover states ko `@media (hover:hover)` me gate karo (tablet par sticky-hover bug nahi); landscape me safe-area + dial size `min(46vh, 320px)`; split-screen (≈600px width) par 1-col fallback.
- **C4. Type scale tablet:** headings +8%, body 16px se kam nahi, cards ka `--pad` 20px.

---

# PART D — SKELLY UPDATE (model + expressions + energy)
- **D1. Turntable redesign (parked spec, ab final):** `makeSkully()` me — open cowl hood + magenta diamond lining, skull sockets glow, ribcage window (4 rib pairs + sternum over black cavity), copper brooch + belt hex buckle, split skirt panels, pauldrons, **LEFT palm crystals (1 bada + 3 chhote magenta, orbit)**, **RIGHT segmented staff (ring head)**, ground spikes. Closed-cone gown REJECTED tha — dobara mat banana. Refs: `/home/user/uploads/` me purane 7 skelly turntable images.
- **D2. Expressions:** `skPose` clips expand karo mood-grid se (Wave 19-20 ke faces jaisi eyes/brows 2D overlay canvas par): think, angry, sad, shock, confused, cool, wink, tired, loading, idea, error, charging, low-battery. State mapping: overdue>0→angry/sad, free<30m→low-battery, focus running→charging, quiz wrong→confused, quiz right→cool/wink, plan apply→idea, backlog>8→tired.
- **D3. Energy ring:** Scully desk me "Day energy" = free-time ring (battery metaphor): >2h full, 30m–2h half, <30m low-battery face + warning line.
- **D4. Cross-react:** `signalGuru(mood)` ke saath Scully bhi react kare (ek hi event par dono bots emote) — naya `signalBots(mood)`.

---

# PART E — 50 WAVES (har wave = ref image + kahan + kaise + done-when)

**W1 · Palette law apply** — A1 tokens poore CSS me replace karo; ad-hoc gradients/hues hatao. *Done-when:* koi bhi view kholo, max 2 hue + neutrals dikhen; Light/Dark dono consistent.
**W2 · Radius law** — A2 formula + audit. Ref `…07-21-40-587…png`. *Done-when:* nested corners concentric dikhen (settings, cards, dialogs, bnav chips).
**W3 · Spacing/density tokens** — A3; density slider ko token se bind karo. *Done-when:* 3 densities par koi overlap/clip nahi.
**W4 · Settings chunking** — A4 grouped cards. Ref `…19-14-14-316…png`. *Done-when:* 7 group cards, har ek ke andar existing controls (koi feature delete nahi).
**W5 · Liquid navigation notch** — mobile `.bnav` me active item ke upar floating 56px circle (avatar/bot face) + bar me concave cutout: `mask: radial-gradient(circle 30px at var(--nx) 0, transparent 29px, #000 30px)`; circle me current page ka bot face (Wave 19 SVG) ya Focus running ho to mm:ss pill. Ref `…07-05-15-659…png`. *Done-when:* tab switch par circle smooth slide (transform 180ms spring).
**W6 · Gradient pill CTA** — primary buttons (`Start focus`, `Auto Plan`, `Save`, `Apply`) = brand→ice pill + shine sweep + press squash. Ref `…19-14-25-179…chrome.png`. *Done-when:* sirf primary CTAs par gradient, secondary flat/glass.
**W7 · Glow switches** — saare checkbox/switch ko SVG-filter glow toggle banao (shared `<defs id="switch-glow">` + `hsl(var(--hue)…)` gradient track). Ref `…07-07-10-052…png`. *Done-when:* Settings+Studio ke 8 toggles glow karein, reduced-motion par static.
**W8 · Dual-ring loader** — boot/skeleton, quiz submit, plan generate, backup import/export progress par dual counter-rotating ring (tokens ke colour). Ref `…07-06-47-429…png`. *Done-when:* koi bare spinner nahi bacha.
**W9 · Theme studio v2** — ref `…19-12-48-857…png` top: accent dots with glow + name label, density 3-stop slider, radius slider 4–16 live, font select (Inter/Poppins/system — dono embedded fonts hain), Smooth-anim + Bold-focus + Grid-lines toggles, "Theme updated" glass toast. Tablet par C2 jaisa side-by-side live preview.
**W10 · Colour meanings guide** — A1 ref se 12 meaning cards (Guide me naya section). Ref `…19-13-49-458…png`.
**W11 · 10 preset palettes** — existing 6 presets ko replace/extend: Cosmic Purple, Ocean Breeze, Sunset Horizon, Nature Fresh, Arctic Modern, Warm Minimal, Neon Future, Lavender Dream, Citrus Pop, Monochrome Edge — har ek 4-hex chip preview card + apply. Ref `…19-13-43-241…png` (top-10 combos panel).
**W12 · Liquid glass kit** — inputs, selects, tabs, chips, toasts, modal, cards ko collage ke center panel jaisa consistent liquid glass (inner top-light, 1px gradient rim, blur). Gutter consistent 16/20px. Ref `…19-13-43-241…png`.
**W13 · Glow-line dividers (18 styles)** — section dividers ke liye 18 named styles (Green Energy, Hard Core, Haze, Heat, Hot, Inferno, Kryptonite, Meteor, Myst, Narrow, Narrow Bright, Nebula, Neon, Patronus, Portal, Protocol, Proton, Pulse) — theme studio me picker, default 3 app me use (Home sections, Analytics header). Ref `…19-13-43-241…png` right column. *Implementation:* ek shared `.glowline` + `--gl` style vars (height, blur, hue-stops) — 18 classes nahi, 18 var-sets.
**W14 · Ritual timeline neon refresh** — existing data-driven timeline ko ref jaisa neon outline tiles + glowing rail + dots (MORNING·ACTIVATE / MIDDAY·RESET / EVENING·RELEASE, custom SVG sun/sun/moon). Ref `…19-14-07-737…png`.
**W15 · Sleep-style analytics arc** — "Aaj ka balance" gauge ko segmented multi-arc banao (Focus/Study/Break/Idle segments, gaps ke saath, center me total + score), niche 2×2 stat tiles (Deep/Light/REM/Awake pattern par minutes). Ref `…07-20-36-636…png`.
**W16 · Smart Break card** — week strip ke niche: toggle + bada time ("Next break 07:00pm") jo timer state se compute ho; Recovery-plan style banner: "Study debt 45m → shift by kal" + Day n/14 chip. Ref `…07-20-36-636…png`.
**W17 · Edge ring rail + popover** — ≥1100px right edge vertical rail: 3 progress rings (Tasks/Focus/Accuracy) + tap par ref jaisa dark popover card (current session, resets info). Ref `…07-15-39-267…chrome.png`.
**W18 · 404 mascot page** — unknown hash route par night-desert pixel scene + blue bot mascot + "404 · No portal here" + Home button. Ref `…19-04-26-182…chrome.png`.
**W19 · Bot face component (30 moods)** — SVG face system: rounded-rect head + eye shapes per mood (neutral/happy/excited/laugh/love/sparkle/cool/wink/content/sleepy/sleep/think/suspicious/angry/very-angry/sad/cry/shock/surprised/confused/dizzy/nervous/embarrassed/blush/tired/charging/low-battery/loading/idea/error). `botFace(mood, hue)` function; use in bnav circle, rail chips, toasts, guide. Ref `…19-13-22-285…png`.
**W20 · Face accessories layer** — 36-variant grid jaisa accessory overlay (hearts, tears, shades, pixel-eyes, halo, horns, cap, glitch ring) milestone/level-up overlays me. Ref `…19-13-13-238…png`.
**W21 · Bot customizer + export** — shape library (22 silhouettes: ghost/mug/book/palette/dog/bull/gamepad/star/cat/bulb/leaf/plant/cloud/teapot/magnifier/shield/speech/wizard/brain/rabbit/camera/robot), colour swatches (12), Idle/Thinking/Happy preview tabs, **Export (PNG via canvas) + Copy (JSON)**; selection `ss-ui.botShape/botHue` me save → bnav circle + rail + 404 mascot isi se bane. Ref `…19-13-04-473…png`.
**W22 · Welcome/PIN restyle** — first-launch hero + PIN screen par teal blob gradient panel ("Hello, Welcome" style) — **koi login/account NAHI** (local-first), blob sirf decorative; Register button = "Shuru karo". Ref `…07-05-27-623…png`.
**W23 · Focus Studio dial** — PART B1-B4 poora. Refs: `…07-20-36-636…png` (arc language), `…07-06-47-429…png` (ring), `…19-14-25-179…chrome.png` (CTA).
**W24 · Timer stats strip + history rows** — PART B6-B7.
**W25 · Break coach + cross-signals** — PART B2/B6 complete event par `signalBots('cheer')`.
**W26 · Tablet icon rail** — PART C1.
**W27 · Tablet 2-col Guru/Skelly** — PART C2.
**W28 · Tablet 2-col Home/Analytics/Practice/Settings** — PART C2.
**W29 · Touch & hover hygiene** — PART C3.
**W30 · Tablet type/pad scale** — PART C4.
**W31 · Scully turntable rebuild** — PART D1 (SKULLY renderer me geometry update; `preview/` renders regenerate karne ka batana).
**W32 · Scully expression clips** — PART D2.
**W33 · Day-energy battery metaphor** — PART D3.
**W34 · signalBots cross-react** — PART D4.
**W35 · Home hero calm-down** — heading gradient sirf brand→brand2; aurora opacity 40% kam; hero card me bot face + today's one-line plan.
**W36 · Card system unify** — sab cards = A5/glass law; competing backgrounds remove; section headers ke niche glow underline (W13 default style).
**W37 · Emoji sweep final** — fx layer ke ❄✨🦴⚙️📅✅🎯📊🔄 glyphs → canvas particles/SVG; dialogue strings audit; `\\u{1F…}` escapes sirf tests-allowed baseline tak.
**W38 · Motion polish pass** — A5 stagger/press/page-transitions; tour overlay bhi smooth.
**W39 · Bold focus rings toggle** — A11y: `:focus-visible` 3px brand outline + offset, toggle se enable (default ON keyboard par).
**W40 · Grid-lines dev toggle** — 8px baseline overlay (body::after repeating-linear-gradient), Settings → Dev row.
**W41 · Toast system v2** — liquid glass + icon + optional undo action (task delete, plan apply) 6s progress bar. Ref collage toast panel.
**W42 · Dialog/modal v2** — `robotModal`, `skDialog`, More sheet, preview dialog → glass + blur backdrop + spring enter/exit; ESC + backdrop close sab par.
**W43 · Empty states scenes** — My Day/Practice/Habits/Exams ke liye pixel night-scene variants + mascot line (existing scene generator extend).
**W44 · Guide update** — naye sections: Timer studio, Tablet gestures, Bot customizer, Glow lines, Colour meanings, Scully moods; Ctrl+K palette me naye entries.
**W45 · Perf pass** — shared SVG defs single instance; `will-change` sirf transform par; conic-gradient rings jahan SVG zaroori nahi; timer dial rAF sirf running par; Lighthouse-style self-check list comment me.
**W46 · PWA polish** — manifest theme_color accent se sync (runtime update), splash colours, maskable icon par naya logo mark.
**W47 · 9 logo marks** — Settings → About me 9 variant logos (SVG grid) + PNG export button.
**W48 · Backup screen v2** — chunked cards (Export/Import/Reset) + dual-ring progress + last-backup chip.
**W49 · Onboarding tour v2** — naye features (timer dial, notch nav, rail, bot customizer) ke liye 6-step tour; `ss-tour` reset key.
**W50 · Final QA wave** — poore app ka regression pass: har view kholke console errors 0; renderers (Guru/Scully/SS3D) chal rahe; reduced-motion; Dark/Light/Flat/Neon; 320px→1366px widths; phir `<!-- StudySaathi v41 -->` + sw `ss-v41-1` + changelog comment block (50 lines, har wave ka 1-line summary) file ke top par.

---

# PART F — REF IMAGE → WAVE MAP
| Image (uploads/) | Waves |
|---|---|
| Screenshot_2026-12-31-07-21-40-587_com.pinterest.png (radius law) | W2 |
| Screenshot_2026-12-31-07-05-15-659_com.pinterest.png (liquid nav notch) | W5, W23 (mini timer pill) |
| Screenshot_2026-12-31-07-05-27-623_com.pinterest.png (blob welcome) | W22 |
| Screenshot_2026-12-31-07-06-47-429_com.pinterest.png (dual ring) | W8, W23, W48 |
| Screenshot_2026-12-31-07-07-10-052_com.pinterest.png (glow switch SVG) | W7 |
| Screenshot_2026-12-30-19-14-25-179_com.android.chrome.png (gradient pill CTA) | W6, W23 |
| Screenshot_2026-12-30-19-14-14-316_com.pinterest.png (Miller chunking) | W4, W48 |
| Screenshot_2026-12-30-19-14-07-737_com.pinterest.png (ritual neon) | W14 |
| Screenshot_2026-12-30-19-13-43-241_com.pinterest.png (collage: palettes/glass/glow-lines/top10) | W11, W12, W13, W41, W42 |
| Screenshot_2026-12-30-19-13-49-458_com.pinterest.png (colour meanings) | W10 |
| Screenshot_2026-12-30-19-13-22-285_com.pinterest.png (30 robot moods) | W19 |
| Screenshot_2026-12-30-19-13-13-238_com.pinterest.png (36 face variants) | W20 |
| Screenshot_2026-12-30-19-13-04-473_com.pinterest.png (bot customizer) | W21, W46, W47 |
| Screenshot_2026-12-30-19-12-48-857_com.pinterest.png (theme panel ×2) | W9, W28, W39, W40 |
| Screenshot_2026-12-31-07-15-39-267_com.android.chrome.png (edge ring rail) | W17 |
| Screenshot_2026-12-31-07-20-36-636_com.pinterest.png (sleep app: arc/week/smart-wake) | W15, W16, W23 |
| Screenshot_2026-12-30-19-04-26-182_com.android.chrome.png (404 night desert) | W18, W43 |

---

# PART G — TEST CONTRACT (rename/delete MAT karna — meri 77 automated tests inpar chalti hain)
- Selectors: `.bnav button[data-a]` (Home,My Day,Guru,Skelly,Focus,More), `[data-a="Guru"|"Skelly"|"Settings"|"Analytics"|"Practice"]`, `.robotDesk`, `canvas.guruBot`, `[data-mood]`, `[data-robot]`, `.skLayout`, `#skReply .skSpeech p`, `[data-a="askSk:*"]`, `.cstage` (+`.halo`, `.fx` jab px≥140), `#gdoubt`, `[data-a="gask"|"ghint"|"gdrill"]`, `.gans`, `[data-a="ui:3d:on"|"ui:3d:off"|"ui:3d:poke"]`, `[data-a="setup:*"]`/`button[data-a="next"]` + `#setup` form, `#preview` dialog, `.gwrap line` (52 ticks), `.hm` heatmap, `.bcard` (≥4), GUIDE entries.
- JS API: `SS3D.{mount,POSE,MAT,poke,say}`, `mountRobot/mountSk/mountBots`, `signalGuru`, `deskMood`, `guruBusy`, `guruMoods` (48 keys), `guruColors`, `robotState`, `skelStats()`, `skTopic`, `qz`, `BANK` (247), `FCARDS`, `schemaVersion` 6 chain, `migrate()`, backup payload tolerance.
- localStorage keys: `ss-ui`, `ss-3d`, `ss-guru-iris`, `ss-tour`, `ss-guru`, StudySaathi-prefixed DB keys.
- Naya sab kuch **additive** ho: naye `data-a` actions dispatcher me add karo, naye views HASHMAP me.

# PART H — DELIVERY CHECKLIST (file bhejne se pehle khud check karo)
1. Ek hi complete `index.html`, koi external request nahi (DevTools Network offline test).
2. Console clean on boot + har view; reduced-motion par koi infinite loop nahi.
3. 320/390/768/1024/1366 px par layout screenshots mentally verify — koi horizontal scroll nahi.
4. Timer: start→pause→reload→resume (db.timer persist), complete→session entry→break coach.
5. Guru 48 moods gallery + Scully turntable dono render; chimes default OFF.
6. `sw.js` CACHE `ss-v41-1` batana; top comment `<!-- StudySaathi v41 -->`; 50-line changelog comment.
7. File **Drive export** se dena (Cloudflare wrapper ke bina), preview URL nahi.
