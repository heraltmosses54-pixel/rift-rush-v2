// Pickup spawning: one shield on the field (respawns after being
// taken), one overdrive every ~20 seconds. Spots stay clear of wells.
import { CFG } from '../config.js';
import { field } from '../core/field.js';
import { createShieldPickup } from './shield.js';
import { createOverdrivePickup } from './overdrive.js';

export function createSpawner() {
  return { shieldT: 0, overdriveT: 6 };
}

function spot(rng, wells) {
  for (let g = 0; g < 120; g += 1) {
    const x = rng.range(60, field.w - 60);
    const y = rng.range(60, field.h - 60);
    let ok = true;
    for (let i = 0; i < wells.length; i += 1) {
      const dx = x - wells[i].x, dy = y - wells[i].y;
      if (dx * dx + dy * dy < 130 * 130) { ok = false; break; }
    }
    if (ok) return { x, y };
  }
  return { x: field.w / 2, y: 110 };
}

/** Advance timers; spawn what is due into `pickups`. */
export function updateSpawner(spawner, pickups, wells, rng, dt) {
  spawner.shieldT -= dt;
  spawner.overdriveT -= dt;
  const hasShield = pickups.some((p) => p.kind === 'shield');
  const hasOver = pickups.some((p) => p.kind === 'overdrive');
  if (!hasShield && spawner.shieldT <= 0) {
    const s = spot(rng, wells);
    pickups.push(createShieldPickup(s.x, s.y));
    spawner.shieldT = CFG.SHIELD_RESPAWN;
  }
  if (!hasOver && spawner.overdriveT <= 0) {
    const s = spot(rng, wells);
    pickups.push(createOverdrivePickup(s.x, s.y));
    spawner.overdriveT = CFG.OVERDRIVE_EVERY;
  }
}
