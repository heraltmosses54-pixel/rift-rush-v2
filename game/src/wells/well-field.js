// Well layout for a wave: scattered normal wells, kept clear of the
// ship's spawn and of each other; boss waves get the boss + one normal.
import { field } from '../core/field.js';
import { wellCount, isBossWave } from '../waves.js';
import { normalWell } from './well.js';
import { bossWell } from './boss-well.js';

function farEnough(x, y, wells, minD) {
  for (let i = 0; i < wells.length; i += 1) {
    const dx = x - wells[i].x, dy = y - wells[i].y;
    if (dx * dx + dy * dy < minD * minD) return false;
  }
  return true;
}

export function layoutWells(rng, wave) {
  const wells = [];
  const spawnX = field.w / 2, spawnY = field.h - 90;
  if (isBossWave(wave)) {
    wells.push(bossWell(field.w / 2, field.h * 0.38));
    // One normal well off to the side, so the boss is not the only pull.
    wells.push(normalWell(field.w * 0.16, field.h * 0.72));
    return wells;
  }
  const n = wellCount(wave);
  let guard = 0;
  while (wells.length < n && guard < 300) {
    guard += 1;
    const x = rng.range(90, field.w - 90);
    const y = rng.range(80, field.h - 160);
    const ds = Math.hypot(x - spawnX, y - spawnY);
    if (ds < 190) continue;
    if (!farEnough(x, y, wells, 170)) continue;
    wells.push(normalWell(x, y));
  }
  return wells;
}
