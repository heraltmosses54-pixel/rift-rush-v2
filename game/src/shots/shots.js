// Screenshot staging: ?shot=cover|title|boss|end&seed=N plays a real
// run forward from a fresh world, steered by the daredevil autopilot,
// so every frame is what a score-chasing game really looks like —
// score, combo, multiplier and lives all come from the simulation,
// never typed in. The RNG is re-seeded from the world seed first, so
// the same seed always gives the same frame, and the cover/boss
// staging can search the whole run for its best moment and then
// replay to exactly that tick.
import { CFG } from '../config.js';
import { makeRng } from '../core/random.js';
import { resetWorld, startGame, step } from '../world/world.js';
import { setupWave } from '../waves/director.js';
import { bannerVisible } from '../waves/banner.js';
import { pilotInput } from './autopilot.js';
import { field } from '../core/field.js';
import { predictArc } from '../physics/arc.js';

const RUN_LIMIT_SECONDS = 600;
const DAREDEVIL = { daredevil: true };

function arcInFrame(world) {
  const pts = predictArc(world.ship, world.wells);
  for (let j = 0; j < pts.length; j += 3) {
    if (pts[j].x < 20 || pts[j].x > field.w - 20 || pts[j].y < 20 || pts[j].y > field.h - 20) return false;
  }
  return true;
}

function shipCentral(world) {
  const s = world.ship;
  return s.x > 180 && s.x < field.w - 180 && s.y > 190 && s.y < field.h - 140;
}

function visiblePopups(world) {
  return world.score.popups.filter((p) => 1 - p.t / p.life > 0.2).length;
}

/** No well or ring centre behind the top-centre HUD text. */
function hudClear(world) {
  const blocked = (e) => e.x > 320 && e.x < field.w - 320 && e.y < 140;
  return !world.wells.some(blocked) && !world.rings.some(blocked);
}

/** Frame quality for the cover: deep run, big numbers, dense field. */
function coverQuality(world) {
  if (world.wave < 5 || world.lives < 2 || world.combo.n < 4) return -1;
  if (world.mult.value < 1.5 || visiblePopups(world) > 3) return -1;
  if (bannerVisible(world.banner) || !shipCentral(world) || !arcInFrame(world)) return -1;
  const gold = world.rings.some((r) => r.gold && !r.passed) ? 3 : 0;
  const hudPenalty = hudClear(world) ? 0 : 4;
  return world.score.value / 1000 + world.combo.n + world.mult.value * 6
    + visiblePopups(world) * 2 + gold - hudPenalty;
}

/** Frame quality for the boss shot: a boss wave, mid-fight. */
function bossQuality(world) {
  if (world.wave % CFG.BOSS_EVERY !== 0 || world.lives < 2 || world.combo.n < 3) return -1;
  if (bannerVisible(world.banner) || !shipCentral(world) || !arcInFrame(world)) return -1;
  const overdrive = world.ship.overdriveT > 0 ? 6 : 0;
  const hudPenalty = hudClear(world) ? 0 : 4;
  return world.score.value / 1000 + world.combo.n + world.mult.value * 6
    + visiblePopups(world) + overdrive - hudPenalty;
}

/**
 * Play a full run, remember the tick with the best frame quality, then
 * replay the identical run to that tick. Falls back to the run's end
 * if no frame qualifies.
 */
function stageBestFrame(world, quality) {
  const runOnce = (stopAtStep) => {
    world.rng = makeRng(world.seed);
    startGame(world);
    let bestStep = -1;
    let bestQuality = -1;
    const limit = stopAtStep >= 0 ? stopAtStep : RUN_LIMIT_SECONDS / CFG.STEP;
    for (let i = 1; i <= limit; i += 1) {
      step(world, pilotInput(world, DAREDEVIL), CFG.STEP);
      if (world.screen !== 'play') break;
      if (stopAtStep < 0) {
        const q = quality(world);
        if (q > bestQuality) { bestQuality = q; bestStep = i; }
      }
    }
    return bestStep;
  };
  const bestStep = runOnce(-1);
  if (bestStep > 0) runOnce(bestStep);
  return world.screen;
}

/**
 * Stage the named scene on `world` and return the screen to draw.
 * cover: the best moment of a real deep run — late wave, big score,
 *   high combo, risk multiplier up, gold ring on screen.
 * title: the title screen over a boss-wave field.
 * boss: the best boss-wave moment of a real run.
 * end: a real run played to game over, final score and cause shown.
 */
export function stageShot(name, world, coverSecs) {
  if (name === 'title') {
    world.rng = makeRng(world.seed);
    resetWorld(world);
    setupWave(world, 5);
    world.screen = 'title';
    return 'title';
  }
  if (name === 'boss') {
    return stageBestFrame(world, bossQuality);
  }
  if (name === 'end') {
    world.rng = makeRng(world.seed);
    startGame(world);
    for (let i = 0; i < RUN_LIMIT_SECONDS / CFG.STEP; i += 1) {
      step(world, pilotInput(world, DAREDEVIL), CFG.STEP);
      if (world.screen === 'over') break;
    }
    return world.screen;
  }
  // cover (default). A fixed time (?t=N) plays that many seconds of a
  // real run; otherwise the best frame of the run is staged.
  if (coverSecs) {
    world.rng = makeRng(world.seed);
    startGame(world);
    for (let i = 0; i < coverSecs / CFG.STEP; i += 1) {
      step(world, pilotInput(world, DAREDEVIL), CFG.STEP);
      if (world.screen !== 'play') break;
    }
    return world.screen;
  }
  return stageBestFrame(world, coverQuality);
}
