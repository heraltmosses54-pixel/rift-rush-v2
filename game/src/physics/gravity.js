// Real inverse-square gravity: a = strength / (d^2 + soft), capped.
// The closer you fly, the harder it pulls — and the higher your
// multiplier climbs, so skimming is the risk/reward core.
import { CFG } from '../config.js';

/**
 * Total pull on a point from every well. Returns the acceleration and
 * the nearest well with its distance, so the multiplier and near-miss
 * systems can read the same numbers.
 */
export function gravityAt(x, y, wells) {
  let ax = 0, ay = 0;
  let nearest = null, nearestD = Infinity;
  for (let i = 0; i < wells.length; i += 1) {
    const w = wells[i];
    const dx = w.x - x, dy = w.y - y;
    const d2 = dx * dx + dy * dy;
    const d = Math.sqrt(d2);
    if (d < nearestD) { nearestD = d; nearest = w; }
    const cap = w.kind === 'boss' ? CFG.BOSS_MAX_PULL : CFG.WELL_MAX_PULL;
    let a = w.strength / (d2 + CFG.WELL_SOFT);
    if (a > cap) a = cap;
    if (d > 0.001) { ax += (dx / d) * a; ay += (dy / d) * a; }
  }
  return { ax, ay, nearest, nearestD };
}

/** Danger radius of a well: inside it, near-misses and multiplier count. */
export function dangerRadius(well) {
  return well.r * CFG.DANGER_MULT;
}
