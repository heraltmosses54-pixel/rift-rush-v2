// A gravity well: position, radius, pull, pulse phase. The visual is
// an accretion disc + halo + photon rim (see render/draw-well.js).
import { CFG } from '../config.js';

export function createWell(x, y, r, strength, kind) {
  return { x, y, r, strength, kind: kind || 'well', phase: Math.random() * Math.PI * 2 };
}

/** Normal well: radius and pull from the config. */
export function normalWell(x, y) {
  return createWell(x, y, CFG.WELL_R, CFG.WELL_STRENGTH, 'well');
}

export function updateWell(well, dt) {
  well.phase += dt * 1.4;
}
