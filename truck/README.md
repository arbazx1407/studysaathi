# Pahaadi Truck · Offroad Risk Run

Single-file offline canvas game — StudySaathi academy (1000 waves) ka first full
product application. Koi CDN, koi external asset, koi emoji nahi: sab art procedural
canvas code se banta hai.

**Khelo:** https://arbazx1407.github.io/studysaathi/truck/

## Controls
| Input | Action |
|---|---|
| ← / → (ya A/D) | Steer |
| ↑ / W | Gas (default on; GAS button toggle bhi hai) |
| ↓ / S / Space | Brake |
| P / Esc | Pause |
| M | Mute |
| R | Restart (game-over par) |
| Touch pad | ◀ ▶ steer hold, GAS toggle, BRAKE hold |

## Rules / risk model
- **Khai:** road edge se bahar gaye to truck girti hai (fall animation → game over).
- **Pul:** har ~260 m ek 220 px lamba tang pul — edge posts se bacho, rock nahi milenge.
- **Rocks / logs:** cargo damage; **oil slick:** 1.15 s grip loss (phislan).
- **Fuel:** distance ke saath jalta hai; pickup cans +34; khatam = atke.
- **Cargo 0** = seth ji naraz. Score = metres + 25 × pickups. Best localStorage me.
- Pehle 150 m seedhi sadak (ramp-in), phir seeded procedural curves har run naye.

## Academy citations (jo waves yahan lage)
- **T01/W021** semantic token palette, dark-only mountain-dusk theme; HUD text ≥4.5:1.
- **T02/W112** 6-step rem type scale, 4 weights, tabular-nums HUD.
- **T05/W405** transform-only motion (bars scaleX se), `--dur-*`/`--ease-out` tokens;
  enter/exit discipline overlays par.
- **T06/W5xx** real `<button>` controls, aria-labels, focus-visible ring, `aria-pressed`,
  reduced-motion par shake/particles/fog band, canvas aria-label.
- **T09/W455+W760** single rAF loop, dt clamp, particle cap 60, `document.hidden` freeze,
  DPR cap 2, lazy chunk generation (420 px windows).
- **T10/W843** apna `sw.js` (scope `/truck/`, cache `truck-v1`), `updateViaCache:"none"`,
  navigate network-first + cache fallback; app shell cache se alag taaki dono offline rahein.

## Tests
`tests/truck-game.js` — jsdom headless gameplay: boot, SW contract, run start, 300-frame
physics sanity, cliff-fall path, fuel-exhaust path, pause via visibilitychange, mute
persist, best-score persist, aur 600-frame mixed-steering soak **spec-validating canvas
stub** ke saath (addColorStop par browser-jaisa SyntaxError). Gate me wired: 10 tests.
