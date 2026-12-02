// Shield pickup: a green pulsing ring with a star core. Grab it and the
// next fatal hit is absorbed instead of killing you.
import { CFG } from '../config.js';

export function createShieldPickup(x, y) {
  return { x, y, r: CFG.PICKUP_R, kind: 'shield', phase: 0, bob: 0 };
}

export function updateShieldPickup(p, dt) {
  p.phase += dt * 3;
  p.bob = Math.sin(p.phase) * 3;
}
