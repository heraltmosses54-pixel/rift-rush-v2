// The HUD: score big at top centre, lives in the top-left corner,
// wave number top-right, combo + risk multiplier under the score, the
// overdrive burn bar, the wave banner, floating score popups, and the
// predicted slingshot arc with the multiplier it would earn. The play
// field stays the hero — no panels cover the game.
import { field } from '../core/field.js';
import { predictArc } from '../physics/arc.js';
import { bannerVisible } from '../waves/banner.js';
import { overdriveActive } from '../pickups/overdrive.js';

function livesIcon(ctx, x, y, scale) {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale, scale);
  ctx.fillStyle = '#bfefff';
  ctx.strokeStyle = '#37b6e8';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(10, 0); ctx.lineTo(-7, -6); ctx.lineTo(-3, 0); ctx.lineTo(-7, 6);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.restore();
}

export function drawHud(ctx, world) {
  const { ship, score, mult, combo, wave } = world;
  ctx.save();
  ctx.textBaseline = 'top';

  // Score, top centre, big.
  ctx.textAlign = 'center';
  ctx.font = 'bold 34px sans-serif';
  ctx.fillStyle = 'rgba(0,0,0,0.45)';
  ctx.fillText(String(score.value), field.w / 2 + 2, 12);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(String(score.value), field.w / 2, 10);
  ctx.font = 'bold 11px sans-serif';
  ctx.fillStyle = '#9ecbff';
  ctx.fillText('SCORE', field.w / 2, 46);

  // Lives, top-left corner.
  ctx.textAlign = 'left';
  ctx.font = 'bold 12px sans-serif';
  ctx.fillStyle = '#9ecbff';
  ctx.fillText('SKIFFS', 16, 14);
  for (let i = 0; i < world.lives; i += 1) livesIcon(ctx, 26 + i * 26, 40, 1);
  if (ship.shield) {
    ctx.fillStyle = '#7dffab';
    ctx.fillText('SHIELD READY', 16, 58);
  }

  // Wave number, top-right.
  ctx.textAlign = 'right';
  ctx.font = 'bold 13px sans-serif';
  ctx.fillStyle = '#9ecbff';
  ctx.fillText('WAVE', field.w - 16, 14);
  ctx.font = 'bold 30px sans-serif';
  ctx.fillStyle = '#ffffff';
  ctx.fillText(String(wave), field.w - 16, 28);

  // Combo + risk multiplier, under the score.
  const cx = field.w / 2;
  ctx.textAlign = 'center';
  if (combo.n > 0) {
    ctx.font = 'bold 17px sans-serif';
    ctx.fillStyle = '#ffe27a';
    ctx.fillText(`COMBO x${combo.n}  ·  pays x${(1 + 0.25 * combo.n).toFixed(2)}`, cx, 66);
  }
  ctx.font = 'bold 15px sans-serif';
  ctx.fillStyle = mult.value > 1.5 ? '#ff9d5c' : '#c9d6ff';
  ctx.fillText(`RISK x${mult.value.toFixed(1)}`, cx, 88);

  // Overdrive burn bar.
  if (overdriveActive(ship)) {
    const w = 150, frac = ship.overdriveT / 5;
    ctx.fillStyle = 'rgba(0,0,0,0.5)';
    ctx.fillRect(cx - w / 2, 112, w, 10);
    ctx.fillStyle = '#ff4fd8';
    ctx.fillRect(cx - w / 2, 112, w * frac, 10);
    ctx.font = 'bold 11px sans-serif';
    ctx.fillStyle = '#ffd7f6';
    ctx.fillText('OVERDRIVE', cx, 124);
  }

  // Wave banner.
  if (bannerVisible(world.banner)) {
    const b = world.banner;
    const a = b.t < 0.3 ? b.t / 0.3 : (b.t > b.dur - 0.4 ? Math.max(0, (b.dur - b.t) / 0.4) : 1);
    ctx.globalAlpha = a;
    ctx.font = 'bold 40px sans-serif';
    ctx.fillStyle = '#ffffff';
    ctx.fillText(b.text, cx, field.h * 0.3);
    if (b.sub) {
      ctx.font = '16px sans-serif';
      ctx.fillStyle = '#c9d6ff';
      ctx.fillText(b.sub, cx, field.h * 0.3 + 48);
    }
    ctx.globalAlpha = 1;
  }

  // Slingshot arc (dotted) + the multiplier it would earn.
  if (world.screen === 'play' && ship.alive) {
    const pts = predictArc(ship, world.wells);
    ctx.strokeStyle = 'rgba(255,255,255,0.35)';
    ctx.setLineDash([2, 7]);
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(ship.x, ship.y);
    for (let i = 0; i < pts.length; i += 3) ctx.lineTo(pts[i].x, pts[i].y);
    ctx.stroke();
    ctx.setLineDash([]);
    const end = pts[pts.length - 1];
    if (end && mult.value > 1.2) {
      ctx.font = 'bold 13px sans-serif';
      ctx.fillStyle = '#ff9d5c';
      ctx.fillText(`x${mult.value.toFixed(1)} if you skim it`, Math.min(field.w - 90, Math.max(90, end.x)), Math.min(field.h - 24, Math.max(24, end.y - 14)));
    }
  }

  // Floating score popups.
  ctx.font = 'bold 16px sans-serif';
  for (let i = 0; i < score.popups.length; i += 1) {
    const p = score.popups[i];
    ctx.globalAlpha = Math.max(0, 1 - p.t / p.life);
    ctx.fillStyle = p.color;
    ctx.fillText(p.text, p.x, p.y);
  }
  ctx.globalAlpha = 1;
  ctx.restore();
}
