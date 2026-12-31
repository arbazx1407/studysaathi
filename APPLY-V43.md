# APPLY-V43 — Academy ko app par lagana (audit + prioritized backlog)

Academy: `academy/` (1000 waves, 12 tracks). Yeh file = training ka **output**: v42 (`index.html`, md5 `fb44c8a7…`, 1,974,951 B) ko academy ke rules par measure kiya, phir defects ko wave numbers ke saath priority me rakha. Koi guess nahi — har number script se nikala hai.

## 1 · Audit (measured 2026-12-31)

### Colour (T01/T07)
| Metric | Value | Rule | Verdict |
|---|---|---|---|
| Hex literals | **623** uses, **317** unique | W016/W020 | 🔴 token debt |
| `oklch()` uses | **0** | W001 | 🔴 HSL/hex authoring |
| CSS custom props | 99 declared, 590 `var()` uses | W010 | 🟡 2-tier partial |
| Top accent | `#7c3aed` × **47** (violet-600, hue ~263) | W046 | 🔴 AI red-ocean band |
| Hue-band share | blue 36%, **indigo/violet 21%**, red/pink 15%, amber 13%, teal 12%, green 3% | W046/W052 | 🟡 violet overload |
| `#7c3aed` as text on surfaces | 3.37 / 3.07 / **2.84** | W021 (4.5:1) | 🔴 FAIL for body text |
| `#c2410c` (orange-700) text | 3.71 / 3.38 / 3.12 | W021 | 🔴 FAIL for body text |
| White / near-white / amber / cyan / violet-300 text | 11.5–19.2 | W021 | ✅ AA |
| `color-scheme`, `accent-color`, `theme-color` | present | W657–W659 | ✅ |
| `filter: invert()` theming | 0 | W642 | ✅ |

### Typography (T02)
| Metric | Value | Rule | Verdict |
|---|---|---|---|
| `font-size` decls | 116 (**109 px**, 7 rem, **0 clamp**) | W117/W104 | 🔴 px-locked, ignores user font-size |
| Distinct px sizes | **29** (9, 9.5, 10, 10.5, 11, 11.5, 12, 12.5, 13, 13.5, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 26, 27, 28, 30, 32, 34, 42, 44) | W105/W106 | 🔴 no scale |
| Sub-14px decls | **68** (sub-16px: 82) | W114/W115 | 🔴 readability |
| Distinct `font-weight` | **13** (100,400,500,600,620,640,650,690,700,750,800,900,bold) | W139 (3–4 max) | 🔴 |
| `line-height` decls | **15** (for 116 sizes) | W121 | 🔴 most text has no leading set |
| `tabular-nums` | 8 | W148 | 🟡 timer digits verified? |
| `max-width: NNch` | 1 | W130 | 🔴 no measure control |
| `text-wrap` | 1 | W183 | 🟡 |
| `<html lang>` | `en` (copy Hinglish) | W186/W553 | 🟡 |

### Layout (T03)
| Metric | Value | Rule | Verdict |
|---|---|---|---|
| `gap` distinct values | 14 (1,2,3,4,6,8,10,12,14,16,18,20,24,32) | W192 | 🟡 close to a 4px scale, 1/2/3 outliers |
| `z-index` values | -1,0,1,2,3,4,5,8,9,40,60,80,99,103,**99999**,**2147483646** | W275 | 🔴 no documented scale |
| `@container` | 0 | W224 | 🟡 |
| media queries | 45 | W243 | 🟡 count is high |
| `safe-area-inset` / `dvh` | 5 / 10 | W252/W253 | ✅ |
| DOM nodes at boot | **307** | W771 (1500–2000) | ✅ excellent |

### Motion (T05)
| Metric | Value | Rule | Verdict |
|---|---|---|---|
| `cubic-bezier` | **3** uses | W429 | 🔴 |
| keyword `ease` | **56** | W422 | 🔴 generic curves |
| `linear` | **46** | W417 | 🟡 OK for rings/loops, audit spatial |
| distinct durations | 7 ms values (40,60,90,120,200,320,980) + **40** second-values (0.14 … 78s) | W409 | 🟡 ms side is tidy, s side is not |
| layout-prop transitions | **5** (`left` ×2, `width` ×1, …) | W431/W433 | 🔴 jank source |
| `will-change` | 0 | W442 | 🟡 |
| `backdrop-filter` | **12** | W807 | 🟡 expensive on low-end Android |
| `@media (hover:hover)` gate | 1 | W449/W288 | 🔴 phantom hover on touch |
| `pointer: coarse` | 0 | W250 | 🟡 |
| `prefers-reduced-motion` blocks | **10** | W469 | ✅ |

### Accessibility (T06)
| Metric | Value | Rule | Verdict |
|---|---|---|---|
| `outline: none/0` | **0** | W522 | ✅ |
| `:focus-visible` rules | 9 (`:focus` total 15) | W521/W525 | 🟡 coverage per control unverified |
| box-shadow focus ring | 1 | W284 | 🟡 |
| aria attributes | 84 uses / 9 distinct (label 37, pressed 20, hidden 16, live 6, valuenow/min/max, checked, atomic) | W541 | ✅ strong |
| `role=` | 11 (tablist 3, status 2, progressbar, alert, group, dialog, switch, button) | W540 | ✅ |
| `<label>` vs `placeholder` | 13 vs 4 | W309 | ✅ |
| landmarks | main 1, nav 2, header 1, footer 0 | W545 | 🟡 no footer/help landmark |
| `tabindex` | 2 × `"0"` (no positive) | W530 | ✅ |
| rendered h1 | **1** | W146/W544 | ✅ |
| target sizes ≥24/44px | **unmeasured** (jsdom has no layout) | W514/W516 | ⚠️ needs device check |

### Performance / PWA (T09/T10)
| Metric | Value | Rule | Verdict |
|---|---|---|---|
| File size | 1,974,951 B raw → **1,207,940 B gzip on the wire** (verified `content-encoding: gzip`) | W762/W763 | 🟡 first-visit cost |
| Base64 art | **1,068,776 B = 54% of the file** (2 images) | W713/W714 | 🔴 biggest lever |
| `@font-face` | 10 | W140/W166 | 🟡 |
| `setInterval` | 4 | W816 | 🟡 leak risk on route change |
| `IntersectionObserver` / `ResizeObserver` | **0 / 0** | W778/W811 | 🔴 offscreen canvas work not skipped by observer |
| `scheduler.yield` / `content-visibility` / `contain` | 0 / 0 / 0 | W768/W772/W809 | 🟡 |
| `innerHTML` assignments | 21 | W804 | 🟡 delegation already used ✅ |
| `getContext` sites | 7, **all 7 guarded** | W- (our own defect class) | ✅ |
| `document.fonts` guards | 3 | W169 | ✅ |
| SW cache | `ss-v42-1`, bumped per release | W848/W948 | ✅ |
| Gate | 96 tests, self-verifying deploy with live md5 poll | W928–W931 | ✅ maturity (3) |

**Score: 9 ✅ green · 15 🟡 partial · 12 🔴 defect · 1 ⚠️ unmeasured.**

## 2 · Backlog (priority order, wave-cited)

Ranking rule = W1000: pehle wo fix jo extraneous load ghataata hai aur retrieval/spacing/feedback badhata hai; phir readability; phir craft; phir polish.

### P0 — correctness & readability (v43 me zaroori)
1. **Body text ≥16px, floor 14px, rem-based.** 68 sub-14px decls → `--fs-*` rem scale, ratio 1.2, 8 steps. [W113 W114 W115 W117 W103 W105] Effect: student 2 ghante padh sake bina strain.
2. **Line-height on every text role** (body 1.5–1.6, headings 1.1–1.25) — sirf 15 decls hain. [W121 W122 W128]
3. **Weight discipline: 4 weights max** (400/500/600/700); 620/640/650/690/750/900 hatao. [W139]
4. **Contrast fix: `#7c3aed` aur `#c2410c` text-role se hatao** (2.84–3.71 = fail). Unhe large-text/icon-only rakho ya lighter sibling do (violet-300 `#a78bfa` = 5.94–7.06 ✅). [W021 W028 W617]
5. **`lang="en"` → `lang="hi"`/per-node lang** for Hinglish copy. [W186 W553]
6. **Layout-prop transitions (5) ko transform me badlo.** [W431 W433]
7. **z-index scale document + cap** (10/20/30/40/50); 99999 aur 2147483646 hatao. [W275]

### P1 — learning mechanics (highest product value) [T12]
8. **Due-review queue on Home**: "Aaj N review due" — spaced scheduler (item, last review, interval, ease). [W978 W979 W980 W981]
9. **Retrieval-first sessions**: attempt before reveal; MCQ + typed/free recall mix. [W965 W966 W973 W974 W983]
10. **Corrective feedback with the learner's wrong answer shown next to the right one.** +5.2pp alone, +5.8pp with high retrieval rate. [W968 W970 W971]
11. **Interleaving in Practice** (mixed subjects/topics within a session, opt-out for blocked). [W976 W977]
12. **Worked example → faded support** for new topics. [W955 W956]
13. **Streak freeze + minimum threshold** (1 session ya N cards). [W985 W986 W987]
14. **XP for mastery, not time** — timer completion ko mastery XP se mat jodo. [W989 W996]
15. **Exam-near intensity ramp.** [W990]
16. **Zen-by-default during a session** (notifications/badges off) — extraneous load. [W960 W961]

### P2 — colour & theme law
17. **OKLCH re-author of the 10 palettes** + 12-step ramps + hex fallback. [W001 W007 W006]
18. **2-tier semantic tokens**, components sirf semantic use karein; `--brand2`/`--ice` rename. [W010 W012 W013]
19. **Default accent ko violet band se bahar** (teal/amber/grass) — user choice me violet rahe. [W046 W057 W652]
20. **60-30-10 enforcement** + one-accent law; accent sirf CTA/link/focus/active. [W041 W060]
21. **Contrast CI gate** (`tools/contrast.js`): har palette × token pair ≥4.5/3.0. [W084 W017 W018 W085]
22. **Semantic state trio (fg/bg/border)** for success/warning/error; red sirf error. [W064 W065 W654]
23. **Canvas renderers ko tokens se drive karo** (theme change par re-read). [W645 W646]
24. **meta theme-color follow active palette.** [W659]

### P3 — motion tokens
25. **Duration tokens (100/150/200/300/500) + 3–4 named curves**; 56 keyword `ease` replace. [W409 W419 W420 W421 W429]
26. **Enter ease-out / exit ease-in / ring progress linear.** [W416 W485]
27. **`@media (hover:hover)` gate on all hover styles; `(pointer:coarse)` scale-up.** [W288 W249 W250]
28. **Stagger caps (<400ms) + 20–40ms/item.** [W445 W446]
29. **Reduced-motion: CSS blocks ✅, ab JS rAF freeze verify + swap-to-fade (blunt zero mat karo).** [W469 W470 W471 W482]
30. **Celebration cap** (confetti daily limit, ≤20 particles, skippable). [W390 W491 W492]

### P4 — performance & size
31. **Art budget: 1.07 MB (54%)** — optimize the 724×768 skelly PNG (display size chhota hai) → target ≤300 KB total art. [W713 W714 W715]
32. **`IntersectionObserver` for both canvas loops** (0 today) + `document.hidden` skip. [W778 W811]
33. **Font audit: 10 @font-face** — sirf used weights rakho, Devanagari subset alag. [W140 W165 W166]
34. **`content-visibility: auto` + `contain` on off-screen sections (Settings groups, 404).** [W772 W809]
35. **Scoped timer tick verify** (`live41()` already scoped ✅ — gate me lock karo). [W775 W774]
36. **Interval hygiene: 4 setInterval** — route change par clear; 2h session leak test. [W816 W817]
37. **localStorage debounce + size log per release.** [W818 W819 W799 W800]
38. **Perf budget table in REPORT.md** (bytes / first-render / frame-ms). [W789 W791 W800]

### P5 — components & a11y polish
39. **State matrix per component (8 states)** — buttons/toggles/inputs. [W281 W282 W286]
40. **Button hierarchy: one primary per view**, meaning-colour hatao. [W295 W296 W297 W305]
41. **Target size ≥24px (44px ideal) — device par measure** (jsdom me layout nahi). [W514 W516 W245]
42. **Focus ring audit: 9 `:focus-visible` rules for ~40 controls** → har control par 2px + 3:1. [W521 W524 W526 W537]
43. **Modal focus trap/return verify** (`<dialog>` ✅) + `scroll-margin-bottom` for sticky bnav. [W562 W255 W256]
44. **Empty/loading/error states for every list** (Practice, Doubts, Sessions). [W384 W385 W386 W399]
45. **Undo for session/doubt delete** (toast+undo already exists → extend). [W379 W566]
46. **Reading mode preset** (AAA contrast, 65ch, 1.6 leading, dyslexia-friendly face). [W591 W592 W588 W190]
47. **User text-size control** scaling the rem base globally. [W593 W120]
48. **Keyboard: cmd-K command palette for tablet** + shortcut discoverability. [W352 W353 W557]

### P6 — ops maturity
49. **Client-side flag registry** (key/type/default/owner/expiry/waves) for `ui.*` toggles. [W895 W896 W884 W886]
50. **Kill-switch semantics**: har naya feature graceful-off ho sake. [W898 W899 W900]
51. **Expand/contract for any schema-adjacent change** (schema 6 frozen rule). [W897 W873]
52. **Release tags (`v42`, `v43`) + rehearsed rollback.** [W926 W920]
53. **Gate me codified defect classes**: manifest link, unguarded getContext, document.fonts. [W933 W931]
54. **RUM: web-vitals attribution build** (offline app me local-only, koi beacon nahi). [W794 W950]
55. **Update-ready prompt** for installed PWAs (SW waiting → SKIP_WAITING on consent). [W841 W850 W844]

## 3 · Role split (unchanged, per your instruction)

- **UI/design waves (P0 visual, P2, P3, P5 layout-craft, P1 UI surfaces)** → ChatGPT ko prompt dunga (`PROMPT-V43.md`), har wave me academy wave numbers cite honge.
- **App-building, server, build, test, gate, deploy, ops (P4, P6, contrast/perf CI gates, ingest, promotion)** → mera.
- Naya: **`tools/contrast.js` + `tools/perf.js`** gate me add karunga taaki P0-#4 aur P4-#31 regress na ho.

## 4 · Definition of done for v43

1. Body text ≥16px, zero sub-14px decls, all sizes from an 8-step rem scale. [W113 W115 W105]
2. 4 font weights max; line-height defined per role. [W139 W121]
3. Zero text-role colours below 4.5:1 on any of the 3 main surfaces — CI-verified. [W021 W084]
4. Default accent out of the violet band; 60-30-10 respected; one accent per view. [W046 W041 W060]
5. Durations/easings from tokens; no layout-prop transitions; hover gated. [W409 W431 W288]
6. z-index scale documented; art ≤400 KB total; both canvas loops observer-gated. [W275 W714 W778]
7. Due-review queue + retrieval-first session + corrective feedback shipped. [W980 W966 W970]
8. Gate ≥96 tests + new contrast/perf checks, all green; deploy self-verified by live md5. [W930 W929]
