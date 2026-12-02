// Screenshot staging: ?shot=cover|title|boss|end&seed=N plays the real
// rules forward from a fresh world for a fixed time, steered by the
// autopilot, so each frame is what a short game really looks like and
// the same seed always gives the same frame.
import { CFG } from '../config.js';
import { resetWorld, startGame, step } from '../world/world.js';
import { setupWave } from '../waves/director.js';
import { pilotInput } from './autopilot.js';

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
export function stageShot(name, world) {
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
  world.screen = 'play';
  setupWave(world, 2);
  world.combo.n = 4;
  for (let i = 0; i < COVER_SECONDS / CFG.STEP; i += 1) {
    step(world, pilotInput(world), CFG.STEP);
    if (world.screen !== 'play') break;
  }
  return world.screen;
}
