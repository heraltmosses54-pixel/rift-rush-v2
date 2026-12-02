// A ring gate: fly through it before it collapses. A collapsed ring
// costs your combo and reforms elsewhere. Rings slowly spin; boss-wave
// rings orbit the supermassive well instead of sitting still.
import { CFG } from '../config.js';

export function createRing(x, y, gold, orbit) {
  const life = CFG.RING_LIFE * (gold ? CFG.GOLD_LIFE_MULT : 1);
  return {
    x, y, r: CFG.RING_R, gold: !!gold,
    life, maxLife: life,
    passed: false, angle: 0, spin: 0.35,
    orbit: orbit || null, // {cx, cy, radius, a, speed} for boss orbits
  };
}

export function updateRing(ring, dt) {
  ring.angle += ring.spin * dt;
  if (ring.orbit) {
    ring.orbit.a += ring.orbit.speed * dt;
    ring.x = ring.orbit.cx + Math.cos(ring.orbit.a) * ring.orbit.radius;
    ring.y = ring.orbit.cy + Math.sin(ring.orbit.a) * ring.orbit.radius;
  }
  if (!ring.passed) ring.life -= dt;
}

/** True when the ring has run out of time. */
export function ringCollapsed(ring) {
  return !ring.passed && ring.life <= 0;
}
