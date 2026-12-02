// Fixed-timestep driver: the simulation always steps at 60 Hz, however
// fast or slow the display refreshes.
import { CFG } from '../config.js';

export function createClock() {
  return { acc: 0, last: 0 };
}

/** Call once per animation frame; `step` runs 0+ fixed ticks. */
export function pumpClock(clock, now, step) {
  if (clock.last === 0) clock.last = now;
  let dt = (now - clock.last) / 1000;
  clock.last = now;
  if (dt > 0.25) dt = 0.25; // tab was hidden; don't spiral
  clock.acc += dt;
  let n = 0;
  while (clock.acc >= CFG.STEP && n < 5) {
    step(CFG.STEP);
    clock.acc -= CFG.STEP;
    n += 1;
  }
  if (n === 5) clock.acc = 0;
}
