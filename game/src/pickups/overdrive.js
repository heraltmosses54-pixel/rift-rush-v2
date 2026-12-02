// Overdrive pickup: a magenta bolt. Grab it for double thrust + 1.5x
// max speed for 5 seconds — the burn that lets you reach a gold ring
// before it collapses, or outrun a boss well's pull. The mid-flight
// choice: grab it or keep your line.
import { CFG } from '../config.js';

export function createOverdrivePickup(x, y) {
  return { x, y, r: CFG.PICKUP_R, kind: 'overdrive', phase: 0, bob: 0 };
}

export function updateOverdrivePickup(p, dt) {
  p.phase += dt * 4;
  p.bob = Math.sin(p.phase) * 3;
}

/** Apply overdrive to the ship. */
export function applyOverdrive(ship) {
  ship.overdriveT = CFG.OVERDRIVE_SECS;
}

/** True while overdrive is burning. */
export function overdriveActive(ship) {
  return ship.overdriveT > 0;
}
