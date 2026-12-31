# T01 · Colour Management — W001–W100

## Colour space & ramps

W001 · Author palettes in OKLCH (`oklch(L C H)`) not hex/HSL → equal L steps = equal *perceived* brightness → contrast becomes arithmetic. SS: 10 `palettes41` presets ko OKLCH me re-author karo, hex fallback ke saath.
W002 · HSL lightness is not perceptual: hsl(50%) yellow aur hsl(50%) blue alag brightness lagte hain → ramps skip/clump karte hain. SS: current hue-shift logic HSL hai, isi liye kuch palette "muddy" lagte hain.
W003 · L range 0–1, C range 0–~0.37 (sRGB max; P3 ~0.4), H 0–360. SS: C>0.2 wale accents sRGB me clip honge — clamp rakho.
W004 · Hue anchors: red ~20, orange ~40, yellow ~90, green ~140, teal ~195, blue ~220, purple ~320. SS: hue slider ko in anchors par snap karo (magnet) taaki "acha hue" easily mile.
W005 · Chroma is gamut-limited per hue: teal ~195 high C par sRGB se bahar jaata hai. SS: hue picker me C ko hue ke hisaab se auto-cap karo.
W006 · Ship hex fallback before the oklch declaration (`background:#12A594; background:oklch(...)`) — purane WebView me oklch ignore hota hai. SS: Android 9 WebView users ke liye zaroori.
W007 · Build 12-step Radix-model scale per hue: 1-2 app/subtle bg, 3-5 component bg (normal/hover/active), 6-8 borders (subtle/normal/strong), 9 solid brand, 10 solid hover, 11 low-contrast text, 12 high-contrast text. SS: yeh hamara `--brand`,`--brand2`,`--ice` mess replace karega.
W008 · Step naming must be numeric (50…950 ya 1–12), never "light/dark/medium" — relative names dark mode me jhooth bolte hain. SS: `--ice`/`--gl` rename to `--fg-11`/`--fg-12` style.
W009 · Ease chroma down at ramp extremes: light tints me C kam karo warna washed, dark shades me C kam karo warna muddy. SS: current linear-HSL ramp me yehi bug hai.
W010 · Two-tier token architecture minimum viable: primitive (`--blue-500`) + semantic (`--color-interactive-primary`). Components sirf semantic use karein. SS: v43 me yeh split introduce karo.
W011 · Third tier (component tokens) tabhi jab confirmed override need ho — speculative tier = documentation debt. SS: abhi 2 tier kaafi.
W012 · Semantic names describe function not appearance: `--color-text-default` ✅, `--color-text-dark-gray` ❌. SS: `--brand2` ka matlab koi nahi jaanta — rename.
W013 · Alias chains resolve in ≤2–3 hops; deeper = undebuggable. SS: `--gl → --brand2 → --ice → literal` already 3 hops hai, wahi limit.
W014 · W3C DTCG format (`$value`, `$type`, `$description`) is the stable JSON standard — Style Dictionary/Tokens Studio compatible. SS: tokens.json ek build artifact banega (single-file me inline CSS vars hi rahenge).
W015 · Don't fork token files per platform by hand; generate from one source. SS: ek `TOKENS` JS object → CSS var injection, duplicate literals zero.
W016 · Lint rule/CI check that rejects raw colour values in component code. SS: `check.sh` me regex gate — `#[0-9a-f]{6}` count threshold.
W017 · Contrast guarantee belongs at the *token pair* level (text-on-surface tested once, valid everywhere). SS: har palette me `fg/bg`, `muted/bg`, `accent/accent-fg` pairs precompute.
W018 · Document the contrast ratio in the token's `$description`. SS: REPORT.md me palette×pair table.
W019 · Primitives are "unsafe" (no contrast guarantee); semantics are "safe" (verified at generation). SS: generator me verify step.
W020 · Audit first: inventory all colour values in use, take top 20–30 by frequency. SS: `grep -o '#[0-9a-fA-F]\{3,8\}' index.html | sort | uniq -c | sort -rn`.

## Contrast & accessibility numbers

W021 · WCAG 1.4.3 AA: normal text ≥4.5:1; large text (≥24px regular ya ≥18.66px bold) ≥3:1.
W022 · AAA (1.4.6): 7:1 normal, 4.5:1 large. SS: study content (long reading) ke liye AAA target karo, chrome ke liye AA.
W023 · Ratios are NOT rounded: 4.499:1 fails 4.5:1 (W3C Understanding). SS: gate me `>= 4.5` strict.
W024 · 1.4.11 non-text contrast: icons, input borders (jab border hi cue ho), focus indicators, chart elements ≥3:1 against adjacent colours.
W025 · Placeholder text must meet the same ratio as other text — #9CA3AF on white = 2.54:1 FAIL. SS: `::placeholder` opacity 0.5 wala pattern check karo.
W026 · Disabled/inactive components, pure decoration, logotypes are exempt from 1.4.3. SS: disabled button ke grey ko "fix" karne ki zaroorat nahi.
W027 · 1.4.11 doesn't force a border on every button — boundary needed only when nothing else shows the control. SS: filled buttons bina border theek.
W028 · Success green #16A34A on white = 3.30:1 → fails body text, passes large text/icons. SS: "solved" status text me darker green chahiye.
W029 · Input border #D1D5DB on white = 1.47:1 → fails if border is the only cue; #8A8A8A = 3.45:1 passes. SS: focus/error state par border ko 3:1 tak dark karo.
W030 · Verify palette in grayscale — proves hierarchy doesn't depend on hue. SS: gate me computed-luminance ordering check.
W031 · Never encode meaning in colour alone (1.4.1): pair with icon/label/pattern/shape. SS: subject chips me colour + glyph (already), streak state me colour + icon.
W032 · Test protanopia, deuteranopia, tritanopia (~8% of men). SS: red/green "wrong/right" pairing ko shape se bhi differentiate karo (✕ vs ✓).
W033 · Chart/data series need ≥20% luminance gap between adjacent series in dark mode + ~15% desaturation. SS: progress bars/streak heatmap.
W034 · Gridlines in dark: white at 5–10% opacity, not grey literal. SS: `.mile41` dividers.
W035 · APCA is the newer contrast algorithm (Radix Colors ships APCA-tuned scales); WCAG 2.x ratio still the legal bar. SS: WCAG AA gate + APCA ko reference-only.
W036 · Light-on-dark needs compensation on 3 axes: slightly larger size, slightly heavier weight, slightly looser tracking. SS: body text dark theme me +0.5px/+1 weight.
W037 · Contrast is measured against the *actual* background — if a card sits on a gradient, test the worst-case pixel. SS: aurora/glow backgrounds ke upar text.
W038 · Text over image needs a scrim (solid overlay 40–60%) or guaranteed pixel-region contrast. SS: bot artwork ke upar labels.
W039 · Don't put body text on translucent glass — backdrop-filter changes the effective bg per scroll position. SS: glass panels me text ki jagah fixed bg token.
W040 · Focus indicator contrast is measured focused-vs-unfocused pixels (3:1) AND vs adjacent background (1.4.11). SS: `--gl` glow line focus ring verify.

## Palette strategy

W041 · 60-30-10 rule: 60% dominant/neutral, 30% secondary/brand, 30%... 10% accent (CTA/highlight). Accent tabhi kaam karta hai jab rare ho. SS: current screens me accent ~40% hai — yehi "mixed colours bekaar" ka root cause.
W042 · Keep 3–5 core colours + neutrals + semantic states. SS: 10 palettes × (brand+accent+2 state) = fine; per-screen colour count cap karo.
W043 · Colour judgments form in ~90 seconds; 62–90% of that assessment is colour-driven (Singh). SS: first screen (Home) ka colour budget sabse important.
W044 · Consistent colour use can raise brand recognition up to 80%. SS: subject→colour mapping ko permanent + documented rakho.
W045 · Appropriateness principle: a fitting colour beats a theoretically better one that feels wrong. Education = calm, competent, trustworthy.
W046 · Blue-ocean differentiation: indigo/violet (OKLCH hue ~250–320) is AI-UI's reddest ocean — avoid as default accent. SS: hamare default accent ko teal/amber/grass band me rakho.
W047 · Differentiation precedents: Lufthansa yellow among blue airlines, T-Mobile magenta, ING orange in blue banking, Apple white among black hardware.
W048 · Colour-in-context theory (Elliot & Maier): meaning depends on context, not fixed hue. Red = danger in health app, urgency on sale banner. SS: red sirf "wrong answer/destructive" ke liye reserve.
W049 · Industry convention: healthcare/wellness = blue+green (calm, low eye strain); cool colours reduce anxiety. Study app = same band.
W050 · Bright+saturated reads energetic/youthful; muted+desaturated reads sophisticated/mature. Hue is only part of the equation. SS: teen audience → mid chroma, not neon.
W051 · Simplicity scales: the simpler the palette, the more consistently applied. SS: 10 presets rakho but *per session* sirf 1 active.
W052 · Harmony systems: monochromatic (cohesive), complementary (max contrast, sparing), analogous (soothing), triadic (vibrant, one dominant), split-complementary (contrast without tension). SS: palettes ko in 5 me tag karo.
W053 · Build categorical sets in OKLCH by holding L and C, rotating H by 360/n → equal visual weight. SS: subject colours (5 subjects → 72° apart).
W054 · Neutrals: never pure black or pure white; near-black ink + off-white, tinted slightly toward brand hue (lower L and C of brand). SS: `#0b0f14` type bg is right; keep hue-tinted.
W055 · On coloured backgrounds, the "neutral" should be the same hue darker+desaturated — never gray. SS: card-on-accent surfaces.
W056 · Radix step-9 solids reference: Teal #12A594, Jade #29A383, Amber #FFC53D, Crimson #E93D82, Grass #46A758, Bronze #A18072. SS: preset starting points.
W057 · Iris #5B5BD6 is the indigo/violet band — avoid as *default* accent (still fine as user choice).
W058 · Cultural mapping matters for a Bharat audience: white = mourning in some Eastern contexts, red = luck/prosperity, green = nature/money in West but sacred association in some communities, saffron/yellow = auspicious in Indic contexts. SS: "success" ke liye green OK; celebration me saffron/amber safe + positive.
W059 · Brand archetype colour map: Sage (wisdom/trust) = blues, muted tones, gray, white. StudySaathi = Sage + a bit of Magician. SS: muted blue-teal base, mystical accent only in Guru/Skelly surfaces.
W060 · Signature move pattern: strict grid + ONE accent used only on links/CTAs/focus + everything else perceptually-even grays. SS: v43 ka core colour law.

## State & interaction colour

W061 · Define hover/active/disabled as lightness shifts on the semantic token, not fixed primitive refs — warna ek theme ka hover doosri theme me toot jaata hai.
W062 · In light mode darken on hover; in dark mode LIGHTEN on hover. SS: dark-only app → hover = +3–5% L.
W063 · `--color-interactive-hover-overlay` as a translucent layer with per-theme value is the robust pattern. SS: `rgba(255,255,255,.06)` overlay tokens.
W064 · Semantic states: success / warning / error / info, each with fg+bg+border trio. SS: practice result states, streak risk, backup errors.
W065 · Never reuse error red for "important" — devalues the signal. SS: exam countdown banner ≠ error.
W066 · Selected/active nav uses ONE accent, never font-weight change (layout shift). SS: bnav active state colour-only.
W067 · Focus ring colour must contrast with BOTH the component and the page bg; a light-surface ring can vanish on dark. SS: `--gl` per palette.
W068 · Disabled state: reduce opacity/lightness but keep shape; don't rely on cursor alone. SS: `opacity:.45` + `cursor:not-allowed`.
W069 · Loading state colour = same as resting, add motion (shimmer) not a new hue. SS: skeletons.
W070 · Destructive confirm button gets loud red ONLY inside the destructive dialog; elsewhere delete is a quiet tertiary. SS: "Reset all data" flow.
W071 · On-accent foreground token (`--color-accent-fg`) must be computed, not assumed white — amber accent needs near-black text. SS: Amber preset me white text 1.9:1 fail karega.
W072 · Link colour must differ from body text by ≥3:1 OR be underlined. SS: notes/reference tab links.
W073 · Visited-link colour only if it helps (content browsing), not in app chrome.
W074 · Chart/data colours should be colour-blind-safe ordered: blue, orange, teal, magenta, olive — avoid red/green adjacency. SS: subject progress chart.
W075 · Sequential data (heatmap/streak) = single-hue L ramp, not multi-hue. SS: streak calendar.
W076 · Diverging data = two-hue ramp with a neutral midpoint. SS: score vs average.
W077 · Badge/pill bg must pass 4.5:1 with its own text AND 3:1 against the surface it sits on (if the pill boundary matters).
W078 · Gradient endpoints must both pass contrast with overlaid text; test the midpoint too (dead-zone risk). SS: aurora bg + text.
W079 · OKLCH gradients avoid the gray dead-zone that sRGB/HSL interpolation creates. SS: `.orbit41` ambient gradient ko oklch interpolation.
W080 · Don't animate colour on hover for high-frequency controls — colour change should be near-instant (<100ms).

## Process, governance, verification

W081 · Migration order: audit → primitives → semantics → CSS vars with zero visual change (zero-risk PR) → migrate leaf components (buttons, inputs, badges) → add theme → lock with lint.
W082 · "Introduce CSS variables without changing any visual output" as a separate step is the key de-risking move. SS: v43 wave 1 = pure refactor, pixel-identical, gate green.
W083 · Every flag/token change is a production change: needs review + audit trail. SS: REPORT.md changelog per palette change.
W084 · Validate 4.5:1 (text) and 3:1 (UI) per theme in CI, not by hand. SS: `tools/contrast.js` gate addition.
W085 · Test both modes against the same bar — a palette can pass light and fail dark. SS: 10 presets × pairs = 10 gate runs.
W086 · Don't ship dark mode via `filter: invert()` or ad-hoc overrides — breaks images, shadows, brand colour.
W087 · Respect `prefers-color-scheme` by default + expose a manual override persisted in localStorage. SS: `ss-ui.theme` already exists; add "System" option.
W088 · Apply theme via `data-theme` attribute on `<html>` (not a class on body) so it wins specificity cleanly. SS: `root.dataset.grid41` pattern already used — extend.
W089 · Split theme files into CSS layers (primitives/semantics/component) for very large token sets to avoid specificity bugs. SS: single-file me `@layer` blocks.
W090 · Read `prefers-color-scheme` → apply → toggle writes localStorage → next visit localStorage first. Order matters (FOUC).
W091 · Suppress transitions during theme swap (`.theme-switching * { transition:none }`) — animating every colour at once is janky.
W092 · Respect prefers-reduced-motion for theme cross-fade too.
W093 · Keep token count bounded: tokens are for *reused* decisions, not one-offs. SS: ek-off colour = literal allowed only if used once and documented.
W094 · "Token laundering" via one-off component tokens is an anti-pattern.
W095 · Colour review checklist: 60-30-10 respected? one accent? grayscale-readable? CB-simulated? contrast per pair? no pure black/white? borders lighter than surface in dark?
W096 · Common mistake: encoding values in semantic names (`color-primary-purple`) — wrong the day brand changes.
W097 · Common mistake: naming semantic tokens after the current hex (`--brand2`).
W098 · Verify at oklch.com (or compute) before shipping; never eyeball a ratio.
W099 · Colour changes need a before/after screenshot pair per palette in the report. SS: `/tmp` capture + REPORT link.
W100 · Colour is a strategic decision, not an aesthetic preference — write the law down once, then enforce it in CI. SS: `COLOUR-LAW.md` = v43 ka pehla deliverable.
