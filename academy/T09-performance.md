# T09 · Performance & Rendering — W741–W820

## Core Web Vitals (2026 state)

W741 · The three Core Web Vitals are LCP, INP, CLS — each judged at the **p75** of real page loads in CrUX field data, mobile and desktop assessed separately, over a rolling 28-day window.
W742 · Thresholds: LCP good ≤2.5s, poor >4.0s; INP good ≤200ms, poor >500ms; CLS good ≤0.1, poor >0.25.
W743 · FID was replaced by INP in March 2024 — any guide still talking about FID is stale.
W744 · INP measures the slowest typical delay between a click/tap/keypress and the next painted frame across the WHOLE visit (98th percentile, excluding extreme outliers).
W745 · A page can load fast and still fail INP if its filters, menus or forms respond sluggishly.
W746 · CLS sums unexpected shifts inside the worst session window: shifts grouped while each comes within 1s of the previous, window capped at 5s.
W747 · Only UNEXPECTED shifts count — a shift caused by the user's own click (accordion opening) is excluded.
W748 · LCP measures when the largest image or text block in the viewport finishes rendering.
W749 · Lab proxies: TBT (Total Blocking Time) approximates field INP; Lighthouse CLS covers load only.
W750 · "Lighthouse is green but field INP is poor" — because Lighthouse doesn't click anything. Fix: rank interactions by RUM INP attribution and profile the top three targets.
W751 · "CLS good on load but poor in field" — shifts after load from infinite scroll, late content, lazy components without reserved space.
W752 · Read field data per template, mobile first; read p75 per template and device class, not the mean.

## LCP

W753 · LCP subparts and recommended shares: TTFB ~40%, resource load delay <10%, resource load duration ~40%, element render delay <10%.
W754 · Make the LCP resource discoverable in the HTML — if it's injected by JS or set as a CSS background, the preload scanner can't see it until scripts/styles run.
W755 · NEVER `loading="lazy"` on the LCP element — it always causes unnecessary resource load delay.
W756 · Set `fetchpriority="high"` on the LCP image.
W757 · Keep critical resources on your own origin — a third-party CDN domain costs DNS + TCP + TLS before the first byte.
W758 · Cut render-blocking CSS: inline what the first screen needs, defer the rest.
W759 · Only after discovery/latency are fixed, shrink the bytes (responsive sizes, modern formats).
W760 · Element render delay is usually render-blocking CSS, synchronous `<script>` in head, or heavy hydration stalling the main thread.
W761 · For a single-file app, the LCP element is likely the biggest text block or the embedded hero art — measure which. SS: 1.07 MB of base64 art inline means the HTML itself is the LCP-blocking resource.
W762 · A 1.97 MB HTML document on a slow mobile connection is a real LCP risk: at 1.6 Mbps that's ~10s. Mitigate with cache-first SW (returning users) + gzip/brotli on the host.
W763 · GitHub Pages serves brotli/gzip for HTML — verify `Content-Encoding` on the live URL rather than assuming.
W764 · First-visit cost can be cut by moving rarely-used art out of the critical path (but that breaks single-file/offline — a deliberate trade-off to document).
W765 · Paint the shell before the data: render nav + skeleton immediately, hydrate content after.

## INP

W766 · INP has three phases: input delay (before your handler starts), processing duration (while it runs), presentation delay (until the next frame paints).
W767 · Any task >50ms is a long task; while one runs the browser cannot respond to input.
W768 · Break up long tasks and yield: `scheduler.yield()` in Chromium/Firefox, `setTimeout(0)` fallback (Safari lacks scheduler.yield).
W769 · Do the VISIBLE update first, then defer analytics/storage writes/prefetch to a later task.
W770 · Use the Long Animation Frame (LoAF) API to see which scripts block the main thread during each interaction.
W771 · Presentation delay culprits: huge DOM (>1,500–2,000 nodes) and forced synchronous layout (reading `offsetHeight`/`getBoundingClientRect` right after a style mutation).
W772 · Keep DOM trees lean; apply `content-visibility: auto` + `contain-intrinsic-size` to off-screen sections.
W773 · Debounce expensive search/filter input; virtualize long lists.
W774 · Re-rendering the whole app tree on every keystroke is the classic processing-duration killer — scope updates to the changed subtree. SS: `render(true)` full re-render on every change is exactly this; move to targeted updates for hot paths (timer tick).
W775 · Timer ticks must NOT re-render the page: update only the ring dashoffset, the text nodes, and the title. SS: `live41()` already scopes to `.mini41,#timer` ✅ — keep it that way and never call `render()` from a rAF loop.
W776 · `requestAnimationFrame` for visual ticks; `setTimeout`/`Date.now()` math for the authoritative clock (rAF throttles in background tabs).
W777 · A visible-tab timer must survive background throttling: compute elapsed from timestamps, never accumulate ticks.
W778 · Canvas render loops: skip frames when offscreen (`IntersectionObserver`) or the tab is hidden (`document.hidden`). SS: throttle/offscreen skip already in `guruRaster` ✅.
W779 · Measure software-renderer frame cost (SS: ~42.3 ms/frame @700×834 = ~24fps) and cap the internal resolution on slow devices rather than dropping features.
W780 · Device-tier detection (frame-time sampling in the first second) → pick LOD/resolution once, don't oscillate.

## CLS

W781 · Reserve space for everything that loads late: `width`/`height` attributes or CSS `aspect-ratio` on every image/video.
W782 · Reserve `min-height` for banners, embeds, consent bars; or anchor them `position:fixed` so they never push flow.
W783 · Load fonts without reflow: preload the critical font, metric-match the fallback (`size-adjust`, `ascent-override`), consider `font-display: optional` for body.
W784 · Animate with `transform`, never `top`/`left`/`height` — transform doesn't shift neighbours.
W785 · Insert new content BELOW the viewport, never above existing content.
W786 · Layout shift on hover/selection from font-weight change is a real CLS source — reserve space or don't change weight.
W787 · Skeleton → content swaps must keep the same box dimensions.
W788 · Injecting a bottom nav/notch after first paint shifts everything above it — render it in the initial HTML. SS: `.float41` notch is inserted by JS at boot; measure whether it shifts content.

## Budgets & measurement

W789 · Performance budget = explicit limits on the things that drive the vitals: total JS, image weight per page, third-party requests, or the metrics themselves.
W790 · Reference budgets: JS <200 KB compressed, critical CSS <50 KB, images per page bounded.
W791 · A budget per template: home/article/product each get written LCP/INP/CLS targets, using 2.0s and 150ms as internal margins (stricter than the pass line).
W792 · A gate on new scripts: any new third-party tag/widget/experiment touching the first screen or a key interaction must have its cost measured before shipping.
W793 · Lab checks in CI catch regressions pre-release; field data (CrUX/Search Console) confirms what real visitors experienced.
W794 · Instrument RUM with the attribution build of the `web-vitals` library: send value, rating, template, and the attribution object (LCP element + 4 subparts, INP target + phases, largest shift element).
W795 · In DevTools, throttled-mobile expectations: LCP <2.5s, CLS <0.1, no single interaction >200ms.
W796 · DevTools Performance panel shows live LCP/INP/CLS as you interact.
W797 · Fix the biggest lever first: usually the hero image (LCP), a heavy script (INP), or unsized media (CLS).
W798 · Verify in lab, then confirm in field over the following weeks.
W799 · For an offline-first single-file app, the honest budget is: bytes of HTML, first-render time from cache, and per-frame cost of the two canvas renderers. Track those three numbers every release. SS: `/healthz` already reports bytes+md5 ✅ — add render-ms.
W800 · Record a baseline table in REPORT.md per version so regressions are visible as numbers, not vibes.

## Rendering & main-thread hygiene

W801 · Style/layout/paint/composite is the pipeline; touching layout properties invalidates everything downstream, touching only transform/opacity invalidates nothing above composite.
W802 · Batch DOM reads then DOM writes; interleaving them thrashes layout.
W803 · `documentFragment` / building an HTML string once beats N `appendChild` calls for lists.
W804 · `innerHTML` for a whole list is often faster than per-node construction — but it destroys event listeners and focus; use event delegation instead.
W805 · Event delegation (one listener on a container, `e.target.closest('[data-a]')`) is both faster and survives re-render. SS: already the pattern ✅.
W806 · Avoid `:hover` styles that trigger layout (e.g. changing padding/font-weight); use colour/shadow/transform.
W807 · `backdrop-filter` is expensive — one blurred layer at a time, and never on a scrolling container.
W808 · Large `box-shadow` blurs on big surfaces cost paint; prefer a pre-rendered gradient or a small blur radius.
W809 · `contain: layout paint style` on independent widgets isolates reflow; `content-visibility: auto` skips offscreen work entirely.
W810 · Long lists: render windows of items (virtualization) once >200 rows.
W811 · Debounce/throttle scroll and resize handlers; prefer `IntersectionObserver`/`ResizeObserver` over scroll listeners.
W812 · `ResizeObserver` loop errors ("loop completed with undelivered notifications") come from resizing inside the callback — defer the write with rAF.
W813 · Web Workers for heavy computation (parsing a big question bank, computing spaced-repetition schedules) keep the main thread free — but a worker can't touch the DOM.
W814 · For a single-file app a Worker needs a Blob URL from an inline string — doable and offline-safe.
W815 · `requestIdleCallback` (with timeout) for non-urgent work like analytics/schedule recomputation.
W816 · Memory: revoke Blob URLs, clear intervals/timeouts on route change, and remove listeners on nodes you discard — long sessions leak otherwise.
W817 · A study session runs for hours: leak-free rAF loops and bounded arrays (cap history, cap log) are correctness issues, not optimizations.
W818 · Storage writes are synchronous-ish on the main thread (localStorage) — batch/debounce them (e.g. write at most once per second, and on `visibilitychange`).
W819 · `localStorage` quota is ~5 MB per origin; a growing question bank + session history must be measured and pruned. SS: `StudySaathi.v1` + `paperBank.1` — log their byte size in the report.
W820 · Performance review question set: p75 LCP/INP/CLS known? long tasks <50ms? timer tick scoped? DOM node count? bytes vs budget? storage size? leaks over a 2-hour session?
