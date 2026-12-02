// Screenshot staging: ?shot=cover|title|boss|end&seed=N plays the real
// rules forward from a fresh world for a fixed time, steered by the
// autopilot, so each frame is what a short game really looks like and
// the same seed always gives the same frame.
import { CFG } from '../config.js';
import { resetWorld, startGame, step } from '../world/world.js';
import { setupWave } from '../waves/director.js';
import { pilotInput } from './autopilot.js';
import { field } from '../core/field.js';
import { predictArc } from '../physics/arc.js';

const COVER_SECONDS = 16;
const BOSS_SECONDS = 4;
const END_LIMIT_SECONDS = 600;

/**
 * Stage the named scene on `world` and return the screen to draw.
 * cover: wave 2, mid-play, gold ring + combo + multiplier visible.
 * title: the title screen over a fresh wave 1 field.
 * boss: wave 5, supermassive well + orbiting rings, overdrive burning.
 * end: played until the ship dies, game over with final score + cause.
 */
export function stageShot(name, world, coverSecs) {
  resetWorld(world);
  if (name === 'title') {
    world.screen = 'title';
    return 'title';
  }
  if (name === 'boss') {
    world.screen = 'play';
    setupWave(world, 5);
    world.ship.overdriveT = CFG.OVERDRIVE_SECS;
    world.combo.n = 6;
    for (let i = 0; i < BOSS_SECONDS / CFG.STEP; i += 1) {
      // Re-apply overdrive each second so the burn is visible in frame.
      if (i % 60 === 0) world.ship.overdriveT = CFG.OVERDRIVE_SECS;
      step(world, pilotInput(world), CFG.STEP);
      if (world.screen !== 'play') break;
    }
    return world.screen;
  }
  if (name === 'end') {
    startGame(world);
    for (let i = 0; i < END_LIMIT_SECONDS / CFG.STEP; i += 1) {
      step(world, pilotInput(world, { reckless: true }), CFG.STEP);
      if (world.screen === 'over') break;
    }
    return world.screen;
  }
  // cover (default): wave 2 with a gold ring, combo already built.
  // A fixed time (?t=N) plays that many seconds. Otherwise the staging
  // searches forward (up to 60s) for the first good moment: the arc's
  // label shows (mult > 1.2), the ship is central and alive with both
  // skiffs, the arc stays in frame, at most one score popup is visible,
  // and a gold ring is still on screen. Falls back to the 16s frame.
  world.screen = 'play';
  setupWave(world, 2);
  world.combo.n = 4;
  const coverSeconds = coverSecs || COVER_SECONDS;
  if (coverSecs) {
    for (let i = 0; i < coverSeconds / CFG.STEP; i += 1) {
      step(world, pilotInput(world), CFG.STEP);
      if (world.screen !== 'play') break;
    }
    return world.screen;
  }
  let found = false;
  for (let i = 0; i < 60 / CFG.STEP && !found; i += 1) {
    step(world, pilotInput(world), CFG.STEP);
    if (world.screen !== 'play') break;
    if (world.lives < 2 || world.mult.value <= 1.2) continue;
    const s = world.ship;
    if (s.x < 150 || s.x > field.w - 150 || s.y < 160 || s.y > field.h - 120) continue;
    const pts = predictArc(s, world.wells);
    let arcIn = true;
    for (let j = 0; j < pts.length; j += 3) {
      if (pts[j].x < 20 || pts[j].x > field.w - 20 || pts[j].y < 20 || pts[j].y > field.h - 20) { arcIn = false; break; }
    }
    if (!arcIn) continue;
    const popups = world.score.popups.filter((p) => 1 - p.t / p.life > 0.2);
    if (popups.length > 1) continue;
    if (!world.rings.some((r) => r.gold && !r.passed)) continue;
    found = true;
  }
  if (!found) {
    resetWorld(world);
    world.screen = 'play';
    setupWave(world, 2);
    world.combo.n = 4;
    for (let i = 0; i < COVER_SECONDS / CFG.STEP; i += 1) {
      step(world, pilotInput(world), CFG.STEP);
      if (world.screen !== 'play') break;
    }
  }
  return world.screen;
}
