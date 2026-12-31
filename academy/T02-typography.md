# T02 · Typography — W101–W190

## Scale & ratio

W101 · Type scale = base × ratio^n, not a hand-picked list. `size(n) = 16 × 1.25^n` → 16/20/25/31/39/49. SS: v43 me `--fs-*` tokens isi se generate.
W102 · Ratio guide: 1.067 minor second (dense data UI), 1.125 major second (long-form), 1.200 minor third (most UI apps), 1.250 major third (clear hierarchy/marketing), 1.333 perfect fourth (display/hero), 1.500 perfect fifth (dramatic, sparingly).
W103 · Product/app UI = fixed rem scale with tighter 1.125–1.2 ratio; no major app design system uses fluid type in product UI. SS: hamara app = product UI → 1.2 fixed.
W104 · Marketing/brand surfaces = fluid `clamp()` headings with ≥1.25 ratio. SS: sirf intro splash + 404 page par fluid allowed.
W105 · Six steps covers almost any interface (caption, body, lead, 3 headings); dense app UI may need 8–9. SS: current ~14 ad-hoc sizes → 8 tak lao.
W106 · "Too many sizes too close together" is the classic failure: 14/15/16/18px = muddy hierarchy. Use fewer sizes with more contrast.
W107 · Within ONE view use max 4 steps of the scale — that's the number of type roles a view has: title, body, label, metadata.
W108 · Round generated sizes to whole or half pixels to avoid blurry rendering.
W109 · The exact numbers matter less than the principle: every size relates to every other size.
W110 · Bound the fluid range: max ≤ ~2.5× min, else browser zoom/reflow breaks and large viewports shout.
W111 · Names tied to purpose (`display`, `heading-lg`, `body`, `caption`) survive redesigns; `heading-1..6` tells a dev nothing.
W112 · Store the scale as tokens so it is *enforced*, not remembered.

## Base size & minimums

W113 · 16px / 1rem is the practical floor for body text on screens. Smaller reads as fine print, which people skip.
W114 · 14px acceptable only for secondary UI (labels, captions, metadata), used sparingly.
W115 · Below 14px: do not use — fails WCAG normal-text contrast expectations and hurts on mobile.
W116 · Hints, metadata, captions and HUD labels are *read*, so they default to 16px like body; build hierarchy with weight/colour/space first and go down the scale only when those are spent.
W117 · Use rem/em, never px, for font-size — px ignores the user's browser font-size setting. SS: index.html me abhi px literals hain; yeh accessibility bug hai.
W118 · WCAG 1.4.4 Resize text: text resizable to 200% without assistive tech, no loss of content/function. SS: 200% zoom test gate me add.
W119 · WCAG 1.4.12 Text spacing: layout must not break at line-height 1.5, paragraph spacing 2× font-size, letter-spacing 0.12em, word-spacing 0.16em → avoid fixed-height text containers. SS: `.mini41` pills + fixed-height rows check.
W120 · A user who set 20px default font should get a proportionally larger whole scale — that only happens with rem.

## Line-height (leading)

W121 · Body line-height 1.4–1.7; never below 1.4 for multi-line copy; 1.3 is the absolute hard floor.
W122 · Leading scales inversely with size: headings tighten to 1.1–1.25 as size grows, or lines stop reading as one unit.
W123 · Leading scales with measure: ~45ch → 1.4; 55–66ch → 1.5; ~75ch → 1.6–1.7.
W124 · Tight leading cramps; loose leading breaks the line into stripes.
W125 · If body text feels hard to read, fix the cause: widen leading OR narrow measure — don't just shrink the font. The three move together.
W126 · Make line-height the base unit for ALL vertical spacing: 16px body × 1.5 = 24px → margins/gaps in multiples of 24px.
W127 · Design with headroom for user override to 1.5 line-height (WCAG 1.4.12).
W128 · Unitless line-height (`line-height:1.5`) not `1.5em`/px so it inherits correctly per element size.

## Measure (line length)

W129 · Body measure 45–75 characters per line (~66 classic ideal; 500–700px).
W130 · Set measure with `max-width: 65ch` — ch is font-relative so it stays correct if the typeface changes.
W131 · Too long → eye loses place returning to next line; too short → choppy ping-pong + distracting rags.
W132 · Scale container width and font-size together so effective measure stays in band at every viewport. SS: tablet 1180px wide layout me text column cap karo.
W133 · Left-align body copy; reserve centering for short headings and 1–2 line blocks.
W134 · Never fully justify body copy without hyphenation → "rivers of white".
W135 · Ragged-right is correct for LTR reading rhythm; forced even edges cost readability.

## Hierarchy levers

W136 · Four hierarchy levers: size, weight, colour, space. Space and grouping often do more than size ever will.
W137 · Never build hierarchy from size alone — combine size + weight + colour + space.
W138 · "If every element is emphasized, nothing is." Cap emphasis per view.
W139 · Weight roles fixed and few: 3–4 weights max (Regular body, Medium labels, Semibold/Bold headings). Same role = same weight everywhere.
W140 · Load only the weights you use — every weight is bytes. SS: 10 @font-face × weights = size risk (1.97 MB file).
W141 · Generous whitespace around a heading makes it feel more significant than a larger but cramped one.
W142 · Muted colour demotes secondary text; full-contrast advances primary — but muted must still pass 4.5:1.
W143 · Ingress/lead text = body step +1, slightly bolder or higher line-height; bridges heading and body.
W144 · Heading = scale step +3 to +5 relative to body.
W145 · No skipped heading levels (h1→h3) — screen reader outline breaks (WCAG 1.3.1/2.4.6).
W146 · One h1 per view; section headings nest properly. SS: page switch par h1 update hota hai — verify.
W147 · Uppercase small labels need +0.04–0.08em letter-spacing to stay legible; large display type often needs negative tracking (-0.01 to -0.03em).
W148 · Tabular numerals (`font-variant-numeric: tabular-nums`) for any column of figures, timers, IDs, timestamps. SS: timer digits jump karte hain — yahi fix.
W149 · `font-feature-settings` for oldstyle/slashes only when the design demands; default lining numerals for UI.
W150 · Numeric-heavy UI: `font-variant-numeric: tabular-nums slashed-zero` for codes.

## Pairing & families

W151 · One or two families is plenty: a display face for headings + a workhorse for body, OR a single family with a weight range.
W152 · Safest system = ONE typeface in multiple weights.
W153 · You usually don't need a second font — one family in committed weights beats a timid display+body pair. Add a second only for genuine contrast.
W154 · Pair by contrast on multiple axes: serif+sans (structure), geometric+humanist (personality), condensed display + wide body (proportion).
W155 · Never pair two similar-but-not-identical fonts (two geometric sans) — tension without hierarchy.
W156 · Match the mood: geometric sans + humanist serif can clash if personalities pull different directions.
W157 · A third family is usually monospace for code — reads functional, not decorative.
W158 · 2026 pragmatic answer: custom display face for headings where character matters + system stack for body where speed matters. SS: Ethnocentric/Orbitron display + Poppins/Inter body = correct shape.
W159 · Check x-height and character width compatibility when pairing; mismatched x-heights need size compensation.
W160 · Devanagari/Hindi text needs its own family with proper matra rendering (PoppinsHindi) — don't let a Latin face fallback eat conjuncts. SS: `ss-lang` Hindi mode par font stack switch.

## Font loading & performance

W161 · `font-display: swap` prevents invisible text (FOIT) — brief fallback flash beats blocked text. SS: embedded base64 fonts me swap irrelevant, but fallback stack must be right.
W162 · Pick a fallback with similar x-height/width so the swap is barely noticeable; use `size-adjust`, `ascent-override`, `descent-override`, `line-gap-override` descriptors to metric-match.
W163 · Metric-matched fallback = the single best CLS fix for fonts. SS: 1.97 MB file me fonts late parse hote hain → shift risk.
W164 · Preload the critical font file; for body consider `font-display: optional` (browser decides, no swap at all on slow nets).
W165 · Subset web fonts to the weights + glyph ranges you use (Latin + Devanagari subsets separately).
W166 · Embedded base64 fonts cost ~33% over binary (base64 overhead) and block HTML parse until downloaded. SS: 2 fonts embed = acceptable for offline; a 6th would not be.
W167 · Every web font is a download — weigh performance before adding a family.
W168 · `document.fonts` (FontFaceSet) API: `loadingdone`/`loadingerror` events + `Array.from(document.fonts)` to detect whether a family actually loaded. SS: `reportType43()` isi par hai — maine jsdom guard lagaya (W838).
W169 · Feature-detect `document.fonts` — undefined in old WebViews/jsdom; guard with `?.`. SS: v42 boot crash yahi tha.
W170 · Report the *effective* font to the user when a display face falls back ("Orbitron (offline fallback)") — honesty beats silent degradation. SS: `#activeType43` already does this ✅.

## Fluid type & responsive

W171 · `clamp(min, preferred, max)` with a rem term in the middle: `clamp(2rem, 1.5rem + 2vw, 3.5rem)` — rem term keeps user zoom working (vw alone breaks accessibility).
W172 · Relative sizing does not scale linearly: large elements must shrink FASTER than small ones on small screens (72px hero → 36px floor; 16px body stays 16px).
W173 · The floor (body, labels) stays stable — readability has a hard minimum. The ceiling gives way.
W174 · Compress the scale on small viewports by *tightening the ratio*, not by overriding individual sizes — hierarchy stays internally coherent.
W175 · Wider ratio on desktop (more drama), tighter on mobile (more restraint). Base stays the same.
W176 · Breakpoint-based fluid type jumps visibly at each breakpoint; clamp() scales continuously.
W177 · Container queries (`@container`) let a component adapt to its container width, not the viewport — right tool for a card reused in sidebar vs full-width. SS: bnav mini pill vs Focus studio card.
W178 · Test type at 320px (WCAG reflow width) and at 200% zoom.
W179 · Never let a fixed grid squash type; restack it.
W180 · Display type on mobile: reduce tracking slightly and increase line-height marginally (small screens need more air).

## Copy & rendering details

W181 · Label buttons with a verb describing the outcome ("Create project" not "Submit"). SS: Hinglish equivalent — "Session shuru karo" not "OK".
W182 · Sentence case for UI labels; Title Case only for major headings/brand; ALL CAPS only for short labels with tracking.
W183 · Avoid orphan/widow single words on the last line of a heading — `text-wrap: balance` for headings, `text-wrap: pretty` for paragraphs.
W184 · `text-wrap: balance` is a one-line fix for uneven heading wraps (Chrome/Safari 2023+). SS: Focus Studio heading.
W185 · Hyphenation off for UI, optional for long-form reading columns (`hyphens: auto` with `lang` set correctly).
W186 · Set `lang="hi"` on Hindi copy so screen readers pick the right voice and shaping. SS: Hinglish mix → per-node lang attributes where Hindi-dominant.
W187 · Numbers in copy: use tabular alignment in tables/timers, but proportional in prose.
W188 · Use real typographic characters (— ’ “ ”) not doubled hyphens/straight quotes in long-form content.
W189 · Emoji are not typography and not icons — they render differently per platform and break visual consistency. SS: W37 emoji sweep already done ✅ (matches iconography rule W713).
W190 · Reading-comfort target for study content: 16–18px body, 1.6 line-height, 65ch measure, left-aligned, high-contrast (AAA where feasible) — a student reads this for hours. SS: Notes/Reference tab ko yeh treatment do.
