// Wells: an accretion disc (tilted glowing ellipse + spiral arms), a
// violet halo, a deep-purple gradient core and a bright photon rim.
// The boss is bigger, redder, and gets a pulsing danger ring.
import { dangerRadius } from '../physics/gravity.js';

export function drawWell(ctx, well, t) {
  const boss = well.kind === 'boss';
  const pulse = 1 + 0.05 * Math.sin(t * 2 + well.phase);
  const r = well.r * pulse;
  ctx.save();
  ctx.translate(well.x, well.y);
  // Violet halo.
  const halo = ctx.createRadialGradient(0, 0, r * 0.4, 0, 0, r * 2.4);
  halo.addColorStop(0, boss ? 'rgba(255,70,90,0.30)' : 'rgba(150,90,255,0.28)');
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.beginPath(); ctx.arc(0, 0, r * 2.4, 0, Math.PI * 2); ctx.fill();
  // Accretion disc: tilted ellipse + spiral arms.
  ctx.save();
  ctx.rotate(-0.5);
  ctx.scale(1, 0.38);
  const disc = ctx.createRadialGradient(0, 0, r * 0.7, 0, 0, r * 2.1);
  disc.addColorStop(0, boss ? 'rgba(255,180,90,0.85)' : 'rgba(255,200,120,0.8)');
  disc.addColorStop(0.55, boss ? 'rgba(255,90,60,0.45)' : 'rgba(180,120,255,0.4)');
  disc.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = disc;
  ctx.beginPath(); ctx.arc(0, 0, r * 2.1, 0, Math.PI * 2); ctx.fill();
  ctx.restore();
  // Spiral arms.
  ctx.strokeStyle = boss ? 'rgba(255,160,80,0.55)' : 'rgba(200,160,255,0.5)';
  ctx.lineWidth = 2;
  for (let a = 0; a < 2; a += 1) {
    ctx.beginPath();
    for (let s = 0; s <= 20; s += 1) {
      const ang = (a * Math.PI) + (s / 20) * Math.PI * 1.6 + t * 0.4;
      const rr = r * (0.9 + (s / 20) * 1.1);
      const x = Math.cos(ang) * rr, y = Math.sin(ang) * rr * 0.45;
      if (s === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
  // Deep-purple core + bright photon rim.
  const core = ctx.createRadialGradient(0, 0, 0, 0, 0, r);
  core.addColorStop(0, '#050208');
  core.addColorStop(0.75, boss ? '#3a0a18' : '#1c0b3d');
  core.addColorStop(1, boss ? '#7a1e2e' : '#3d1a6e');
  ctx.fillStyle = core;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = boss ? '#ffb066' : '#d9b8ff';
  ctx.lineWidth = boss ? 3.5 : 2.5;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.stroke();
  ctx.restore();

  // Boss danger ring: the pull zone, dashed and pulsing.
  if (boss) {
    const dr = dangerRadius(well);
    ctx.save();
    ctx.strokeStyle = `rgba(255,90,90,${0.25 + 0.15 * Math.sin(t * 3)})`;
    ctx.setLineDash([10, 8]);
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(well.x, well.y, dr, 0, Math.PI * 2); ctx.stroke();
    ctx.restore();
  }
}
