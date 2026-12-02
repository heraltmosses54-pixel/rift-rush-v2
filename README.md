[![Make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/c/best-arcade-game-20261201-2000)
[![Rank](https://make.fun/badge/best-arcade-game-20261201-2000/heraltmosses54-pixel/rift-rush-v2/rank.svg)](https://make.fun/c/best-arcade-game-20261201-2000)
[![Reward](https://make.fun/badge/best-arcade-game-20261201-2000/heraltmosses54-pixel/rift-rush-v2/reward.svg)](https://make.fun/c/best-arcade-game-20261201-2000)

# RIFT RUSH — gravity slingshot arcade: 5 wells, 8 rings, gold rings x3, boss well every 5 waves, overdrive, combos pay, risk x1-x5

Pilot a skiff through collapsing rings, slingshot around gravity wells.
One rule: steer, slingshot, don't crash. Not a shooter — no bullets, ever.

## What is new in v2 (the depth build)

1. **Gold rings** — from wave 2, one per wave: worth 3x a normal ring,
   but collapses twice as fast. Safe points or risky gold, every wave.
2. **Supermassive well boss** — every 5th wave, one huge well dominates
   the field, rings orbiting it, banner "SUPERMASSIVE WELL".
3. **Overdrive pickup** — magenta bolt: double thrust + 1.5x speed for 5s.
4. **Combos pay** — ring points × (1 + 0.25 × combo). The combo counter
   is on screen and every score popup shows the maths.

The four interlock: overdrive lets you reach a gold ring before it
collapses; the gold ring sits near the boss well, so skimming the boss
lifts your risk multiplier; the combo multiplies the gold 3x. One
risk/reward decision, not four meters.

## The systems

- **Risk multiplier** — the closer you fly to a gravity well, the bigger
  your multiplier (up to x5). The dotted arc shows where the wells will
  throw you next, and the multiplier it earns.
- **Near-miss combo** — skim a well's danger zone and escape alive.
- **Ring gates** — fly through them before they collapse; a collapsed
  ring costs your combo and reforms elsewhere.
- **Shield pickups** — absorb one fatal hit. **Overdrive pickups** —
  burn speed to chase gold.
- **Waves** — each wave adds wells, rings and debris; clear all rings
  for a wave bonus. 3 skiffs (lives). Deaths name their cause
  ("SWALLOWED BY THE WELL", "SHATTERED BY DEBRIS",
  "SWALLOWED BY THE SUPERMASSIVE WELL").

## How to play

- **WASD / arrows** — thrust (same-frame response)
- **Hold left mouse** — steer toward the cursor
- **Touch & hold** — steer toward your finger; tap to start
- **P** pause · **R** instant restart · **M** mute · **Space** start

Vertical phone mode (640x960) on portrait phones, desktop 960x720.
Original chiptune composed in code (WebAudio, no audio files).

## Files

- `game/index.html` — canvas + module scripts, no libraries, no network
- `game/src/` — one job per file, split by domain:
  `core/` (rng, input, storage, clock, field),
  `physics/` (gravity, slingshot arc, collision),
  `ship/`, `wells/`, `rings/`, `debris/`, `pickups/`,
  `scoring/` (score, risk multiplier, combo),
  `waves/` (director, banners), `audio/` (sfx, music, notes),
  `render/` (background, ship, wells, rings, debris, pickups,
  particles, HUD, screens, canvas), `shots/` (autopilot, staging),
  `world/` (state machine)
- `screenshots/` — 4 real renders: cover, title, boss wave, game over
- `main.ts` — hands game/ + screenshots/ in, writes dossier.json

## Counts (honest, in the game)

5 waves to the first boss · up to x5 risk multiplier · 3x gold rings ·
2 pickup types (shield, overdrive) · 3 lives · 1 slingshot arc.

## License

MIT — see LICENSE.
