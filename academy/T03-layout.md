# T03 · Layout & Composition — W191–W280

## Spacing rhythm

W191 · Pick ONE base unit and derive everything: 4px (finer control, dense UI) or 8px (enforces calm, marketing). SS: app = dense tool UI → 4px base, 8px rhythm.
W192 · Build a constrained scale (4, 8, 12, 16, 24, 32, 48, 64, 96) rather than freehand values.
W193 · The single most important spacing rule: vary spacing by RELATIONSHIP, not uniformly.
W194 · Space within a group = tight; between groups = generous; between sections = large.
W195 · One uniform gap everywhere is a primary tell of unconsidered layout. SS: `gap:12px` everywhere pattern check.
W196 · Proximity (Gestalt) made literal in pixels: related elements (label+input, heading+paragraph, icon+text) move closer; unrelated move apart.
W197 · Refactoring UI heuristic: start with MORE whitespace than feels necessary, then remove until right — never the reverse.
W198 · Macro whitespace (between sections, around page) sets the calm; micro whitespace (line-height, control padding, gaps inside a group) sets legibility.
W199 · Cramped-by-default is a slop tell; so is uniform whitespace with no rhythm.
W200 · Premium/editorial positioning leans on vast whitespace + large type; dense tools spend it carefully.
W201 · Density must fit the job: dashboards/pro tools tolerate high density (small steps, tight rows, many elements) because power users scan and compare.
W202 · Marketing pages want air: few elements per view, large type, generous space. Mismatched density is itself a defect.
W203 · Use surface colour and dividers to create zones in dense layouts rather than more borders.
W204 · Pick a density for the page and keep it — don't mix loose and tight rows in one view.
W205 · Vertical spacing should be multiples of the body line-box (16×1.5 = 24) for baseline coherence.
W206 · Margins/padding/gaps that echo type steps give the layout an underlying grid you feel but don't see.
W207 · Padding inside a control scales with its height: ~0.5× font-size vertical, ~0.75–1× horizontal.
W208 · Optical spacing beats mathematical spacing: round icons need slightly more padding than square ones to look equal.
W209 · Group related controls with a shared surface OR tighter gap — not both (double-encoding wastes space).
W210 · Section separation: prefer whitespace over dividers; dividers over borders; borders over nested cards.

## Grids

W211 · 12-column grid is the workhorse because 12 divides into halves, thirds, quarters, sixths.
W212 · Primary content spans 6–8 columns, secondary 3–4.
W213 · Establish a max content width + consistent gutters, then compose within them.
W214 · Bento grids (modular blocks of varying size) suit genuinely diverse content — Gestalt proximity+similarity make uneven blocks read as one organized whole, and they restack cleanly on mobile.
W215 · Caution: bento-everything is itself a 2025–26 tell. Use it when content varies in size/importance, not as the default container for three equal features.
W216 · Modular/Swiss grids treat the grid as visible structure: columns, baseline rhythm, alignment ARE the design.
W217 · CSS Grid for 2-D layout (page/section), Flexbox for 1-D (rows of chips, button groups). Don't fight either.
W218 · `grid-template-areas` with named regions makes responsive restacking a 3-line change instead of a rewrite. SS: tablet/phone layouts.
W219 · `minmax(0, 1fr)` prevents grid blowout from long content; bare `1fr` has an implicit `min-width:auto`. SS: long task labels breaking columns.
W220 · `repeat(auto-fit, minmax(220px, 1fr))` = responsive card grid with zero media queries.
W221 · Subgrid aligns nested card internals to the parent grid — use when cards must line up internally.
W222 · Never let a fixed three-column grid simply squash on mobile; restack it.
W223 · Full-bleed inside a contained grid: `margin-inline: calc(50% - 50vw)` or a named bleed column.
W224 · Container queries for components reused at different widths; media queries for page-level structure.
W225 · A faint blueprint/background grid at low opacity reads as structure (Vercel move) — but only if it supports a canvas/measurement task, else it's texture slop.

## Composition & scanning

W226 · Symmetry is safe and static; intentional asymmetry creates energy and directs the eye.
W227 · At least one intentional, brief-specific layout move per page so the composition isn't the default template.
W228 · State the move before building ("asymmetric two-column with the visual bleeding off the right edge").
W229 · F-pattern for text-heavy pages: users read the top line, scan down the left edge, dip right occasionally → most important words at the start of headings, left-align body.
W230 · Z-pattern for sparse visual pages: top-left brand, top-right action, diagonal to value prop, primary CTA bottom-right.
W231 · Most critical content goes top-left; the primary CTA sits along the natural scan path.
W232 · On dashboards the most important metric goes top-left and layout follows the decision the view supports. SS: Home me aaj ka streak/session top-left.
W233 · Editorial devices: real columns, pull quotes, rules instead of cards, drop caps, strong measure.
W234 · Whitespace is not empty — it's the primary signal of quality and confidence (Stripe/Linear/Vercel shared principle: take spacing that already feels generous, then add more).
W235 · Composition slop tells: hero + three equal feature cards as the only structure; everything centered in a max-width container; identical same-sized card grid for everything.
W236 · Nested cards (cards inside cards inside cards) are a slop tell. SS: settings groups me card-in-card check.
W237 · Centered long-form body text is a slop tell — reserve centering for short headings and 1–2 line blocks.
W238 · Transpose a single named move from an inspiration source; never clone the page.
W239 · Named layout moves worth transposing: Linear (disciplined block grid, one accent on active state), Apple (alternation of full-bleed and contained sections), Stripe (product-in-the-hero, single accent over near-monochrome), Mercury (air-as-confidence pacing).
W240 · Visual weight balance: a small saturated element balances a large muted one. Use this instead of symmetry.

## Responsive strategy

W241 · Decide mobile-first vs desktop-first by audience and primary device. Consumer/content = mobile-first (design the small screen as the real product).
W242 · Dense pro tools/dashboards = desktop-first, then decide what to drop or restack for mobile.
W243 · Use a small set of breakpoints tied to CONTENT, not device names.
W244 · Prefer fluid type/space + container queries to reduce breakpoint count.
W245 · Touch targets ≥24px minimum (WCAG 2.5.8), 44px ideal (2.5.5 AAA) on touch layouts. SS: tablet rail 72px width = correct scale.
W246 · Test at 200% zoom and the narrowest realistic width (320px reflow, WCAG 1.4.10).
W247 · 1.4.10 Reflow: content works at 320 CSS px without horizontal scrolling (2D content).
W248 · Tablet = not just "bigger phone": two-column master/detail, persistent icon rail, hover-capable pointer, keyboard shortcuts. SS: v41 rail is right; master/detail for Practice is next.
W249 · `@media (hover: hover)` to gate hover-only affordances; touch devices fire phantom hover otherwise.
W250 · `@media (pointer: coarse)` to scale targets/padding up for fingers.
W251 · Orientation change must not lose state or scroll position. SS: Focus Studio timer survives rotate? verify.
W252 · Safe-area insets (`env(safe-area-inset-*)`) for notch/home-indicator devices — padding-bottom on the bottom nav. SS: bnav notch par yeh zaroori hai.
W253 · `100dvh` (dynamic viewport height) not `100vh` for full-screen mobile layouts — vh includes browser chrome. SS: zen mode fullscreen.
W254 · Reserve space for anything that arrives late (banners, toasts, install prompt) or accept it as an overlay (`position:fixed`) rather than pushing flow.
W255 · Sticky headers/footers must not completely hide the focused element (WCAG 2.4.11 Focus Not Obscured). SS: bnav + focus par `scroll-margin-bottom`.
W256 · `scroll-margin`/`scroll-padding` on sections = the cheap fix for focus/anchor obscured by sticky bars.
W257 · Sidebar for many sections/nested areas; topbar for shallow IA and marketing; breadcrumbs for deep hierarchies.
W258 · Bottom nav for thumb-reach on phones (max 5 items), rail for tablets/desktop.
W259 · Reachability: primary actions in the bottom third on phones — the top third requires a grip change.
W260 · Content-first ordering in DOM must match visual order (accessibility + tab order).

## Layout mechanics that bite

W261 · Always declare intrinsic size on media: `width`/`height` attributes or CSS `aspect-ratio` so the browser reserves the box → biggest single CLS fix.
W262 · Reserve `min-height` on containers whose content loads late (skeletons, empty→filled states).
W263 · Animate `transform`, never `top`/`left`/`height`/`margin` — transform doesn't shift neighbours.
W264 · Forced synchronous layout: reading `offsetHeight`/`getBoundingClientRect` right after a style mutation stalls layout. Batch reads, then writes.
W265 · Keep DOM lean: >1,500–2,000 nodes degrades presentation delay (INP). SS: 1.97 MB file, big DOM — measure node count.
W266 · `content-visibility: auto` + `contain-intrinsic-size` on off-screen sections cuts layout/paint cost.
W267 · `contain: layout paint style` on self-contained widgets isolates reflow. SS: Skelly stage, Guru canvas.
W268 · `will-change: transform` only on elements about to animate, and remove after — permanent will-change eats memory.
W269 · Avoid `overflow:hidden` clipping focus rings; use `outline` (follows geometry) or padded containers.
W270 · `position: sticky` needs a non-overflow-clipped ancestor to work — classic "sticky doesn't stick" bug.
W271 · Flexbox `gap` > margins between children (no margin-collapse surprises, works both axes).
W272 · `flex: 1 1 0` (not `flex:1 1 auto`) for equal columns that can shrink below content size.
W273 · `min-width: 0` on flex children containing text, else long words blow out the row.
W274 · Aspect-ratio boxes for canvases/images keep layout stable before the asset renders.
W275 · Z-index needs a documented scale (e.g. 10 dropdown, 20 sticky, 30 overlay, 40 modal, 50 toast) — ad-hoc 9999 is a defect.
W276 · Stacking contexts: `transform`, `opacity<1`, `filter`, `will-change` each create one — a child's z-index can't escape it.
W277 · Backdrop-filter creates a stacking context AND is expensive; limit to one layer at a time. SS: `dialog::backdrop` blur already — don't add more.
W278 · Print styles: study app content (notes, formulas, solved doubts) should print legibly — `@media print` with black-on-white and no nav.
W279 · Landscape phone: split into two panes rather than stretching one column.
W280 · Layout review question set: Does spacing vary by relationship? Is there one primary action per view? Does it restack (not squash)? Does it survive 200% zoom, 320px, and rotation? Is the most important thing top-left/thumb-reach?
