// Rift Rush v2 — boot, fixed-step loop, render. ?seed=N fixes the
// layout. ?shot=cover|title|boss|end (with &seed=N) stages that scene
// instead of running the loop, paints it twice and sets
// window.__shotReady for a screenshot.
import { fitCanvas } from './render/canvas.js';
import { drawBackground } from './render/background.js';
import { createInput } from './core/input.js';
import { createClock, pumpClock } from './core/clock.js';
import { createWorld, step, startGame } from './world/world.js';
import { drawWell } from './render/draw-well.js';
import { drawRing } from './render/draw-ring.js';
import { drawDebris } from './render/draw-debris.js';
import { drawPickup } from './render/draw-pickups.js';
import { drawParticles } from './render/particles.js';
import { drawShip } from './render/draw-ship.js';
import { drawHud } from './render/draw-hud.js';
import { drawTitle, drawPause, drawGameOver } from './render/draw-screens.js';
import { stageShot } from './shots/shots.js';

const canvas = document.getElementById('game');
const statusEl = document.getElementById('status');
let ctx = fitCanvas(canvas);
window.addEventListener('resize', () => { ctx = fitCanvas(canvas); render(); });

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed') || '1') || 1;
const shot = params.get('shot');
// &t=N overrides the cover staging time (seconds) — shots-only, no gameplay change.
const coverSecs = Number(params.get('t') || '0');
const input = createInput(canvas);
const world = createWorld(seed);
const clock = createClock();
let lastStatus = '';

function render() {
  const t = world.time;
  drawBackground(ctx, world.bg, t);
  for (let i = 0; i < world.wells.length; i += 1) drawWell(ctx, world.wells[i], t);
  for (let i = 0; i < world.rings.length; i += 1) drawRing(ctx, world.rings[i], t);
  for (let i = 0; i < world.debris.length; i += 1) drawDebris(ctx, world.debris[i]);
  for (let i = 0; i < world.pickups.length; i += 1) drawPickup(ctx, world.pickups[i], t);
  drawParticles(ctx, world.particles);
  if (world.ship.alive && (world.screen === 'play' || world.screen === 'pause')) {
    drawShip(ctx, world.ship, t);
  }
  if (world.screen === 'play' || world.screen === 'pause') drawHud(ctx, world);
  if (world.screen === 'title') drawTitle(ctx, world, input.touch);
  if (world.screen === 'pause') drawPause(ctx);
  if (world.screen === 'over') drawGameOver(ctx, world);
  const status = `Score ${world.score.value}, wave ${world.wave}, ${world.lives} skiffs left, ${world.screen}`;
  if (status !== lastStatus) { statusEl.textContent = status; lastStatus = status; }
}

function frame(now) {
  pumpClock(clock, now, (dt) => step(world, input, dt));
  input.endTick();
  render();
  requestAnimationFrame(frame);
}

window.RR = { world, input, startGame };
if (shot) {
  stageShot(shot, world, coverSecs > 0 ? coverSecs : undefined);
  render();
  render();
  window.__shotReady = true;
} else {
  requestAnimationFrame(frame);
}
