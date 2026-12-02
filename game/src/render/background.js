// The rift backdrop: seeded stars (some 4-point sparkles, some blue or
// amber), a cover-fit nebula of soft radial glows, and a vignette. The
// stars are generated once per seed so the backdrop is stable.
import { field } from '../core/field.js';
import { makeRng } from '../core/random.js';

export function createBackground(seed) {
  const rng = makeRng(seed ^ 0x9e3779b9);
  const stars = [];
  for (let i = 0; i < 175; i += 1) {
    stars.push({
      x: rng.range(0, 1), y: rng.range(0, 1),
      r: rng.range(0.5, 1.9),
      sparkle: rng.chance(0.22),
      tint: rng.pick(['#ffffff', '#ffffff', '#9ecbff', '#ffd9a0']),
      tw: rng.range(0, Math.PI * 2),
    });
  }
  const glows = [];
  for (let i = 0; i < 5; i += 1) {
    glows.push({
      x: rng.range(0.1, 0.9), y: rng.range(0.1, 0.9),
      r: rng.range(0.25, 0.5),
      color: rng.pick(['rgba(110,75,220,0.32)', 'rgba(40,120,185,0.29)', 'rgba(195,65,155,0.24)', 'rgba(50,160,145,0.22)']),
    });
  }
  return { stars, glows };
}

export function drawBackground(ctx, bg, t) {
  const g = ctx.createLinearGradient(0, 0, 0, field.h);
  g.addColorStop(0, '#0a0a24');
  g.addColorStop(0.55, '#100830');
  g.addColorStop(1, '#1a0c3a');
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, field.w, field.h);
  for (let i = 0; i < bg.glows.length; i += 1) {
    const gl = bg.glows[i];
    const rg = ctx.createRadialGradient(gl.x * field.w, gl.y * field.h, 0, gl.x * field.w, gl.y * field.h, gl.r * field.w);
    rg.addColorStop(0, gl.color);
    rg.addColorStop(1, 'rgba(0,0,0,0)');
    ctx.fillStyle = rg;
    ctx.fillRect(0, 0, field.w, field.h);
  }
  for (let i = 0; i < bg.stars.length; i += 1) {
    const s = bg.stars[i];
    const a = 0.55 + 0.45 * Math.sin(t * 1.3 + s.tw);
    ctx.globalAlpha = a;
    ctx.fillStyle = s.tint;
    const x = s.x * field.w, y = s.y * field.h;
    if (s.sparkle) {
      ctx.beginPath();
      ctx.moveTo(x, y - s.r * 3); ctx.lineTo(x + s.r * 0.7, y - s.r * 0.7);
      ctx.lineTo(x + s.r * 3, y); ctx.lineTo(x + s.r * 0.7, y + s.r * 0.7);
      ctx.lineTo(x, y + s.r * 3); ctx.lineTo(x - s.r * 0.7, y + s.r * 0.7);
      ctx.lineTo(x - s.r * 3, y); ctx.lineTo(x - s.r * 0.7, y - s.r * 0.7);
      ctx.closePath(); ctx.fill();
    } else {
      ctx.beginPath(); ctx.arc(x, y, s.r, 0, Math.PI * 2); ctx.fill();
    }
  }
  ctx.globalAlpha = 1;
}
