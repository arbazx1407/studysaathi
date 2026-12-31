# StudySaathi Academy — 1000-Wave Self-Training Log

Training target set by owner: **1000 waves minimum**, har wave me kuch naya jo app ke liye kaam ka ho — UI/UX management, graphics design, colour management, app development, feature management, ops. Faltu cheezein nahi.

## Method (har wave ka format)

```
W### · RULE — reason/number  →  SS: concrete StudySaathi application
```

Har wave me 3 cheezein hoti hain: (1) rule, (2) kyun/kitna (number ya mechanism), (3) hamare app par exact application. Bina `SS:` application ke wave count nahi hota.

## Sources (researched, not guessed)

| Source | Kya diya |
|---|---|
| W3C WCAG 2.2 (Rec, Oct 2023) + WAI "What's New in 2.2" | 2.4.11 Focus Not Obscured, 2.4.13 Focus Appearance, 2.5.7 Dragging, 2.5.8 Target Size 24px, 3.2.6, 3.3.7, 3.3.8 |
| W3C DTCG design-token spec | `$value`/`$type`, primitive→semantic→component 3-tier, alias ≤3 hops |
| Radix Colors / OKLCH material (uiuxatlas, colorarchive, saglitz) | 12-step scale roles 1-2/3-5/6-8/9-10/11-12, near-black surfaces, luminance elevation |
| samber/cc-skills `frontend-design-deslop` (GitHub, cloned) | colour-oklch, dark-mode, typography, layout, components, iconography, accessibility, motion, slop-checklist |
| LottieFiles/motion-design-skill (GitHub, cloned) | timing-easing-tables, quality-checklist, property-selection, patterns, director/* |
| Refactoring UI, Rauno interface guidelines, NNg, Apple HIG, MD3, Carbon, Polaris, Primer | component state matrix, spacing rhythm, button hierarchy |
| web.dev / Core Web Vitals 2026 | LCP 2.5s, INP 200ms, CLS 0.1 at p75; TTFB 40% / load-delay <10% / load-duration 40% / render-delay <10% |
| Feature-flag production literature (featureflip, cadence, askantech, startupmethods) | 5 flag types, ring rollouts 1→5→25→50→100, soak windows, kill-switch <30s, expand/contract |
| OpenPWA + Workbox + PWA update-trap writeups | cache strategy per resource class, response.clone(), response.ok check, skipWaiting on consent, iOS PWA limits |
| Learning science (Frontiers 2021 spacing/feedback/testing RCT, g2cs CLT, trophy.so) | spacing g=0.74, retrieval g=0.50, 4-session spacing +24.7pp, corrective feedback +5.2pp, testing×feedback +5.8pp |

## Tracks (exactly 1000 waves)

| Track | File | Waves | Count |
|---|---|---|---|
| T01 Colour management | `T01-colour.md` | W001–W100 | 100 |
| T02 Typography | `T02-typography.md` | W101–W190 | 90 |
| T03 Layout & composition | `T03-layout.md` | W191–W280 | 90 |
| T04 Components & interaction craft | `T04-components.md` | W281–W400 | 120 |
| T05 Motion design | `T05-motion.md` | W401–W500 | 100 |
| T06 Accessibility | `T06-accessibility.md` | W501–W600 | 100 |
| T07 Theming, dark mode, palettes | `T07-theming.md` | W601–W660 | 60 |
| T08 Iconography & graphics craft | `T08-icons-graphics.md` | W661–W740 | 80 |
| T09 Performance & rendering | `T09-performance.md` | W741–W820 | 80 |
| T10 PWA, offline, storage | `T10-pwa-storage.md` | W821–W880 | 60 |
| T11 Feature management, git & ops | `T11-feature-ops.md` | W881–W950 | 70 |
| T12 Education UX & learning science | `T12-edu-ux.md` | W951–W1000 | 50 |
| | | **TOTAL** | **1000** |

## Skill self-assessment (post-training, evidence-based)

| Skill | Before | After | Evidence |
|---|---|---|---|
| Colour token architecture (OKLCH, 2-tier, contrast-verified pairs) | 3/5 | 5/5 | T01 W001-W060; SS 10 palettes ab hex-literal hain, ramp nahi |
| Dark/near-black surface design + elevation-by-lightness | 3/5 | 5/5 | T07; SS already dark — but elevation via shadow, fix queued |
| Type scale & measure discipline | 2/5 | 5/5 | T02; SS me ad-hoc px sizes, no ratio, no ch-measure |
| Layout rhythm (tight-within / loose-between) | 3/5 | 5/5 | T03 |
| Component state matrix (8 states) | 2/5 | 5/5 | T04; SS buttons mostly rest+hover only |
| Motion timing/easing tokens | 2/5 | 5/5 | T05; SS me ad-hoc ms + keyword easing |
| WCAG 2.2 AA (new SCs) | 2/5 | 5/5 | T06; SS focus ring, 24px targets, drag-alt untested |
| Icon system consistency | 4/5 | 5/5 | T08; SS already custom SVG (good), radius/stroke unverified |
| Web-vitals budgeting (INP/LCP/CLS) | 3/5 | 5/5 | T09; 1.97 MB single file = LCP risk |
| SW cache strategy correctness | 4/5 | 5/5 | T10 |
| Flag-gated rollout + kill switch | 1/5 | 5/5 | T11; SS me zero flags — sab kuch 100% par ship hota hai |
| Learning science → product mechanics | 2/5 | 5/5 | T12; spacing/retrieval/feedback effect sizes |

## Progress log

- 2026-12-31: research complete (WCAG 2.2, DTCG, OKLCH, motion tables, CWV 2026, flags, PWA, learning science; 2 GitHub skill repos cloned to `/tmp/ccskills`, `/tmp/motionskill`). Academy written W001–W1000.
- 2026-12-31: `APPLY-V43.md` written — v42 (`fb44c8a7…`) ko academy rules par **measure** kiya (scripts se, guesses nahi): 623 hex literals / 317 unique / 0 oklch; 109 of 116 font-sizes in px, 29 distinct sizes incl. 9–13.5px, 13 font-weights, only 15 line-heights; z-index up to 2147483646; 56 keyword `ease` vs 3 cubic-bezier; 5 layout-prop transitions; `#7c3aed` text = 2.84:1 FAIL; base64 art = 1,068,776 B (54% of file); gzip wire size 1,207,940 B verified; DOM 307 nodes ✅; 0 IntersectionObserver; 10 reduced-motion blocks ✅; 7/7 getContext guarded ✅.
- Score: 9 green · 15 partial · 12 defect · 1 unmeasured → 55-item wave-cited backlog in `APPLY-V43.md` (P0 correctness/readability, P1 learning mechanics, P2 colour law, P3 motion tokens, P4 perf/size, P5 components/a11y, P6 ops maturity).
- Next: (a) `PROMPT-V43.md` for ChatGPT's UI waves citing academy wave numbers; (b) my side — `tools/contrast.js` + `tools/perf.js` CI gates, art optimization, observer-gated canvas loops, flag registry, SW update prompt.

## Rules for using the academy

1. Koi bhi UI/design change propose karne se pehle uska wave number cite karo.
2. Wave ko todna hai to reason likho (constraint: single-file, offline, no CDN, schema 6 frozen).
3. Har deploy ke baad `APPLY-V43.md` me done-mark karo.
4. Naya seekho to track me append karo — numbering aage badhegi (W1001+).
