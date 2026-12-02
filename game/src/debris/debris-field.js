// Debris field for a wave, kept clear of the ship's spawn.
import { field } from '../core/field.js';
import { debrisCount } from '../waves.js';
import { createDebris } from './debris.js';

export function layoutDebris(rng, wave) {
  const out = [];
  const n = debrisCount(wave);
  const spawnX = field.w / 2, spawnY = field.h - 90;
  let guard = 0;
  while (out.length < n && guard < 200) {
    guard += 1;
    const d = createDebris(rng);
    if (Math.hypot(d.x - spawnX, d.y - spawnY) < 150) continue;
    out.push(d);
  }
  return out;
}
