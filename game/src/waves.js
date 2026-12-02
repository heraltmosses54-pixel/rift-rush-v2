// Wave composition: how many of each thing a wave holds. Boss waves
// (every 5th) replace the normal well field with one supermassive well
// plus a single normal well, and fewer debris — the boss IS the wave.
import { CFG } from './config.js';

/** Number of normal wells on a non-boss wave. */
export function wellCount(wave) {
  return Math.min(1 + wave, 5);
}

/** Number of normal rings on a wave (gold ring is extra, from wave 2). */
export function ringCount(wave) {
  return 3 + Math.min(wave, 4);
}

/** Number of debris rocks on a wave. */
export function debrisCount(wave) {
  if (wave % CFG.BOSS_EVERY === 0) return 6;
  return Math.min(2 + wave * 2, 14);
}

/** Rings orbiting the boss well on a boss wave. */
export function bossRingCount() {
  return CFG.BOSS_ORBIT_RINGS;
}

/** True when this wave is a boss wave. */
export function isBossWave(wave) {
  return wave % CFG.BOSS_EVERY === 0;
}

/** True when this wave carries a gold ring (wave 2 and up). */
export function hasGoldRing(wave) {
  return wave >= 2;
}
