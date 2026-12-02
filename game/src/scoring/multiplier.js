// Risk multiplier: the closer you fly to a gravity well, the bigger
// it climbs, up to x5. It decays back toward x1 in open space, and the
// peak is remembered for the game-over screen.
import { CFG } from '../config.js';
import { dangerRadius } from '../physics/gravity.js';

export function createMultiplier() {
  return { value: 1, peak: 1 };
}

/** Target multiplier from the nearest well's distance, eased toward. */
export function updateMultiplier(m, nearest, nearestD, dt) {
  let target = 1;
  if (nearest) {
    const dr = dangerRadius(nearest);
    if (nearestD < dr) {
      target = 1 + (1 - nearestD / dr) * (CFG.MULT_MAX - 1);
    }
  }
  const rate = target > m.value ? 6 : 2.2;
  m.value += (target - m.value) * Math.min(1, rate * dt);
  if (m.value < 1) m.value = 1;
  if (m.value > CFG.MULT_MAX) m.value = CFG.MULT_MAX;
  if (m.value > m.peak) m.peak = m.value;
}
