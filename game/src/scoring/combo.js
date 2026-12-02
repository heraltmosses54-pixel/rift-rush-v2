// Combo: chaining near-misses and ring passes. Every ring pays
// (1 + 0.25 x combo), so a chain is a real scoring strategy, not just
// a counter. A collapsed ring or a death resets it to zero.
import { CFG } from '../config.js';

export function createCombo() {
  return { n: 0, best: 0 };
}

export function bumpCombo(c) {
  c.n += 1;
  if (c.n > c.best) c.best = c.n;
}

/** Pay factor for the current combo. */
export function comboFactor(c) {
  return 1 + CFG.COMBO_PAY * c.n;
}

export function resetCombo(c) {
  c.n = 0;
}
