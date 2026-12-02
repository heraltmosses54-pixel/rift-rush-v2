// Debris: drifting rocks. Touch one and you shatter — unless a shield
// eats the hit. Slow, readable drift, never a surprise spawn on the ship.
import { CFG } from '../config.js';
import { field } from '../core/field.js';

export function createDebris(rng) {
  const r = rng.range(CFG.DEBRIS_R_MIN, CFG.DEBRIS_R_MAX);
  const verts = [];
  const n = 7;
  for (let i = 0; i < n; i += 1) verts.push(rng.range(0.75, 1.15));
  return {
    x: rng.range(40, field.w - 40), y: rng.range(40, field.h - 40),
    vx: rng.range(-26, 26), vy: rng.range(-20, 20),
    r, rot: rng.range(0, Math.PI * 2), vr: rng.range(-0.7, 0.7),
    verts,
  };
}

export function updateDebris(d, dt) {
  d.x += d.vx * dt; d.y += d.vy * dt; d.rot += d.vr * dt;
  if (d.x < d.r) { d.x = d.r; d.vx = Math.abs(d.vx); }
  if (d.x > field.w - d.r) { d.x = field.w - d.r; d.vx = -Math.abs(d.vx); }
  if (d.y < d.r) { d.y = d.r; d.vy = Math.abs(d.vy); }
  if (d.y > field.h - d.r) { d.y = field.h - d.r; d.vy = -Math.abs(d.vy); }
}
