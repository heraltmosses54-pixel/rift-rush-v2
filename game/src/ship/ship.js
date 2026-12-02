// The skiff: thrust, steering, overdrive, death. Same-frame response —
// a thrust key changes velocity in the same tick it is read.
import { CFG } from '../config.js';
import { field } from '../core/field.js';

export function createShip() {
  return {
    x: field.w / 2, y: field.h - 90,
    vx: 0, vy: 0, angle: -Math.PI / 2,
    thrusting: false,
    shield: false,
    overdriveT: 0,
    alive: true,
  };
}

/** Thrust vector from keys or pointer; null when the player coasts. */
export function steerVector(input, ship) {
  const kv = input.keyVector();
  if (kv) return kv;
  if (input.pointer.down) {
    const dx = input.pointer.x - ship.x, dy = input.pointer.y - ship.y;
    const d = Math.hypot(dx, dy);
    if (d > 14) return { x: dx / d, y: dy / d };
  }
  return null;
}

export function updateShip(ship, input, dt) {
  const over = ship.overdriveT > 0;
  if (over) ship.overdriveT = Math.max(0, ship.overdriveT - dt);
  const dir = steerVector(input, ship);
  ship.thrusting = dir !== null;
  if (dir) {
    const thrust = CFG.THRUST * (over ? CFG.OVERDRIVE_THRUST : 1);
    ship.vx += dir.x * thrust * dt;
    ship.vy += dir.y * thrust * dt;
    ship.angle = Math.atan2(dir.y, dir.x);
  }
  // Exponential drag, then the speed cap (higher under overdrive).
  const drag = Math.exp(-CFG.DRAG * dt);
  ship.vx *= drag; ship.vy *= drag;
  const max = CFG.MAX_SPEED * (over ? CFG.OVERDRIVE_SPEED : 1);
  const sp = Math.hypot(ship.vx, ship.vy);
  if (sp > max) { ship.vx = (ship.vx / sp) * max; ship.vy = (ship.vy / sp) * max; }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  // Soft walls: bounce off the field edge, losing a little speed.
  if (ship.x < CFG.SHIP_R) { ship.x = CFG.SHIP_R; ship.vx = Math.abs(ship.vx) * 0.5; }
  if (ship.x > field.w - CFG.SHIP_R) { ship.x = field.w - CFG.SHIP_R; ship.vx = -Math.abs(ship.vx) * 0.5; }
  if (ship.y < CFG.SHIP_R) { ship.y = CFG.SHIP_R; ship.vy = Math.abs(ship.vy) * 0.5; }
  if (ship.y > field.h - CFG.SHIP_R) { ship.y = field.h - CFG.SHIP_R; ship.vy = -Math.abs(ship.vy) * 0.5; }
}
