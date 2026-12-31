# T07 · Theming, Dark Mode & Palettes — W601–W660

W601 · A theme is a set of values bound to semantic token names; components reference semantics, never raw values.
W602 · To add dark mode or a brand theme, redefine those same semantic tokens under a selector (`.dark`, `[data-theme]`) or media query — nothing in components changes.
W603 · The dark palette is a SIBLING authored deliberately, not a derivative by inversion.
W604 · Dark mode is a design problem, not an inversion: flipping a light palette gives a UI that looks dimmed rather than designed.
W605 · Light mode's job = legibility on a bright high-reflectance surface; dark mode's job = manage contrast so text is readable but not harsh and colour vivid but not aggressive on a low-luminance surface.
W606 · The same hex values behave differently on dark: light text at full contrast shimmers and fatigues, saturated accents glare, pure black + pure white is the harshest possible pairing.
W607 · Backgrounds: never pure black. Base the darkest surface on a very dark gray — ~8–12% lightness (Material recommends ≈#121212; 0x12–0x16 typical).
W608 · Pure black causes halation (text appears to vibrate, worse for astigmatism), OLED black-smear while scrolling, and leaves no room to express elevation by lightening.
W609 · Tint the near-black very slightly toward the brand hue — reads warmer and more intentional. SS: `#0b0f14`-ish base is correct; keep it hue-tinted per palette.
W610 · Elevation on dark = lightness steps, not drop shadows (shadows barely register). Ramp: base L10, cards/raised L14–16, popovers/modals L18–20, each step ≈ +3–4 L.
W611 · Material models elevation as a translucent WHITE overlay whose opacity grows with elevation (~5% lowest raised → ~16% highest).
W612 · Practical rule: the closer a surface is to the user, the lighter it is. Reserve real shadows for genuinely floating elements, and keep them subtle.
W613 · Text: never pure white on dark. Off-white primary (~rgba(255,255,255,0.87)), lower opacity/lightness for secondary and disabled.
W614 · Maintain contrast tiers (primary/secondary/disabled) by stepping opacity or lightness — same hierarchy logic as light mode.
W615 · Dark surfaces for reading: #0A0A0A–#121212 backgrounds, #F2F2F2 primary text.
W616 · Desaturate accents for dark: blues/cyans noticeably, reds/oranges slightly, greens nudged toward teal, bright yellows usually redesigned toward amber.
W617 · Principle: pick a LIGHTER, LESS-SATURATED sibling of the light-mode accent rather than reusing the same value. In OKLCH: raise L, lower C, keep H.
W618 · Verify every text-on-surface and accent-on-surface pair still meets contrast IN DARK — a palette that passes light can fail dark.
W619 · Borders are LIGHTER than the surface in dark mode, not darker.
W620 · Icons should use `currentColor` so they follow text colour and never disappear on theme change.
W621 · Charts in dark: desaturate series ~15%, keep ≥20% luminance gap between adjacent series, gridlines white at 5–10% opacity.
W622 · Mode switching: drive from a class or data attribute on the root PLUS `prefers-color-scheme` for the default.
W623 · First visit reads `prefers-color-scheme` → apply matching theme; toggle writes localStorage; subsequent visits read localStorage first, fall back to the media query.
W624 · Ship both: a `prefers-color-scheme` query alone is insufficient — users in bright environments may have system dark mode and need to opt out.
W625 · Do NOT animate a transition on theme switch — transitioning every colour at once is janky and slow; suppress transitions during the swap (`.theme-switching *{transition:none!important}`).
W626 · Respect prefers-reduced-motion if you do cross-fade themes.
W627 · Apply theme via `data-theme` on `<html>` — root-level attribute wins specificity cleanly and is easy to override per subtree.
W628 · Set the theme attribute BEFORE first paint (inline script in head) to avoid a flash of the wrong theme.
W629 · For very large token sets split theme files into CSS layers (primitives / semantics / component) to keep specificity manageable and avoid silent override failures.
W630 · Dark-mode slop tells: pure black bg + pure white text; straight inversion; shadows for elevation; glowing coloured box-shadows by reflex (cyberpunk-by-default) when the brief isn't neon; fully saturated light-mode accents reused unchanged; borders darker than the surface; visible colour-transition animation on toggle; raw values scattered in components so only one mode can be themeable.
W631 · Multi-brand = add a brand dimension: each brand supplies its own primitive palette + semantic mapping; product code stays identical. SS: 10 `palettes41` presets = exactly this; formalize as brand token sets.
W632 · Complex systems (brand × theme × density × contrast) are managed as separate token sets composed at build time.
W633 · Tokenize the brand layer (colour, type ramp, radius, spacing, motion feel) globally; let the structural layer (nav patterns, control anatomy) stay platform-native.
W634 · Map semantic roles across systems rather than copying values.
W635 · Design light + dark palettes simultaneously; validate 4.5:1 (text) and 3:1 (UI) per theme in CI.
W636 · Dark-only apps still need a "high contrast" variant — pure-dark + low-chroma is a readability mode, not just a preference.
W637 · Offer a contrast booster toggle (raises fg lightness, lowers chroma) for outdoor/sunlight use — students study in bright rooms.
W638 · Density should be a theme axis too (comfortable/compact) driven by tokens, not a separate stylesheet.
W639 · Radius, shadow, and blur are theme tokens as much as colour — a "sharp" theme and a "soft" theme should be a token swap.
W640 · Per-theme accent-fg must be computed: amber/yellow accents need near-black foreground text, blue/violet need near-white.
W641 · Semantic token names must stay constant across themes; only the primitive they point to changes (`color.action.default → brand.500` light / `brand.300` dark).
W642 · Never ship dark mode via `filter: invert()` or ad-hoc overrides — it breaks images, shadows and brand colour.
W643 · Theme persistence key must be separate from app data (SS: `ss-ui` ✅) and must not be clobbered by a schema migration.
W644 · Test theme switch under load: does the running timer/3D canvas re-render correctly with new tokens?
W645 · Canvas-rendered art doesn't inherit CSS vars — read computed token values into JS and pass them to the renderer. SS: Guru/Skelly palettes must be driven from the same tokens.
W646 · Re-read tokens on theme change (`getComputedStyle(root).getPropertyValue('--brand')`) and push into canvas renderers; don't cache them at boot.
W647 · SVG inline art should use `currentColor` or `var(--token)` in `fill`/`stroke` so it themes automatically. SS: `botFace(mood,hue,...)` hue param should map to tokens.
W648 · Base64-embedded PNG artwork cannot be themed — provide a CSS filter fallback or draw it procedurally.
W649 · Every theme needs its own screenshot pair in the release report — themes regress silently.
W650 · Theme count is a support cost: 10 palettes × 2 contrast modes = 20 combinations to verify. Automate or prune.
W651 · Default theme should be the one you verified hardest; exotic palettes are opt-in.
W652 · Keep the default accent out of the indigo/violet band (AI-default red ocean) — teal/amber/grass differentiate.
W653 · Subject→colour mapping must be stable across palettes (Physics is always "the cool one") or users lose their mental model.
W654 · Reserve red for error/destructive, green for correct/success, amber for warning/pending — in EVERY palette, even when the brand hue is one of those.
W655 · If the brand hue collides with a semantic hue (e.g. red brand), shift the semantic to a distinguishable neighbour and document it.
W656 · Theme switch must not reset scroll, focus, or in-progress input.
W657 · `color-scheme: dark` on `<html>` makes native form controls, scrollbars and the UA canvas match the theme — one line, big win.
W658 · `accent-color` themes checkboxes/radios/progress bars natively.
W659 · Meta `theme-color` should follow the active palette so the browser chrome/status bar matches. SS: manifest + dynamic meta update on palette change.
W660 · Theming maturity ladder: (1) hardcoded → (2) CSS vars → (3) 2-tier semantic tokens → (4) multi-theme via data-attribute → (5) composed brand×mode×density sets with CI contrast gates. SS is at (2)–(3) with 10 ad-hoc presets; target (5).
