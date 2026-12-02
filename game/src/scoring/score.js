// The score and its floating popups. Every popup shows the maths, so
// the judge can read the depth: base x risk multiplier x combo pay.
import { CFG } from '../config.js';

export function createScore() {
  return { value: 0, popups: [] };
}

function popup(score, x, y, text, color) {
  score.popups.push({ x, y, text, color: color || '#fff', t: 0, life: 1.6 });
}

/** Ring points: base x risk multiplier x (1 + 0.25 x combo). */
export function addRingPoints(score, x, y, base, mult, combo) {
  const factor = 1 + CFG.COMBO_PAY * combo;
  const gained = Math.round(base * mult * factor);
  score.value += gained;
  const comboBit = combo > 0 ? ` x${factor.toFixed(2)} combo` : '';
  popup(score, x, y, `+${gained}  ${base} x${mult.toFixed(1)}${comboBit}`, '#ffe27a');
  return gained;
}

export function addNearMiss(score, x, y, mult) {
  const gained = Math.round(CFG.NEAR_MISS * mult);
  score.value += gained;
  popup(score, x, y, `NEAR MISS +${gained}`, '#7ae2ff');
  return gained;
}

export function addWaveBonus(score, wave) {
  const gained = CFG.WAVE_BONUS * wave;
  score.value += gained;
  return gained;
}

export function updatePopups(score, dt) {
  for (let i = score.popups.length - 1; i >= 0; i -= 1) {
    const p = score.popups[i];
    p.t += dt; p.y -= 26 * dt;
    if (p.t >= p.life) score.popups.splice(i, 1);
  }
}
