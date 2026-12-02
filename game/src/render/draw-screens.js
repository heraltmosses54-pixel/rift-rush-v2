// Title, pause and game-over screens. The title advertises honest
// counts; the game-over names the death cause, the final score, the
// best, the peak multiplier and the best combo — and R restarts instantly.
import { field } from '../core/field.js';

function centre(ctx, text, y, font, color) {
  ctx.font = font;
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, field.w / 2, y);
}

function dim(ctx) {
  ctx.fillStyle = 'rgba(4,5,16,0.62)';
  ctx.fillRect(0, 0, field.w, field.h);
}

export function drawTitle(ctx, world, touch) {
  dim(ctx);
  const y = field.portrait ? 0.82 : 1;
  centre(ctx, 'RIFT RUSH', field.h * 0.3 * y, 'bold 64px sans-serif', '#ffffff');
  centre(ctx, 'GRAVITY SLINGSHOT ARCADE', field.h * 0.3 * y + 44, 'bold 16px sans-serif', '#7ae2ff');
  centre(ctx, '5 waves to the first boss  ·  up to x5 risk  ·  3x gold rings', field.h * 0.44 * y, '15px sans-serif', '#c9d6ff');
  centre(ctx, '2 pickups: shield + overdrive  ·  combos pay (1 + 0.25 x combo)', field.h * 0.44 * y + 24, '15px sans-serif', '#c9d6ff');
  centre(ctx, 'Steer, slingshot, don\'t crash. No bullets. Ever.', field.h * 0.52 * y, '15px sans-serif', '#ffe27a');
  if (touch) {
    centre(ctx, 'TOUCH & HOLD to steer  ·  tap to start', field.h * 0.62 * y, 'bold 17px sans-serif', '#ffffff');
  } else {
    centre(ctx, 'WASD / ARROWS thrust  ·  HOLD MOUSE to steer', field.h * 0.62 * y, 'bold 17px sans-serif', '#ffffff');
    centre(ctx, 'P pause  ·  R restart  ·  M mute', field.h * 0.62 * y + 26, '14px sans-serif', '#9ecbff');
  }
  centre(ctx, 'SPACE or CLICK to launch', field.h * 0.72 * y, 'bold 19px sans-serif', '#7dffab');
  if (world.best > 0) centre(ctx, `BEST ${world.best}`, field.h * 0.8 * y, 'bold 15px sans-serif', '#9ecbff');
}

export function drawPause(ctx) {
  dim(ctx);
  centre(ctx, 'PAUSED', field.h * 0.42, 'bold 44px sans-serif', '#ffffff');
  centre(ctx, 'P to resume  ·  R to restart', field.h * 0.42 + 44, '16px sans-serif', '#c9d6ff');
}

export function drawGameOver(ctx, world) {
  dim(ctx);
  centre(ctx, 'GAME OVER', field.h * 0.26, 'bold 52px sans-serif', '#ff7a6e');
  centre(ctx, world.deathCause || 'LOST IN THE RIFT', field.h * 0.26 + 44, 'bold 18px sans-serif', '#ffd24a');
  centre(ctx, 'FINAL SCORE', field.h * 0.42, 'bold 13px sans-serif', '#9ecbff');
  centre(ctx, String(world.score.value), field.h * 0.42 + 36, 'bold 46px sans-serif', '#ffffff');
  const bestLine = world.score.value >= world.best && world.score.value > 0 ? `NEW BEST!` : `BEST ${world.best}`;
  centre(ctx, bestLine, field.h * 0.42 + 78, 'bold 16px sans-serif', '#7dffab');
  centre(ctx, `WAVE ${world.wave}  ·  PEAK RISK x${world.mult.peak.toFixed(1)}  ·  BEST COMBO x${world.combo.best}`, field.h * 0.58, '15px sans-serif', '#c9d6ff');
  centre(ctx, 'R — INSTANT RESTART', field.h * 0.68, 'bold 19px sans-serif', '#7ae2ff');
}
