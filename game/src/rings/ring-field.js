// Ring layout for a wave: normal rings scattered clear of wells, one
// gold ring from wave 2, and boss-wave rings orbiting the supermassive
// well. A collapsed ring reforms at a fresh spot.
import { field } from '../core/field.js';
import { ringCount, hasGoldRing, isBossWave, bossRingCount } from '../waves.js';
import { createRing } from './ring.js';
import { createGoldRing } from './gold-ring.js';

function clearOfWells(x, y, wells, minD) {
  for (let i = 0; i < wells.length; i += 1) {
    const dx = x - wells[i].x, dy = y - wells[i].y;
    if (dx * dx + dy * dy < minD * minD) return false;
  }
  return true;
}

function scatterSpot(rng, wells, minWellD) {
  for (let g = 0; g < 200; g += 1) {
    const x = rng.range(70, field.w - 70);
    const y = rng.range(70, field.h - 70);
    if (clearOfWells(x, y, wells, minWellD)) return { x, y };
  }
  return { x: field.w / 2, y: 120 };
}

export function layoutRings(rng, wave, wells) {
  const rings = [];
  if (isBossWave(wave)) {
    const boss = wells.find((w) => w.kind === 'boss');
    const n = bossRingCount();
    for (let i = 0; i < n; i += 1) {
      const a = (i / n) * Math.PI * 2;
      const orbitR = boss.r + 130 + (i % 2) * 55;
      rings.push(createRing(
        boss.x + Math.cos(a) * orbitR,
        boss.y + Math.sin(a) * orbitR,
        false,
        { cx: boss.x, cy: boss.y, radius: orbitR, a, speed: 0.22 + (i % 2) * 0.08 },
      ));
    }
    return rings;
  }
  const n = ringCount(wave);
  for (let i = 0; i < n; i += 1) {
    const s = scatterSpot(rng, wells, 110);
    rings.push(createRing(s.x, s.y, false, null));
  }
  if (hasGoldRing(wave)) {
    // Gold ring near a well, not in open space: the risk is the point.
    const w = wells[Math.floor(rng.next() * wells.length)];
    const a = rng.range(0, Math.PI * 2);
    const d = (w ? w.r : 26) + 95;
    const gx = Math.min(field.w - 60, Math.max(60, (w ? w.x : field.w / 2) + Math.cos(a) * d));
    const gy = Math.min(field.h - 60, Math.max(60, (w ? w.y : 140) + Math.sin(a) * d));
    rings.push(createGoldRing(gx, gy));
  }
  return rings;
}

/** Reform a collapsed ring at a fresh spot, full life, same kind. */
export function reformRing(rng, ring, wells) {
  const s = scatterSpot(rng, wells, 110);
  ring.x = s.x; ring.y = s.y;
  ring.life = ring.maxLife;
  ring.passed = false;
  ring.orbit = null;
}
