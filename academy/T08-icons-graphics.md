# T08 · Iconography & Graphics Craft — W661–W740

## Icon system fundamentals

W661 · Icons are a system, not a grab bag — inconsistent stroke weights, mixed grids and default starter-kit sets are quiet but reliable quality tells.
W662 · Design/choose icons on ONE grid and never mix: 24×24 with 2px stroke is the common standard (Lucide, Tabler, Material); 16×16 grids (Phosphor) survive small sizes better.
W663 · Define a live area inside the canvas with consistent padding (24×24 canvas with 2px padding = 20×20 live area) so icons share visual size even when shapes differ.
W664 · All icons share canvas, padding and stroke, or they will not sit together.
W665 · Pick ONE stroke width and hold it across the set (2px on a 24px grid is typical).
W666 · Decide stroke-scaling policy: mathematically scaled with size (Lucide default), visually constant via an option, or hand-drawn per weight (Phosphor's six individually optimized weights).
W667 · Standardize line caps and joins: round caps/joins read softer and friendlier; butt caps + miter joins read technical and precise.
W668 · Stroke width + cap/join consistency, applied everywhere, is most of what makes a set feel like one voice.
W669 · Icon corner radius is a brand signal: 0px reads technical/industrial, 2–4px friendly/contemporary, large radii playful/soft.
W670 · Match icon radius to the component radius token — sharp icons in a soft-radius UI is subtly wrong.
W671 · Optical balance: mathematical equality ≠ visual equality. A circle at the same bounding box as a square looks smaller, so draw it slightly larger.
W672 · Use the squint test: blur your eyes; misweighted icons jump out.
W673 · Every icon should carry the same optical weight so UI emphasis comes from colour/context, never from an accidentally heavier icon.
W674 · Snap icon coordinates to whole pixels; offset by 0.5px when a 1px/odd stroke would straddle a pixel boundary and blur.
W675 · Test icons at the real rendered sizes, not zoomed in.
W676 · Decide the primary style: outline is the contemporary default; filled reads bolder and works for active/selected states — common pattern is outline by default, filled for the selected nav item.
W677 · Don't scale a 16px-designed icon up to 48px and expect it to hold — redraw a simplified/more detailed version per size band (small/default/large), as with type.
W678 · Optical-size axes (Material Symbols) automate per-size redrawing.
W679 · Icon-only interactive elements need `aria-label`; decorative icons beside a text label get `aria-hidden`.
W680 · Icons that carry meaning alone (status indicators) must also encode that meaning in text or shape, never colour alone.
W681 · Icon-bearing targets must meet the minimum target size (24px, ideally 44px).
W682 · Icon system slop tells: mixed stroke widths/grids; the unmodified shadcn/Tailwind default set defining the whole look; icons scaled far beyond their design size; emojis standing in for a real icon system; radius mismatch with the token set; icon-only buttons with no accessible name.
W683 · Emojis as icons are a defect: they render differently per platform, break visual weight, can't be themed, and read as amateur. SS: v41 W37 emoji sweep = correct call ✅.
W684 · Excellent sets become tells purely through ubiquity (Lucide = shadcn default, Heroicons = Tailwind team) — quality isn't the issue, being the statistical median of generated UI is.
W685 · Cheapest differentiation ladder: (1) switch to a distinctive set matching brand voice, (2) adjust stroke width + corner radius to your tokens (1.5px or 2.5px instantly looks less default than 2px), (3) draw only the handful of brand-critical icons custom, (4) commit rigorously to one weight/style.
W686 · Normalize stroke and grid across any mixed sources before shipping.
W687 · Inspiration for voice: Phosphor (six hand-drawn weights + duotone, friendly geometry, designed at 16px), Tabler (thousands on a strict 24/2 grid), Material Symbols (variable optical size/weight/grade), Iconoir & Hugeicons (distinct hands), Lucide/Heroicons (clean but default — customize rather than ship unmodified).
W688 · Transpose the IDEA (one family carrying state through weight rather than swapping sets), not the icons.
W689 · The icon-tile-above-heading feature card as the universal content shape is a layout tell as much as an icon one — vary feature presentation.
W690 · Build the icon set as an inline SVG sprite with `<symbol>` + `<use>` for a single-file app: one copy of each path, themeable via currentColor, zero extra requests. SS: `robotGlyph()` already generates inline SVG ✅ — formalize into a sprite registry.

## SVG craft

W691 · Inline SVG inherits `currentColor` for fill/stroke — use it so icons theme automatically.
W692 · Set `fill="none"` + `stroke="currentColor"` + `stroke-width` on the root `<svg>` and let children inherit.
W693 · `stroke-linecap="round"` / `stroke-linejoin="round"` set once at root.
W694 · `viewBox` must match the design grid (0 0 24 24); width/height in CSS, not attributes, so sizes come from tokens.
W695 · `vector-effect="non-scaling-stroke"` keeps stroke width constant when the icon is scaled — the CSS-only way to get "visually constant stroke".
W696 · `aria-hidden="true"` + `focusable="false"` on decorative SVG (old IE/Edge focus bug).
W697 · `role="img"` + `<title>`/`aria-label` on meaningful standalone SVG.
W698 · Optimise paths: SVGO-style precision reduction (2–3 decimals), remove metadata/editor cruft, convert strokes to paths only when necessary (it breaks `non-scaling-stroke`).
W699 · Path data size matters in a single-file app: a 30-face bot system at ~400 bytes/face = 12 KB. Audit and simplify.
W700 · Reuse geometry with `<defs>`/`<use>` for repeated sub-shapes (e.g. eyes, crystals, staff segments).
W701 · Animate SVG with transform/opacity on groups, not by mutating `d` (unless you need morphing, then use matched point counts).
W702 · SVG `stroke-dasharray`/`stroke-dashoffset` is the right primitive for ring progress — animate dashoffset linearly. SS: `#elapsed41` ✅.
W703 · For ring progress, set `pathLength="100"` so dashoffset math is percentage-based regardless of radius. SS: `ring.style.strokeDashoffset = 100*(1-fraction)` already assumes this — verify `pathLength` attribute exists.
W704 · Round line caps on progress rings overshoot visually at 100% — use butt caps or compensate.
W705 · Filters (blur/glow) in SVG are expensive on low-end GPUs; prefer a CSS `box-shadow`/`drop-shadow` on the container or a pre-rendered gradient.
W706 · `shape-rendering="geometricPrecision"` for smooth curves; `crispEdges` for pixel-aligned 1px art.

## Raster, illustration & imagery

W707 · Imagery slop tells: stock people-pointing-at-laptops, gradient blobs, floating orbs, glossy isometric tech illustration, corporate-Memphis/Alegria figures, raw default text-to-image renders.
W708 · Real product visuals where they belong — for a study app that means diagrams, the robot characters, charts, and actual content, not abstract decoration.
W709 · Third-party photography must be regraded to the palette (colour-temperature + contrast match) and text-over-image contrast guaranteed with a scrim.
W710 · Texture or a deliberate graphic device where flat colour would read as empty; no repeating-gradient-stripe surface decoration.
W711 · No decorative glassmorphism (blur/glass/glow used for looks rather than to solve layering).
W712 · No hand-coded SVG mascot standing in for real art — if you have real art, use it. SS: Guru/Skelly ARE real commissioned-style art ✅; keep them, don't replace with primitives.
W713 · PNG artwork embedded as base64 costs ~33% over binary and can't be themed — cap total embedded art. SS: 148 KB + 652 KB = ~1.07 MB of the 1.97 MB file is art. That's the size budget's biggest line item.
W714 · Compress/optimize raster art (pngquant/oxipng-class quantization, or WebP/AVIF with a fallback) before embedding — 652 KB for a 724×768 PNG suggests headroom.
W715 · Serve art at the sizes actually used; a 724×768 source displayed at 362×384 is 4× the needed bytes.
W716 · Provide intrinsic `width`/`height` (or aspect-ratio) for every raster element to avoid CLS.
W717 · Illustration style must be consistent across characters: same line weight, same palette logic, same lighting direction, same level of detail.
W718 · Character design law: define the fixed elements once (SS: Skelly's open cowl hood + magenta diamond lining, skull sockets, ribcage + copper brooch, belt hex buckle, split skirt, pauldrons, LEFT palm crystals 1+3, RIGHT segmented staff, ground spikes) and never re-derive them per version — that's how a mascot stays recognizable.
W719 · Rejected variants must be written down (SS: closed-cone gown REJECTED) so the same mistake isn't re-proposed.
W720 · Expressive character poses need an emotion→pose map (mood book) so every mood has a designed silhouette, not a random one. SS: `skBook` mood book ✅.
W721 · Silhouette test: a good character reads from its silhouette alone at 32px.
W722 · Turntable consistency: 3D-rendered characters need the same camera height, focal length, and lighting across all angles/moods.
W723 · LOD (level of detail) for software renderers: drop detail by distance/size — SS `guruRaster` LOD 0.34/0.64/0.89 ✅.
W724 · Colour-count discipline in illustration: limited palette (5–7 colours) reads as designed; 30 colours reads as noise.
W725 · Rim light / edge highlight separates a dark character from a dark background — essential in a dark UI.
W726 · Ground shadow or contact shading anchors a floating character; without it the art reads as a sticker.
W727 · Export art with transparency and no baked background so it themes.
W728 · Keep a master source (SVG/PSD) outside the single file; the app carries only the optimized export.

## Data graphics & charts

W729 · Charts must not rely on colour alone — the data is also available as text (1.4.1 + 1.4.11).
W730 · Chart series need ≥3:1 against adjacent colours in the meaningful parts; keep ≥20% luminance gap between adjacent series.
W731 · Direct labelling (label at the line/bar) beats a legend — legends force eye-travel.
W732 · Gridlines recede (5–10% white in dark), data stands forward; remove chart junk.
W733 · Start bar charts at zero; line charts may truncate but must label the axis honestly.
W734 · Use the right mark: bars for comparison, lines for trend over time, dots for distribution, single big number for a KPI.
W735 · Sparklines need a start/end dot and a value label to be readable at 40px height.
W736 · Progress rings need a numeric readout (colour/arc alone is not accessible and is imprecise).
W737 · Heatmaps (streak calendars) = single-hue lightness ramp with an explicit legend for the low/high ends.
W738 · Animate chart entry once, briefly (≤400ms), never on every re-render.
W739 · Canvas charts need an accessible fallback (a visually-hidden table or `aria-label` summary).
W740 · Graphics review question set: one grid/one stroke/one radius? icons at real size? emoji-free? art optimized and sized to display? charts labelled directly and colour-independent? raster bytes justified in the single-file budget?
