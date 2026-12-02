// Gold rings: from wave 2, one per wave. Worth 3x a normal ring, but
// they collapse twice as fast — the wave's risk/reward choice, brighter
// gold with a GOLD flash so the player chooses every wave.
import { CFG } from '../config.js';
import { createRing } from './ring.js';

export function createGoldRing(x, y) {
  return createRing(x, y, true, null);
}

/** Base points of a gold ring (3x a normal ring). */
export function goldBase() {
  return CFG.GOLD_BASE;
}
