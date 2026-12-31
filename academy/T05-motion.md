# T05 · Motion Design — W401–W500

## Durations

W401 · Keep UI animation under 300ms as the rule for ordinary interface feedback; faster animations improve perceived performance.
W402 · Duration table: tooltip/micro-feedback 80–120ms; button/toggle 120–180ms; icon transition 150–250ms; card enter/exit 200–350ms; modal/dialog 300–400ms; page transition 400–600ms; dramatic reveal 600–1200ms; ambient 2000–20000ms.
W403 · Never exceed 700ms for a single animation unless illustrative or strongly front-loaded (travel over early, remainder is a settle).
W404 · A 180ms dropdown feels more responsive than a 400ms one.
W405 · Duration scales with element size/travel: small (icons, badges, checks) 100–150ms; medium (cards, buttons, chips) 200–300ms; large (modals, drawers, page transitions) 300–500ms; full-screen 400–700ms.
W406 · Distance-duration scaling: 50px=0.8×, 100px=1.0×, 200px=1.3×, 300px=1.5×, 400px=1.6×, full screen=1.8–2.0×.
W407 · Enter = base (100%); exit = 65–75% of entrance (dismiss fast).
W408 · Entrances 30–50% longer than exits when you want them noticed; exits always faster than entrances in utility UI.
W409 · Build a token scale (3 durations: quick/standard/slow) and pull from it rather than picking ad-hoc milliseconds. SS: `--duration-instant:100ms; fast:150ms; normal:200ms; slow:300ms; sheet:500ms`.
W410 · MD3 duration ramp reference: short1 50ms (ripple/state layer), short2 100ms (switch), short3 150ms (selection), short4 200ms (entering small), medium1 250ms (standard), medium2 300ms (shared axis), medium3 350ms (shape change), medium4 400ms (full-screen), long1-4 450–700ms (choreography).
W411 · Remove animations entirely for interactions used 10+ times a day.
W412 · Long-and-front-loaded is the ONE deliberate exception to the 300ms rule: singular arrivals (modal/sheet entering, marketing reveal) where the settle is the payoff.
W413 · At high retrigger frequency a long tail buys nothing and costs responsiveness.
W414 · Interactive latency budget: hover <100ms, press/tap <150ms, release/settle 200–300ms, error shake 300–400ms (2–3 oscillations), long press 500–800ms, drag start <50ms.
W415 · Personality presets: Playful 150/250/400ms; Premium 350/500/800ms; Corporate 200/300/450ms; Energetic 100/180/300ms. SS: study app = Corporate-to-Playful; pick ONE and hold it.

## Easing

W416 · Enter → ease-out (fast start, gentle landing). Exit → ease-in. On-screen move → ease-in-out. Looping ambient → sine-based ease-in-out. Rotation/progress → linear.
W417 · NEVER linear for spatial movement — linear is only for spinners, progress bars, and opacity-only crossfades.
W418 · Never use ease-in for something the user is waiting on — it speeds up at the end and feels laggy.
W419 · Signature easing: ONE curve for 80% of animations; author a one-off curve only for the few deliberately splashy moments where the curve is the point.
W420 · Production curves worth knowing: MD3 standard `(0.2,0,0,1)`, MD3 emphasized `(0.05,0.7,0.1,1)`, MD3 accelerate `(0.3,0,1,1)`, MD3 decelerate `(0,0,0,1)`, Apple HIG `(0.25,0.1,0.25,1)`, Carbon standard `(0.2,0,0.38,0.9)`.
W421 · Useful authored curves: strong ease-out `cubic-bezier(0.23,1,0.32,1)`, strong ease-in-out `cubic-bezier(0.77,0,0.175,1)`, iOS-like sheet `cubic-bezier(0.32,0.72,0,1)`.
W422 · Weak browser keywords (`ease`, `ease-in-out`) look generic; custom cubic-bezier gives character.
W423 · Spring approximations: playful `cubic-bezier(0.34,1.56,0.64,1)`; Apple-style damping ratio 0.7–0.85, stiffness 200–400.
W424 · Spring parameter feel map: very stiff 400+/damp 25–30; standard 250–350/18–24; bouncy 150–250/10–15; very bouncy 100–200/5–10; gentle 100–150/20–25. Damping <1 oscillates, 1.0 fastest no-oscillation, >1 slow settle.
W425 · Springs are interruptible and are the modern mobile default (iOS springs, M3 Expressive physics) — gesture-driven motion must track the finger 1:1 and be interruptible mid-flight.
W426 · Overshoot budget by context: success 5–10%, error 0%, feedback 2–5%, celebration 15–25%, premium 0%.
W427 · Playful archetype = ease-out-back with 10–20% overshoot; Premium = `(0.4,0,0.2,1)` with 0% overshoot; Corporate = `(0.2,0,0,1)` with 0–3%; Energetic = ease-out-expo with 15–30%.
W428 · No bounce/elastic easing on utility UI motion; bounce on everything is a slop tell.
W429 · Easing tokens: `--ease-out`, `--ease-in-out`, `--ease-sheet`, `--ease-exit` — 3–5 named curves max, never arbitrary cubic-beziers scattered in components.
W430 · Material metaphors map to duration scale + overshoot: rigid(metal) 1.2×/0%, elastic(rubber) 0.8×/15–25%, fluid(water) 1.5×/5%, paper(cards) 1.0×/3–5%, gas(smoke) 2.0×/0%, glass 0.9×/0%.

## Properties & performance

W431 · Only animate `transform` and `opacity` (GPU-composited). Animating width/height/top/left/margin/box-shadow causes jank.
W432 · If layout must move, use FLIP (First-Last-Invert-Play) or scale illusions instead of animating layout properties.
W433 · CRITICAL severity: layout-property animation causing jank; linear easing on spatial movement; opacity-only for important states; exceeding the 1/3 screen rule; stagger >500ms; missing primary motion layer.
W434 · Maintain 60fps for primary motion; 30fps acceptable for ambient.
W435 · Keep <20 animated elements per viewport.
W436 · Never opacity-only for important state changes — combine with position or scale.
W437 · Enter pattern: fade + 8–16px rise + optional 0.97→1 scale. Exit: fade + slight fall/scale.
W438 · Scroll-driven reveals: subtle (fade + ≤24px translate), once per element, never hide content from users who don't scroll perfectly.
W439 · Parallax ≤10–15% speed differential, hero only; disable for prefers-reduced-motion.
W440 · Never scroll-jack (overriding native scroll speed/direction); sticky/scroll-linked storytelling is for marketing only.
W441 · View Transitions API gives page-to-page continuity on web; shared-element transitions for list→detail (hero morph).
W442 · `will-change: transform` only during the animation; remove after.
W443 · Elements >40px for motion to read, >100px for detail to read.
W444 · Motion must be readable at full speed without slow-motion.

## Choreography & staging

W445 · Stagger list entrances 20–40ms/item, cap total ≤400ms (hard cap 500ms), and only the first screenful.
W446 · Stagger patterns: micro cascade 20–40ms/<200ms (list items, grid cells); standard 50–100ms/<400ms (cards, panels, nav); dramatic 100–200ms/<600ms (hero); wave 30–60ms/<500ms (data viz).
W447 · Stagger direction: top-to-bottom for lists, left-to-right for horizontal, centre-out for hero, random for organic, reverse for exits.
W448 · Cascade = animate in dependency order (parent first, then children): dialog enters 300ms → title fades 200ms @50ms delay → body 200ms @100ms → actions 150ms @150ms.
W449 · Follow-through: child elements offset 50–150ms after the parent.
W450 · Staging — present one idea at a time; don't animate five elements simultaneously.
W451 · 1/3 rule (distance): no unbroken motion travels more than 1/3 of the container without a keyframe change.
W452 · 1/3 rule (density): with 3+ elements, no more than 1/3 in active motion simultaneously.
W453 · Clear layering: primary (the thing acted on), secondary (supporting), ambient (background) — all three, not just one.
W454 · Counter-motion for balance: hero moves right → ambient moves left at 20–30% speed.
W455 · Natural arcs for organic movement (unless intentionally mechanical).
W456 · Coordinated entry: lead with the hero (primary element enters first or most prominently); all elements enter from the SAME direction (spatial consistency).
W457 · Motion communicates causality (this opened from that), spatial relationships (this slid from that edge), and state changes.
W458 · Setup → action → resolution structure for expressive moments (Disney anticipation applied to UI).
W459 · Text-split stagger (words/characters assembling) is reserved for ONE or two moments per page — on body copy it's noise, on scrolled-to content it feels slow.
W460 · Split-stagger pieces: small fade + upward translate (+ optional touch of blur), offset by a fixed delay.
W461 · Intensity must match interaction importance — a delete confirmation doesn't get the same flourish as a level-up.
W462 · Consistency: the same interaction always gets the same motion.
W463 · Motion must still be appropriate on the 100th viewing.
W464 · Exit animations must exist wherever enter animations do.
W465 · No identical fade-in-up on 4+ sections (the "animate everything" tell).
W466 · Reference choreography (Linear): outgoing content fades with slight upward movement (150ms accelerate), incoming fades in with downward-to-resting movement (200ms decelerate), 40ms stagger between header/main/sidebar.
W467 · Identify the target EMOTION before choosing properties.
W468 · Personality archetype must match brand; a premium brand doesn't bounce.

## Reduced motion & accessibility

W469 · Honor `prefers-reduced-motion`: kill translation/scale/parallax/auto-play; keep opacity crossfades ≤200ms; keep progress indicators.
W470 · Robust pattern: define NO transition by default and enable motion inside `@media (prefers-reduced-motion: no-preference)`.
W471 · When reduction is requested, SWAP motion for an opacity-only fade rather than removing feedback entirely.
W472 · Avoid the blunt global override that zeroes all animation durations — it breaks JS-driven springs and removes safe fades along with harmful motion.
W473 · Never remove information: if an animation communicates state (green check drawing in), the end state must still appear instantly.
W474 · Large movement, parallax, and scaling are the vestibular-risk kinds; opacity fades are generally safe.
W475 · No content flashing more than 3×/second (WCAG 2.3.1) — seizure risk.
W476 · Don't auto-play motion or carousels without a pause control.
W477 · Animations >5s must be pausable.
W478 · Critical info must never be motion-only.
W479 · iOS and Android expose the same reduced-motion setting — respect it natively (it maps to the CSS media query in WebView).
W480 · HIGH severity defects: missing secondary layer, duration mismatch with element type, wrong directional easing, inconsistent personality, no follow-through, missing reduced-motion alternative.
W481 · MEDIUM severity: missing ambient layer, no anticipation phase, overshoot mismatch, weak arcs, missing counter-motion.
W482 · `@media (prefers-reduced-motion: reduce)` must also freeze canvas/rAF loops in JS, not just CSS — check `matchMedia` in the render loop. SS: `reduced`/`isFrozen()` already gate Guru/Skelly ✅.
W483 · Reduced-motion users still deserve feedback: swap movement for instant state + colour/opacity change.
W484 · Test motion with the OS setting ON, not just in DevTools emulation.

## Domain-specific motion (our app)

W485 · Timer/ring progress: linear for the sweep (it's a progress indicator), eased for the milestone pops. SS: `#elapsed41` strokeDashoffset should be linear; `.mile41` hit = 150ms scale pop.
W486 · Countdown urgency: don't speed up animation as time runs out — change colour/weight, not motion frequency (anxiety + vestibular risk).
W487 · Page transitions in a tab app: short (150–200ms) cross-fade + 8px rise, or none at all; long transitions make nav feel slow when used 50×/session.
W488 · Nav active-indicator movement should be a shared-element slide (the pill moves), 200–250ms ease-out. SS: `.float41` notch already does this shape.
W489 · Toast in: 200ms ease-out from the edge it lives near; out: 150ms ease-in.
W490 · Modal/sheet: 300–400ms with the iOS-like sheet curve `cubic-bezier(0.32,0.72,0,1)`; backdrop fades in parallel at 200ms.
W491 · Celebration (goal complete, streak): 400–600ms, overshoot 15–25%, particles ≤20, auto-clear ≤2s, and skippable by tap.
W492 · Confetti/sparks must not animate layout properties and must be capped in count for low-end Android.
W493 · 3D renderer motion (Guru/Skelly) is ambient: 2000–20000ms loops, sine easing, and it must throttle when offscreen (`IntersectionObserver`) or on battery saver.
W494 · Idle robot micro-motion should pause when the user is reading text (attention conflict = extraneous load, W976).
W495 · Bot mood transitions: cross-fade the SVG face over 150ms rather than instant swap — instant reads as a glitch, long reads as lag.
W496 · Sound + motion together: if `skSound42` is on, the tone should start with the motion, not after it (synchrony <50ms).
W497 · Drag/press feedback must be under 50ms or the gesture feels disconnected.
W498 · Interruptibility: a re-triggered animation should retarget from its current value, not restart from 0 (CSS transitions do this naturally; JS springs must too).
W499 · Motion audit checklist: only transform/opacity? durations from the token scale? ease-out enter / ease-in exit? stagger <500ms? reduced-motion swap present? no linear spatial motion? no opacity-only state change? personality consistent? appropriate on 100th viewing?
W500 · The default for most UI is RESTRAINT: bounce on everything, fade-up on every section, scale-on-hover by reflex = slop. Remove before you add.
