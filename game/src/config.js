// All tunables for Rift Rush v2. One place, no magic numbers elsewhere.
export const CFG = {
  // Logical field sizes (desktop landscape / portrait phone).
  W: 960, H: 720, PW: 640, PH: 960,
  STEP: 1 / 60,

  // Ship.
  SHIP_R: 11,
  THRUST: 430,          // px/s^2
  MAX_SPEED: 340,       // px/s
  OVERDRIVE_THRUST: 2.0,
  OVERDRIVE_SPEED: 1.5,
  OVERDRIVE_SECS: 5,
  DRAG: 0.4,            // exponential damping per second

  // Gravity wells: a = strength / (d^2 + SOFT), capped at MAX_PULL.
  WELL_R: 26,
  WELL_STRENGTH: 95000,
  WELL_SOFT: 2600,
  WELL_MAX_PULL: 620,
  DANGER_MULT: 2.2,     // danger radius = r * this (near-miss + multiplier zone)

  // Supermassive boss well (every 5th wave).
  BOSS_R: 90,
  BOSS_STRENGTH: 520000,
  BOSS_MAX_PULL: 900,
  BOSS_ORBIT_RINGS: 5,

  // Rings.
  RING_R: 34,
  RING_LIFE: 14,        // seconds before a normal ring collapses
  GOLD_LIFE_MULT: 0.5,  // gold rings collapse twice as fast
  RING_PASS_R: 0.78,    // pass when ship is within r * this of the centre
  RING_BASE: 100,
  GOLD_BASE: 300,       // gold ring base points (3x a normal ring)

  // Scoring.
  MULT_MAX: 5,
  NEAR_MISS: 25,
  COMBO_PAY: 0.25,      // ring points x (1 + 0.25 x combo)
  WAVE_BONUS: 250,      // x wave number on clear

  // Lives and waves.
  LIVES: 3,
  BOSS_EVERY: 5,

  // Pickups.
  PICKUP_R: 14,
  SHIELD_RESPAWN: 14,   // seconds after a shield is taken
  OVERDRIVE_EVERY: 20,  // seconds between overdrive spawns

  // Debris.
  DEBRIS_R_MIN: 9,
  DEBRIS_R_MAX: 20,

  // Music: 150 BPM, 4 bars Am | F | C | G.
  BPM: 150,
};
