// The predicted slingshot arc: simulate the ship forward with no thrust
// and return the path. It is the visible planner — the cover screenshot
// shows the arc and the multiplier skimming the well would earn.
import { gravityAt } from './gravity.js';

const ARC_STEPS = 42;
const ARC_DT = 1 / 30;

/** Points along the unpowered path from the ship's state. */
export function predictArc(ship, wells) {
  const pts = [];
  let x = ship.x, y = ship.y, vx = ship.vx, vy = ship.vy;
  for (let i = 0; i < ARC_STEPS; i += 1) {
    const g = gravityAt(x, y, wells);
    vx += g.ax * ARC_DT; vy += g.ay * ARC_DT;
    x += vx * ARC_DT; y += vy * ARC_DT;
    pts.push({ x, y });
  }
  return pts;
}
