// The autopilot: steers the ship toward the nearest unpassed ring
// (gold rings preferred when they are about to collapse), while pushing
// away from wells and debris it is about to hit. Reckless mode skips
// the avoidance, so the end scene dies the way a hurried player does.
import { dangerRadius } from '../physics/gravity.js';

/** Thrust vector for this tick, or null to coast. */
export function autopilot(world, opts) {
  const reckless = opts && opts.reckless;
  const ship = world.ship;
  if (!ship.alive) return null;

  // Target: nearest unpassed ring; gold counts closer when it is urgent.
  let target = null, bestD = Infinity;
  for (let i = 0; i < world.rings.length; i += 1) {
    const r = world.rings[i];
    if (r.passed) continue;
    let d = Math.hypot(r.x - ship.x, r.y - ship.y);
    if (r.gold && r.life < 5) d *= 0.6;
    if (d < bestD) { bestD = d; target = r; }
  }
  if (!target) return null;

  let ax = (target.x - ship.x) / (bestD || 1);
  let ay = (target.y - ship.y) / (bestD || 1);

  if (!reckless) {
    // Push away from wells whose danger zone the ship is heading into.
    const px = ship.x + ship.vx * 0.5, py = ship.y + ship.vy * 0.5;
    for (let i = 0; i < world.wells.length; i += 1) {
      const w = world.wells[i];
      const dx = px - w.x, dy = py - w.y;
      const d = Math.hypot(dx, dy);
      const dr = dangerRadius(w) + 40;
      if (d < dr && d > 1) {
        const f = (1 - d / dr) * 2.6;
        ax += (dx / d) * f; ay += (dy / d) * f;
      }
    }
    // And away from debris dead ahead.
    for (let i = 0; i < world.debris.length; i += 1) {
      const d0 = world.debris[i];
      const dx = px - d0.x, dy = py - d0.y;
      const d = Math.hypot(dx, dy);
      if (d < 80 && d > 1) {
        const f = (1 - d / 80) * 1.6;
        ax += (dx / d) * f; ay += (dy / d) * f;
      }
    }
  }

  const len = Math.hypot(ax, ay);
  if (len < 0.001) return null;
  return { x: ax / len, y: ay / len };
}

/** A fake input object the world can step, driven by the autopilot. */
export function pilotInput(world, opts) {
  const vec = autopilot(world, opts);
  return {
    keys: new Set(),
    justPressed: new Set(),
    pointer: { x: 0, y: 0, down: false, active: false },
    keyVector() { return vec; },
    pressed() { return false; },
    endTick() {},
  };
}
