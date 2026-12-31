# T04 · Components & Interaction Craft — W281–W400

## Universal state matrix

W281 · Every interactive component needs EVERY state specified: default, hover, active/pressed, focus (keyboard-visible), disabled, loading, error, + selected/read-only where relevant.
W282 · Components are judged by their states and behaviour under real conditions (loading, empty, error, dense data), not their resting appearance.
W283 · Font weight must NOT change between states (regular→bold on hover/selected) — it shifts layout. Change colour/bg/border, or reserve space.
W284 · Use `box-shadow` for focus rings, not `outline`, so the ring follows border-radius (older Safari ignored radius on outline).
W285 · Specify the matrix once per component and reuse it — don't re-decide per screen.
W286 · "Components with only a resting state" is the top component slop tell.
W287 · Active/pressed feedback: subtle scale to 0.97 or darkened fill reads as physical.
W288 · Hover states must be gated behind `@media (hover:hover)` so touch doesn't stick a hover state.
W289 · Focus-visible (`:focus-visible`) for keyboard-only rings; don't show rings on mouse clicks.
W290 · Disabled buttons should NOT show tooltips (out of tab order, never announced) — explain the reason elsewhere or keep enabled and validate on click.
W291 · Make hit targets larger than their visible icon — pad the clickable area.
W292 · Async buttons need a loading state and must disable on submit to prevent duplicate requests.
W293 · State changes must be perceivable without colour alone (icon/label/shape) — 1.4.1.
W294 · Read-only vs disabled are different states: read-only is focusable+selectable, disabled is not. Forms often want read-only.

## Buttons

W295 · Button hierarchy by IMPORTANCE, not by semantic colour: one primary per view (solid, highest contrast), secondary (outlined/low-contrast fill), tertiary (text/link).
W296 · Don't paint every button with its meaning (green save, blue edit, red delete) — it destroys hierarchy.
W297 · Destructive actions get loud red only when destruction IS the primary action of that surface (the confirm button inside a delete dialog).
W298 · Label with a verb describing the outcome: "Create project" not "Submit".
W299 · Comfortable touch targets ≥44px tall on mobile and primary CTAs; tighter in dense toolbars.
W300 · Size variants (sm/md/lg) scale height + padding + font-size together from tokens, not ad-hoc.
W301 · Icon+label buttons: 8px gap, icon 1.25× the text cap height, icon `aria-hidden` when a label exists.
W302 · Icon-only buttons require `aria-label`.
W303 · Button groups: shared radius on the outer corners only, 1px separators, single selection semantics.
W304 · Toggle/segmented controls take effect immediately with no separate confirm; reserve Save for forms that batch changes.
W305 · One primary action per view — if two things look primary, the user picks neither.
W306 · Full-width buttons on mobile, auto-width on desktop (min-width ~96px for a stable click area).
W307 · Danger-confirm patterns: type-the-name, hold-to-confirm, or two-step dialog for irreversible actions.
W308 · Never nest interactive elements (button inside button/link inside button) — invalid HTML, breaks AT.

## Forms & inputs

W309 · Every input has a VISIBLE label — placeholder-as-label vanishes on focus and fails accessibility.
W310 · Clicking the label focuses the input: wrap input in label or use `for`/`id`.
W311 · Wrap fields in a real `<form>` so Enter submits — don't rebuild this in JS. SS: setup form already ✅.
W312 · Correct `type` (email/tel/url/number/search) gives the right mobile keyboard + built-in validation.
W313 · `inputmode="numeric"` for OTP/pins, `inputmode="decimal"` for marks — better than `type=number` spinners.
W314 · Input font-size ≥16px on touch or iOS Safari zooms the viewport on focus.
W315 · Autofocus the first field on desktop; do NOT autofocus on touch (keyboard covers the screen before the user is ready).
W316 · Position prefix/suffix icons and units absolutely INSIDE the input with padding, so clicking them focuses the field — not as adjacent boxes.
W317 · Validate at the right moment: on blur or on submit, not on every keystroke for format errors.
W318 · Show the error inline next to the field, highlight the offending field, keep the user's input, explain how to fix it. NEVER clear the form on error.
W319 · `aria-invalid` + `aria-describedby` pointing at the error node = the accessible error pattern.
W320 · Error summary at the top of long forms (focus it) in addition to inline errors.
W321 · 3.3.7 Redundant Entry (WCAG 2.2 AA): don't ask twice for the same info in one flow; pre-fill or offer to reuse.
W322 · 3.3.8 Accessible Authentication (WCAG 2.2 AA): no cognitive-function test for auth — offer paste, autofill, or an alternative.
W323 · Autocomplete attributes (`name`, `email`, `one-time-code`) enable password managers/autofill.
W324 · Disable spellcheck/autocomplete where they hurt (names, codes); enable where they help.
W325 · `required` + `aria-required` for clarity; mark optional fields as "(optional)" instead of starring required ones — fewer marks to scan.
W326 · Field order should match the mental model of the task, not the database schema.
W327 · Date inputs: prefer native `type=date` for accuracy; custom pickers need full keyboard support.
W328 · Selects: `<select>` is the accessible default; custom listboxes need `role=listbox`/`option`, arrow-key nav, type-ahead, `aria-activedescendant`. SS: `select[data-pick]` = native ✅.
W329 · Checkboxes/radios: real `<input>` + styled box, never a div — form semantics and AT come free.
W330 · Range sliders need a visible numeric readout and keyboard operability (arrows ± step). SS: session length slider.
W331 · Drag interactions must have a non-drag alternative (WCAG 2.5.7 Dragging Movements, AA).
W332 · Multi-step forms: show progress, allow back-navigation without data loss, and validate per step.
W333 · Unsaved-changes guard: prompt before navigating away with dirty form state.
W334 · Save feedback where the action happened (inline check on the button), not a toast across the screen.

## Tables & data

W335 · Left-align text, right-align numbers so decimals/magnitudes line up for comparison; align headers with their column content.
W336 · `font-variant-numeric: tabular-nums` for any column of figures, IDs, timestamps.
W337 · Prefer light horizontal row separators or generous row padding over heavy full borders; zebra striping only earns its keep at high density.
W338 · Avoid a grid of heavy lines (chart junk for tables).
W339 · Sticky header on vertical scroll; pin the identifying first column on horizontal scroll.
W340 · Provide a totals/summary row for numeric tables.
W341 · Indicate sortable columns and current sort direction (with a text alternative, not just an arrow).
W342 · Row actions: visible or on row-hover WITH a keyboard-accessible fallback.
W343 · `<table>` needs `<caption>`/`aria-label`, `<th scope>`, and no layout-tables.
W344 · Colour-coded charts must have the underlying numbers in an accessible table alongside.
W345 · Virtualize long lists (>200 rows) — render only what's visible.
W346 · Empty table state = teach + first action, not "No data".
W347 · Numbers in a study app should show units and be comparable (e.g. "2h 05m / 3h goal").

## Navigation & command surfaces

W348 · Make the current location obvious: one accent on the active item, never weight change.
W349 · Max 5 items in a bottom nav; beyond that use a "More" sheet. SS: 6 `[data-a]` + notch = at the limit.
W350 · Dropdown/menu triggers can open on `mousedown` rather than `click` for perceived immediacy.
W351 · Nested menus: prediction cone (triangular safe zone toward the submenu) so the pointer can travel diagonally.
W352 · Command palette (cmd-K) is the fastest nav+action surface for power users. SS: tablet/keyboard users ke liye strong candidate.
W353 · Command palette must be keyboard-complete: arrows, Enter, Esc, type-ahead, fuzzy match, recent-first ordering.
W354 · Breadcrumbs for hierarchies deeper than 2 levels; never as the only nav.
W355 · Back behaviour must match the platform: browser back = app back (hash routing). SS: HASHMAP already ✅.
W356 · Deep links: every view should be addressable by hash so refresh/share works.
W357 · Unknown route → friendly 404 with a way home, not a blank screen. SS: `lost41()` ✅.
W358 · Persist scroll position per route when returning from a detail view.
W359 · Route change should scroll to top (unless restoring a saved position). SS: tested in smoke ✅.
W360 · Tab order must match visual order; don't put non-interactive elements in the tab order or skip interactive ones.

## Overlays

W361 · Use the lightest overlay that fits: popover for a small contextual choice, sheet/drawer for a focused subtask, modal only for a decision that must block the flow.
W362 · Trap focus inside while open; return focus to the trigger on close; never leave focus stranded on a removed element.
W363 · Close on Escape; close on backdrop click for non-destructive dialogs only.
W364 · `<dialog>` + `showModal()` gives focus trap, Escape, top-layer, and `::backdrop` for free — prefer it over hand-rolled modals. SS: v42 `pop`/prompt dialogs already ✅.
W365 · Popovers scale from their trigger via `transform-origin`, not from centre; sheets slide from their edge.
W366 · Nothing should animate from `scale(0)` — it reads as broken.
W367 · Keep modals shallow: a modal that opens another modal is a flow smell.
W368 · Drawers resist accidental dismissal (short delay or velocity threshold before drag-to-dismiss).
W369 · `aria-modal="true"` + `role=dialog` + `aria-labelledby` on the title; inert the background when hand-rolling.
W370 · Body scroll lock while a modal is open, and restore the exact scroll position on close.
W371 · 1.4.13 Content on hover/focus: tooltips/popovers must be dismissible (Esc), hoverable (pointer can move into them), and persistent until the user moves away.
W372 · No interactive content inside a hover-triggered tooltip.
W373 · Sheets on mobile: full-width, handle bar, max-height 90dvh, internal scroll, safe-area bottom padding.
W374 · Confirm dialogs state the consequence in the body and the action in the button ("Delete 12 sessions?" / "Delete").

## Feedback

W375 · Give feedback WHERE the action happened — copy-to-clipboard shows an inline check on itself, not a toast across the screen.
W376 · Toasts are for background/cross-surface events (saved, synced, failed): brief, stacking sanely, and never carrying the only copy of a must-act error.
W377 · Toast auto-dismiss 4–6s for neutral, persistent for errors; hover/focus pauses the timer.
W378 · `aria-live="polite"` region for toasts/validation summaries; `assertive` only for genuine interruptions.
W379 · Undo beats confirm: for reversible destructive actions offer a toast with Undo instead of a blocking dialog. SS: `toast(msg, back)` + `#ring` undo already ✅ — extend to session delete.
W380 · Optimistic updates for local actions: apply immediately, reconcile later, roll back VISIBLY with an explanation.
W381 · Progress: determinate for known-length work, indeterminate only under ~2s; show percentage for long ops.
W382 · Skeletons that mirror the eventual layout for content; spinners only for short indeterminate waits.
W383 · Preserve layout so content doesn't jump in (CLS).
W384 · Error copy: say what went wrong, why if known, and the next step; keep the user's context and work; distinguish recoverable (retry) from terminal. Never dead-end.
W385 · Empty states: explain what the feature is and prompt the first action, ideally with a template/example to kill the blank-canvas problem. Lead with a verb.
W386 · A good empty state teaches; a bad one is a sad icon and "No data".
W387 · First-run onboarding: show, don't tell — a tour of ≤5 steps on the real UI beats a feature carousel. SS: 6-step tour exists; consider 5 + skip.
W388 · Never trap the user in onboarding: persistent Skip on every step.
W389 · Celebration moments (streak, goal complete) should be brief, skippable, and never block the next action.
W390 · Rate-limit celebrations: same confetti 10× a day becomes noise. SS: `confetti()` ko daily cap do.
W391 · Status indicators shouldn't pulse decoratively when nothing is actually changing.
W392 · No fake blinking caret on non-editable copy; no auto-scrolling marquee/ticker.
W393 · Inline validation beats dialog validation; dialog beats toast for errors the user must fix now.
W394 · Loading buttons: keep the label, add a spinner, keep width stable (reserve space) to avoid layout shift.
W395 · Long operations need cancel; irreversible ones need confirm; both need progress.
W396 · Perceived performance: acknowledge the tap in <100ms even if the work takes longer (instant visual response, then compute).
W397 · Don't animate high-frequency or keyboard-initiated actions — speed beats delight there.
W398 · Respect platform conventions: don't hijack browser scroll, Cmd-F, or back.
W399 · Every list needs: empty, loading, error, partial, and full states designed.
W400 · Component review question set: Are all 8 states defined? Is there one primary action? Are labels verbs? Are errors inline + recoverable? Is focus trapped/returned in overlays? Does feedback happen at the action site?
