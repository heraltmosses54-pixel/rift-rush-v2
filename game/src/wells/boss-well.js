// The supermassive well: the boss of every 5th wave. One huge well
// (radius ~90, far stronger pull) that dominates the field for the wave,
// with rings orbiting it. The screenshot wow moment.
import { CFG } from '../config.js';
import { createWell } from './well.js';

export function bossWell(x, y) {
  return createWell(x, y, CFG.BOSS_R, CFG.BOSS_STRENGTH, 'boss');
}

/** Death text for being swallowed by the boss (distinct from a normal well). */
export function bossDeathCause() {
  return 'SWALLOWED BY THE SUPERMASSIVE WELL';
}
