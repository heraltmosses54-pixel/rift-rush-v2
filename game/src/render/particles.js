// Particles: the ship's fading trail ribbon, burst star flares on
// pickups and deaths, and the gold flash when a gold ring pays out.
import { field } from '../core/field.js';

export function createParticles() {
  return { trail: [], bursts: [], flashes: [] };
}

export function pushTrail(p, x, y, overdrive) {
  p.trail.push({ x, y, t: 0, over: overdrive });
  if (p.trail.length > 42) p.trail.shift();
}

export function burst(p, x, y, color, n) {
  for (let i = 0; i < (n || 14); i += 1) {
    const a = (i / (n || 14)) * Math.PI * 2 + Math.random() * 0.5;
    const sp = 60 + Math.random() * 160;
    p.bursts.push({ x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp, t: 0, life: 0.6 + Math.random() * 0.4, color });
  }
}

export function goldFlash(p, x, y) {
  p.flashes.push({ x, y, t: 0, life: 0.7 });
}

export function updateParticles(p, dt) {
  for (let i = p.trail.length - 1; i >= 0; i -= 1) {
    p.trail[i].t += dt;
    if (p.trail[i].t > 0.5) p.trail.splice(i, 1);
  }
  for (let i = p.bursts.length - 1; i >= 0; i -= 1) {
    const b = p.bursts[i];
    b.t += dt; b.x += b.vx * dt; b.y += b.vy * dt;
    b.vx *= 0.96; b.vy *= 0.96;
    if (b.t >= b.life) p.bursts.splice(i, 1);
  }
  for (let i = p.flashes.length - 1; i >= 0; i -= 1) {
    p.flashes[i].t += dt;
    if (p.flashes[i].t >= p.flashes[i].life) p.flashes.splice(i, 1);
  }
}

export function drawParticles(ctx, p) {
  // Trail ribbon: fading line through the last positions.
  if (p.trail.length > 1) {
    ctx.save();
    ctx.lineCap = 'round';
    for (let i = 1; i < p.trail.length; i += 1) {
      const a = p.trail[i];
      const b = p.trail[i - 1];
      const f = 1 - a.t / 0.5;
      ctx.strokeStyle = a.over ? `rgba(255,80,216,${0.55 * f})` : `rgba(122,226,255,${0.45 * f})`;
      ctx.lineWidth = 3.5 * f + 0.5;
      ctx.beginPath(); ctx.moveTo(b.x, b.y); ctx.lineTo(a.x, a.y); ctx.stroke();
    }
    ctx.restore();
  }
  // Burst star flares.
  for (let i = 0; i < p.bursts.length; i += 1) {
    const b = p.bursts[i];
    const f = 1 - b.t / b.life;
    ctx.save();
    ctx.globalAlpha = f;
    ctx.fillStyle = b.color;
    ctx.translate(b.x, b.y);
    ctx.rotate(b.t * 6);
    const s = 5 * f + 1;
    ctx.fillRect(-s, -1, s * 2, 2);
    ctx.fillRect(-1, -s, 2, s * 2);
    ctx.restore();
  }
  // Gold flashes: expanding rings.
  for (let i = 0; i < p.flashes.length; i += 1) {
    const fl = p.flashes[i];
    const f = fl.t / fl.life;
    ctx.save();
    ctx.globalAlpha = 1 - f;
    ctx.strokeStyle = '#ffd24a';
    ctx.lineWidth = 4 * (1 - f) + 1;
    ctx.beginPath(); ctx.arc(fl.x, fl.y, 20 + f * 70, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
}
