// Wave director: sets a wave up, watches for the clear, pays the
// bonus and rolls into the next wave. Boss waves get their banner.
import { field } from '../core/field.js';
import { isBossWave } from '../waves.js';
import { layoutWells } from '../wells/well-field.js';
import { layoutRings } from '../rings/ring-field.js';
import { layoutDebris } from '../debris/debris-field.js';
import { showBanner } from './banner.js';

export function setupWave(world, wave) {
  world.wave = wave;
  world.wells = layoutWells(world.rng, wave);
  world.rings = layoutRings(world.rng, wave, world.wells);
  world.debris = layoutDebris(world.rng, wave);
  world.pickups.length = 0;
  world.spawner.shieldT = 0;
  world.spawner.overdriveT = 6;
  world.waveDelay = 0;
  if (isBossWave(wave)) {
    showBanner(world.banner, 'SUPERMASSIVE WELL', `WAVE ${wave} — the big one pulls everything`, 3.0);
  } else {
    showBanner(world.banner, `WAVE ${wave}`, wave >= 2 ? 'a gold ring hides near a well — 3x points' : 'clear every ring to advance', 2.2);
  }
}

/** True when every non-gold ring of the wave is passed. */
export function waveCleared(world) {
  for (let i = 0; i < world.rings.length; i += 1) {
    const r = world.rings[i];
    if (!r.gold && !r.passed) return false;
  }
  return true;
}

/** Pay the clear bonus and start the next wave after a short beat. */
export function onWaveClear(world) {
  world.waveDelay = 1.6;
  showBanner(world.banner, 'WAVE CLEAR', `bonus banked — wave ${world.wave + 1} incoming`, 1.6);
}
