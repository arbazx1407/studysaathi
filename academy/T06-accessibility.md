# T06 · Accessibility (WCAG 2.2 AA) — W501–W600

## Framing

W501 · Accessibility is a build-time discipline, not an end-of-project audit.
W502 · It overlaps almost entirely with good design: clear hierarchy, sufficient contrast, visible focus, sane keyboard order, meaningful feedback.
W503 · The bar is WCAG 2.2 AA (W3C Rec Oct 2023, also ISO/IEC 40500:2025). Meeting 2.2 also meets 2.1 (backwards compatible).
W504 · WCAG 2.2 adds nine new success criteria and REMOVES 4.1.1 Parsing.
W505 · Regulations still reference 2.1 AA (EN 301 549 / European Accessibility Act in force since June 2025; US ADA Title II rule) — designing to 2.2 AA covers both.
W506 · Automated scanners catch only a fraction of issues (published estimates range from ~1/10 of criteria fully detectable to ~1/2 of issues) — clean automated pass is necessary but far from sufficient.
W507 · Manual testing is mandatory: keyboard-only through the entire interface, every control without a mouse, screen reader over key flows, 200% zoom, 320px reflow, grayscale, CB simulation, both themes.
W508 · Treat the new criteria as a build checklist, not a post-hoc audit.

## New in WCAG 2.2 (the ones that bite UI)

W509 · 2.4.11 Focus Not Obscured (Minimum), AA: the focused element must not be COMPLETELY hidden by author content (sticky headers, cookie banners, bottom bars).
W510 · 2.4.12 Focus Not Obscured (Enhanced), AAA: no part of the component hidden.
W511 · 2.4.13 Focus Appearance, AAA: indicator area ≥ a 2 CSS px thick perimeter of the unfocused component AND ≥3:1 contrast between the same pixels focused vs unfocused.
W512 · Shadow/glow outside the component doesn't count toward the focus-indicator area; content, background and border do.
W513 · 2.5.7 Dragging Movements, AA: any dragging operation needs a single-pointer non-drag alternative (unless dragging is essential).
W514 · 2.5.8 Target Size (Minimum), AA: pointer targets ≥24×24 CSS px, OR spaced so a 24px-diameter circle centred on each doesn't intersect another target's circle.
W515 · 2.5.8 exceptions: equivalent control elsewhere on the page, inline-in-sentence targets, user-agent-determined, essential presentation.
W516 · 2.5.5 Target Size (Enhanced), AAA = 44×44px — the comfortable touch goal.
W517 · 3.2.6 Consistent Help, AA: help mechanisms (support link, FAQ, contact) appear in the same relative order across pages.
W518 · 3.3.7 Redundant Entry, AA: information previously entered in the same process must be auto-populated or selectable, not re-typed.
W519 · 3.3.8 Accessible Authentication, AA: no cognitive function test (memorizing/transcribing) for authentication; allow paste, autofill, password managers, or an alternative path.
W520 · Audit targets 2.4.11 rather than 2.4.7 — satisfying 2.4.11 necessarily satisfies 2.4.7 (2.4.7 is the floor, not the standard).

## Focus

W521 · Every focusable element has a visible focus style (2.4.7 AA) — design it as a proper state, don't leave it to the browser default.
W522 · Never remove outlines globally with `* { outline: none }` — still one of the most common production focus failures.
W523 · `outline` follows component geometry reliably and is NOT clipped by `overflow:hidden` — prefer it where radius support is fine (all modern browsers now support `outline` following border-radius).
W524 · Use `box-shadow` rings when you need the ring to hug a complex radius or be inset.
W525 · `:focus-visible` for keyboard rings; `:focus` alone shows rings on mouse clicks too (noisy but never inaccessible).
W526 · A 2px solid outline with 3:1 contrast against the background (not just the element) is a reasonable starting point: `:focus-visible{outline:2px solid var(--focus);outline-offset:2px}`.
W527 · If the unfocused component already contrasts 3:1 with its surroundings, the focus-change contrast requirement is relaxed.
W528 · Manage focus across interactions: move focus INTO a modal on open, trap it, return it to the trigger on close.
W529 · Never leave focus stranded on a removed element — move it to a sensible successor before deleting DOM.
W530 · Focus order must match visual/DOM order; no positive `tabindex` values (use DOM order).
W531 · Skip-link ("Skip to content") as the first focusable element on content-heavy views.
W532 · Composite widgets: arrow keys navigate menus/listboxes/tabs (not Tab between every item); Escape closes overlays; Enter/Space activate.
W533 · `aria-activedescendant` for listbox/combobox focus management when the visual highlight moves without real focus.
W534 · Roving tabindex pattern for toolbars/radios/tablists: one tab stop, arrows move within.
W535 · When a page region re-renders (SPA route change), move focus to the new region heading, not to `body`.
W536 · Focusable disabled controls are a trap: `disabled` removes from tab order (good), `aria-disabled` keeps it (better when you must explain why).
W537 · Test focus visibility on EVERY theme — a ring visible on light can vanish on dark.

## Keyboard & semantics

W538 · Everything operable by mouse must be operable by keyboard, in a logical order matching visual order (2.1.1).
W539 · Custom controls (div-as-button) must add the role, tabindex, and key handlers a native control has — or just use the native element.
W540 · Prefer native elements: `<button>`, `<a href>`, `<select>`, `<input>`, `<dialog>` — semantics, focus, keyboard and AT behaviour come free.
W541 · Names, roles, values (4.1.2): every control needs an accessible name, an exposed role, and a current value/state.
W542 · Icon-only interactive elements require `aria-label`; decorative icons beside a text label get `aria-hidden="true"` to avoid double announcement.
W543 · Meaningful images need alt text; decorative images `alt=""` + `aria-hidden`.
W544 · Headings in order, no skipped levels (1.3.1/2.4.6); one `<h1>` per view.
W545 · Landmarks: `<header>`, `<nav>`, `<main>`, `<aside>`, `<footer>` + `aria-label` when there are multiples of the same type.
W546 · 2.4.1 Bypass Blocks: repeated nav must be skippable (landmarks + skip link).
W547 · Live regions (`aria-live="polite"`) announce async feedback like toasts and validation summaries; `assertive` only for true interruptions.
W548 · Announce route/page changes via a live region or focus move — silent SPA navigation leaves AT users lost.
W549 · `aria-expanded` on disclosure triggers, `aria-current="page"` on active nav, `aria-pressed` on toggle buttons, `aria-selected` in tablists.
W550 · Don't overload ARIA when a native element exists — the first rule of ARIA is "don't use ARIA".
W551 · `role=status`/`role=alert` are shortcuts for polite/assertive live regions.
W552 · Tables need `<caption>` or `aria-label`, `<th scope>`, and real `<table>` markup.
W553 · Language: set `lang` on `<html>` and override per-node for other languages so screen readers switch voice.
W554 · Reading order in DOM = reading order for AT; visual reordering with flexbox `order` or grid placement does NOT change DOM order (2.4.3 risk).
W555 · 1.3.1 Info and Relationships: structure conveyed visually (grouping, labels, emphasis) must also be in the markup.
W556 · 1.3.2 Meaningful Sequence: DOM order must make sense when linearized.
W557 · Keyboard shortcuts must be remappable or disableable (2.1.4 Character Key Shortcuts) — single-key shortcuts steal typing in inputs.
W558 · Provide visible instructions for shortcuts and a discoverable help surface (3.3.2 Labels or Instructions).

## Forms & errors

W559 · 3.3.1 Error Identification: describe the error in text, identify the field, and (3.3.3) suggest a correction.
W560 · 3.3.2 Labels or Instructions: every field labelled; required/format expectations stated.
W561 · Error messages must be programmatically associated (`aria-describedby`) and announced, not just coloured.
W562 · 3.3.4 Legal/financial/data submissions need reversible, checked, or confirmed actions.
W563 · Session timeouts must be adjustable or extendable (2.2.1 Timing Adjustable) — a study timer is content, not a session timeout, but auto-logout patterns need it.
W564 · 2.2.2 Pause, Stop, Hide: auto-updating content (tickers, auto-refresh) needs a user pause/control. SS: live countdown title is fine (essential), but ambient animation loops need reduced-motion respect.
W565 · Don't clear the form on error; keep the user's input (3.3.3 spirit).
W566 · Undo is the best confirmation for reversible destructive actions.

## Sensory & motor

W567 · 1.4.1 Use of Colour: never convey information by colour alone — pair with icon, label, pattern, or shape.
W568 · Verify the whole UI still reads in grayscale (proves hierarchy doesn't depend on hue).
W569 · 1.4.2 Audio Control: auto-playing audio >3s needs a pause/stop/volume control. SS: `skSound42` default OFF ✅.
W570 · 2.3.1 Three Flashes or Below Threshold.
W571 · 1.4.10 Reflow at 320 CSS px without 2-D scrolling.
W572 · 1.4.11 Non-text Contrast 3:1 for UI component boundaries and meaningful graphics.
W573 · 1.4.12 Text Spacing override headroom (line-height 1.5, para 2×, letter 0.12em, word 0.16em) — no fixed-height text boxes.
W574 · 1.4.13 Content on Hover or Focus: dismissible (Esc), hoverable, persistent.
W575 · 2.5.1 Pointer Gestures: no path-based gestures (pinch/swipe) without a single-pointer alternative.
W576 · 2.5.2 Pointer Cancellation: at least one of — no down-event trigger, abort/undo available, up-event reversal. Don't fire on `mousedown` for destructive things.
W577 · 2.5.3 Label in Name: the visible text label must be contained in the accessible name (speech-input users say what they see).
W578 · 2.5.4 Motion Actuation: shake-to-undo needs a button alternative, and the motion feature must be disableable.
W579 · 1.4.4 Resize Text 200%, 1.4.8 Visual Presentation (AAA, for long-form reading): foreground/background selectable, ≤80ch, not justified, line-height 1.5.
W580 · Vestibular safety: large movement, parallax and scaling are the risky kinds; opacity fades are generally safe.

## Testing & process

W581 · Test with a real screen reader (TalkBack on Android, VoiceOver on iOS/macOS, NVDA on Windows) over the 3–4 key flows, not just axe.
W582 · Keyboard-only pass: Tab through everything, note every trap, every invisible focus, every mouse-only control.
W583 · Zoom pass: 200% and 400% (1.4.10 reflow is specified at 400% = 320px equivalent).
W584 · Grayscale + protanopia/deuteranopia/tritanopia simulation pass.
W585 · Both themes against the same contrast bar.
W586 · Add contrast/target-size/focus checks to CI so regressions fail the build. SS: `check.sh` me `tools/a11y.js` add karo.
W587 · Accessibility slop tells: no visible focus state; placeholder-as-label; colour-only status; icon buttons with no name; body text below 4.5:1; div-buttons with no keyboard support; targets <24px with no spacing compensation; drag-only interactions; modals that don't trap/return focus; tooltips with interactive content; motion ignoring reduced-motion.
W588 · Adopt individual AAA criteria where they help (7:1 body text for long-form study content, 44px targets for a tablet-first student app).
W589 · Accessibility statements + a known-issues list build trust and focus effort.
W590 · Fix severity order: keyboard traps & missing names → contrast → focus visibility → target size → motion → enhancements.

## Our app's specific obligations

W591 · A study app is used for hours by students, sometimes with low vision or dyslexia — reading comfort IS the product. Target AAA for study content (7:1, 65ch, 1.6 leading, user-selectable font size).
W592 · Dyslexia-friendly options: sans-serif with open apertures, ≥16px, 1.5–1.6 leading, left-aligned, no justified text, optional tinted background. SS: font picker me ek "Reading" option add karo.
W593 · Expose a user text-size control that scales the whole rem base (not just one view).
W594 · Timer/countdown must have a non-colour, non-motion representation (numeric mm:ss + text label) — already in the title/mini pills ✅.
W595 · Audio feedback default OFF + explicit opt-in (1.4.2 + cognitive load) ✅.
W596 · Every SVG icon in `robotGlyph()` needs an accessible name where it's the only content of a control.
W597 · 3D canvas renderers need a text alternative/summary of what they show (they're decorative + expressive, so `role="img"` + `aria-label` or `aria-hidden` if purely decorative).
W598 · Practice feedback must be text ("Sahi" / "Galat — yeh raha hal") not just green/red — colour-blind students.
W599 · Backup/restore and destructive flows need confirmation with consequence text and keyboard-reachable actions.
W600 · Accessibility is a feature-management concern: each a11y fix ships behind the same gate as a feature, with a test that fails if it regresses.
