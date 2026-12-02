// The skiff: cyan glow halo, a dart hull, a 3-layer engine flame while
// thrusting, and the shield bubble (double ring + highlight arc) while
// a shield is held. Magenta trail while overdrive burns.
import { CFG } from '../config.js';

export function drawShip(ctx, ship, t) {
  ctx.save();
  ctx.translate(ship.x, ship.y);
  // Glow halo.
  const halo = ctx.createRadialGradient(0, 0, 0, 0, 0, 30);
  halo.addColorStop(0, ship.overdriveT > 0 ? 'rgba(255,80,220,0.35)' : 'rgba(80,220,255,0.30)');
  halo.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = halo;
  ctx.beginPath(); ctx.arc(0, 0, 30, 0, Math.PI * 2); ctx.fill();
  ctx.rotate(ship.angle);
  // Engine flame, three layers, flickering.
  if (ship.thrusting) {
    const f = 1 + 0.25 * Math.sin(t * 40);
    const flame = (len, w, color) => {
      ctx.fillStyle = color;
      ctx.beginPath();
      ctx.moveTo(-8, -w); ctx.lineTo(-8 - len * f, 0); ctx.lineTo(-8, w);
      ctx.closePath(); ctx.fill();
    };
    flame(26, 7, 'rgba(255,150,40,0.85)');
    flame(19, 5, 'rgba(255,220,90,0.9)');
    flame(12, 3, 'rgba(255,255,220,0.95)');
  }
  // Hull: a dart.
  ctx.fillStyle = '#bfefff';
  ctx.strokeStyle = '#37b6e8';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(16, 0); ctx.lineTo(-10, -9); ctx.lineTo(-5, 0); ctx.lineTo(-10, 9);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#0b2030';
  ctx.beginPath(); ctx.arc(5, 0, 3.4, 0, Math.PI * 2); ctx.fill();
  ctx.restore();

  // Shield bubble: double ring with a highlight arc.
  if (ship.shield) {
    ctx.save();
    ctx.translate(ship.x, ship.y);
    const pulse = 1 + 0.06 * Math.sin(t * 5);
    ctx.strokeStyle = 'rgba(120,255,170,0.85)';
    ctx.lineWidth = 2;
    ctx.beginPath(); ctx.arc(0, 0, 22 * pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(120,255,170,0.4)';
    ctx.beginPath(); ctx.arc(0, 0, 26 * pulse, 0, Math.PI * 2); ctx.stroke();
    ctx.strokeStyle = 'rgba(255,255,255,0.9)';
    ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.arc(0, 0, 22 * pulse, -2.4, -1.2); ctx.stroke();
    ctx.restore();
  }
}
