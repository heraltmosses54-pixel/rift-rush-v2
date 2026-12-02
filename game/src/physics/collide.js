// Circle tests shared by rings, debris and pickups.
import { CFG } from '../config.js';

export function circleHit(ax, ay, ar, bx, by, br) {
  const dx = ax - bx, dy = ay - by;
  const r = ar + br;
  return dx * dx + dy * dy < r * r;
}

/** True when the ship is inside a ring's gate (the pass counts). */
export function ringPass(ship, ring) {
  const dx = ship.x - ring.x, dy = ship.y - ring.y;
  const r = ring.r * CFG.RING_PASS_R;
  return dx * dx + dy * dy < r * r;
}

/** True when the ship is inside a well's event horizon (death). */
export function swallowed(ship, well) {
  return circleHit(ship.x, ship.y, CFG.SHIP_R * 0.6, well.x, well.y, well.r * 0.85);
}
