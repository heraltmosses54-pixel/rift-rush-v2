// The world: state machine (title / play / pause / over) and the one
// step function that runs every tick. All systems meet here — gravity,
// rings, gold, boss, overdrive, combo, deaths — but each system lives
// in its own module; this file only wires them together.
import { CFG } from '../config.js';
import { field } from '../core/field.js';
import { makeRng } from '../core/random.js';
import { loadBest, saveBest } from '../core/storage.js';
import { gravityAt, dangerRadius } from '../physics/gravity.js';
import { circleHit, ringPass, swallowed } from '../physics/collide.js';
import { createShip, updateShip } from '../ship/ship.js';
import { updateWell } from '../wells/well.js';
import { bossDeathCause } from '../wells/boss-well.js';
import { updateRing, ringCollapsed } from '../rings/ring.js';
import { reformRing } from '../rings/ring-field.js';
import { updateDebris } from '../debris/debris.js';
import { updateShieldPickup } from '../pickups/shield.js';
import { updateOverdrivePickup, applyOverdrive } from '../pickups/overdrive.js';
import { updateSpawner, createSpawner } from '../pickups/spawner.js';
import { createScore, addRingPoints, addNearMiss, addWaveBonus, updatePopups } from '../scoring/score.js';
import { createMultiplier, updateMultiplier } from '../scoring/multiplier.js';
import { createCombo, bumpCombo, resetCombo } from '../scoring/combo.js';
import { createBanner, showBanner, updateBanner } from '../waves/banner.js';
import { setupWave, waveCleared, onWaveClear } from '../waves/director.js';
import { createParticles, pushTrail, burst, goldFlash, updateParticles } from '../render/particles.js';
import { createBackground } from '../render/background.js';
import { createSfx } from '../audio/sfx.js';
import { createMusic } from '../audio/music.js';

export function createWorld(seed) {
  const world = {
    seed,
    rng: makeRng(seed),
    screen: 'title',
    time: 0,
    wave: 1,
    lives: CFG.LIVES,
    best: loadBest(),
    deathCause: '',
    score: createScore(),
    mult: createMultiplier(),
    combo: createCombo(),
    ship: null,
    wells: [],
    rings: [],
    debris: [],
    pickups: [],
    spawner: createSpawner(),
    banner: createBanner(),
    particles: createParticles(),
    bg: createBackground(seed),
    sfx: createSfx(),
    music: createMusic(),
    clearing: false,
    waveDelay: 0,
    invulnT: 0,
    stats: { goldTaken: 0, overdriveTaken: 0, nearMiss: 0 },
  };
  world.ship = createShip();
  setupWave(world, 1);
  return world;
}

/** Fresh run: score, lives and combo reset, wave 1, ship at spawn. */
export function resetWorld(world) {
  world.score = createScore();
  world.mult = createMultiplier();
  world.combo = createCombo();
  world.lives = CFG.LIVES;
  world.deathCause = '';
  world.clearing = false;
  world.waveDelay = 0;
  world.invulnT = 0;
  world.ship = createShip();
  world.particles = createParticles();
  world.stats = { goldTaken: 0, overdriveTaken: 0, nearMiss: 0 };
  setupWave(world, 1);
}

export function startGame(world) {
  resetWorld(world);
  world.screen = 'play';
  world.sfx.click();
  world.music.start();
}

function respawnShip(world) {
  world.ship = createShip();
  world.ship.shield = false;
  world.invulnT = 2;
  resetCombo(world.combo);
  showBanner(world.banner, 'SKIFF LOST', `${world.lives} ${world.lives === 1 ? 'skiff' : 'skiffs'} left — fly careful`, 1.8);
}

function die(world, cause) {
  const ship = world.ship;
  burst(world.particles, ship.x, ship.y, '#7ae2ff', 22);
  burst(world.particles, ship.x, ship.y, '#ff7a6e', 14);
  world.sfx.explode();
  world.lives -= 1;
  if (world.lives <= 0) {
    world.deathCause = cause;
    world.screen = 'over';
    if (world.score.value > world.best) {
      world.best = world.score.value;
      saveBest(world.best);
    }
    world.music.stop();
  } else {
    respawnShip(world);
  }
}

function stepPlay(world, input, dt) {
  const ship = world.ship;
  world.time += dt;
  if (world.invulnT > 0) world.invulnT -= dt;

  // Global keys.
  if (input.pressed('KeyP')) { world.screen = 'pause'; return; }
  if (input.pressed('KeyR')) { startGame(world); return; }
  if (input.pressed('KeyM')) {
    world.sfx.muted = !world.sfx.muted;
    world.music.muted = world.sfx.muted;
  }

  // Gravity pulls, then the ship answers thrust in the same tick.
  const g = gravityAt(ship.x, ship.y, world.wells);
  ship.vx += g.ax * dt;
  ship.vy += g.ay * dt;
  updateMultiplier(world.mult, g.nearest, g.nearestD, dt);
  updateShip(ship, input, dt);

  // Near-miss: leaving a well's danger zone alive pays and builds combo.
  for (let i = 0; i < world.wells.length; i += 1) {
    const w = world.wells[i];
    const d = Math.hypot(ship.x - w.x, ship.y - w.y);
    const dr = dangerRadius(w);
    if (d < dr) w._inside = true;
    else if (w._inside) {
      w._inside = false;
      bumpCombo(world.combo);
      addNearMiss(world.score, ship.x, ship.y - 24, world.mult.value);
      world.stats.nearMiss += 1;
      world.sfx.nearMiss();
    }
    updateWell(w, dt);
  }

  // Rings: pass, collapse, reform.
  for (let i = 0; i < world.rings.length; i += 1) {
    const r = world.rings[i];
    updateRing(r, dt);
    if (!r.passed && ringPass(ship, r)) {
      r.passed = true;
      const base = r.gold ? 300 : 100;
      addRingPoints(world.score, r.x, r.y - 20, base, world.mult.value, world.combo.n);
      bumpCombo(world.combo);
      world.sfx.ring(r.gold);
      burst(world.particles, r.x, r.y, r.gold ? '#ffd24a' : '#7ae2ff', r.gold ? 20 : 10);
      if (r.gold) {
        world.stats.goldTaken += 1;
        goldFlash(world.particles, r.x, r.y);
        showBanner(world.banner, 'GOLD RING!', '3x points — the risk paid', 1.4);
      }
    } else if (ringCollapsed(r)) {
      resetCombo(world.combo);
      reformRing(world.rng, r, world.wells);
    }
  }

  // Debris drift + hits.
  for (let i = 0; i < world.debris.length; i += 1) {
    const d = world.debris[i];
    updateDebris(d, dt);
    if (world.invulnT <= 0 && circleHit(ship.x, ship.y, CFG.SHIP_R, d.x, d.y, d.r * 0.9)) {
      if (ship.shield) {
        ship.shield = false;
        world.sfx.shieldBreak();
        burst(world.particles, ship.x, ship.y, '#7dffab', 16);
        world.invulnT = 1.5;
        world.debris.splice(i, 1);
      } else {
        die(world, 'SHATTERED BY DEBRIS');
        return;
      }
    }
  }

  // Swallowed by a well.
  if (world.invulnT <= 0) {
    for (let i = 0; i < world.wells.length; i += 1) {
      const w = world.wells[i];
      if (swallowed(ship, w)) {
        if (ship.shield) {
          ship.shield = false;
          world.sfx.shieldBreak();
          burst(world.particles, ship.x, ship.y, '#7dffab', 16);
          world.invulnT = 1.5;
          ship.vx = -ship.vx * 0.6; ship.vy = -ship.vy * 0.6;
          ship.x = w.x + (ship.x - w.x) * 1.6;
          ship.y = w.y + (ship.y - w.y) * 1.6;
        } else {
          die(world, w.kind === 'boss' ? bossDeathCause() : 'SWALLOWED BY THE WELL');
          return;
        }
      }
    }
  }

  // Pickups.
  updateSpawner(world.spawner, world.pickups, world.wells, world.rng, dt);
  for (let i = world.pickups.length - 1; i >= 0; i -= 1) {
    const p = world.pickups[i];
    if (p.kind === 'shield') updateShieldPickup(p, dt);
    else updateOverdrivePickup(p, dt);
    if (circleHit(ship.x, ship.y, CFG.SHIP_R + 6, p.x, p.y, p.r)) {
      if (p.kind === 'shield') {
        ship.shield = true;
        world.sfx.pickup('shield');
        burst(world.particles, p.x, p.y, '#7dffab', 12);
      } else {
        applyOverdrive(ship);
        world.stats.overdriveTaken += 1;
        world.sfx.pickup('overdrive');
        burst(world.particles, p.x, p.y, '#ff4fd8', 16);
        showBanner(world.banner, 'OVERDRIVE!', 'double thrust · 1.5x speed · 5s', 1.4);
      }
      world.pickups.splice(i, 1);
    }
  }

  // Wave clear: bonus, banner, next wave after a beat.
  if (!world.clearing && waveCleared(world)) {
    const bonus = addWaveBonus(world.score, world.wave);
    world.score.popups.push({ x: field.w / 2, y: field.h * 0.45, text: `WAVE BONUS +${bonus}`, color: '#7dffab', t: 0, life: 1.6 });
    world.sfx.waveClear();
    onWaveClear(world);
    world.clearing = true;
  }
  if (world.clearing) {
    world.waveDelay -= dt;
    if (world.waveDelay <= 0) {
      world.clearing = false;
      setupWave(world, world.wave + 1);
    }
  }

  // Trail, particles, popups, banner.
  pushTrail(world.particles, ship.x, ship.y, ship.overdriveT > 0);
  updateParticles(world.particles, dt);
  updatePopups(world.score, dt);
  updateBanner(world.banner, dt);
}

/** One fixed tick. `input` is the real input or the autopilot's. */
export function step(world, input, dt) {
  if (world.screen === 'title') {
    if (input.pressed('Space') || input.pressed('Enter') || input.pressed('Pointer')) {
      startGame(world);
      return;
    }
    for (let i = 0; i < world.wells.length; i += 1) updateWell(world.wells[i], dt);
    for (let i = 0; i < world.rings.length; i += 1) {
      const r = world.rings[i];
      r.angle += r.spin * dt;
    }
    world.time += dt;
    return;
  }
  if (world.screen === 'pause') {
    if (input.pressed('KeyP') || input.pressed('Space')) { world.screen = 'play'; return; }
    if (input.pressed('KeyR')) { startGame(world); return; }
    return;
  }
  if (world.screen === 'over') {
    if (input.pressed('KeyR') || input.pressed('Space') || input.pressed('Enter')) {
      startGame(world);
    }
    return;
  }
  stepPlay(world, input, dt);
}
