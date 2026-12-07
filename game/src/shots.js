// The screenshot scenes behind ?shot=start|play|end. Each one plays the real rules
// forward from a fresh world for a fixed number of steps, steered by a simple
// autopilot (thrust toward the nearest unscanned planet, brake on approach, scan
// when in range, detour to refuel when fuel runs low), so the frame is what a short
// game really looks like and the same seed always gives the same frame.
import { STEP } from './config.js';
import { EVENT_COMPLETE, EVENT_OVER } from './world.js';
import { SCREEN_COMPLETE, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';

const START_SECONDS = 6;
const PLAY_SECONDS = 8;
const END_LIMIT_SECONDS = 600;
const SAMPLE = 1 / 30;

/** Steer toward `target` with braking, exactly like the waypoint autopilot. */
function steerTo(state, target) {
  const ship = state.ship;
  const dx = target.x - ship.x;
  const dy = target.y - ship.y;
  const dist = Math.hypot(dx, dy);
  const speed = Math.hypot(ship.vx, ship.vy);
  const want = Math.min(300, dist * 1.4);
  if (dist < 26) return { x: 0, y: 0 };
  if (speed > want + 40) {
    return { x: -ship.vx / (speed || 1), y: -ship.vy / (speed || 1) };
  }
  return { x: dx / dist, y: dy / dist };
}

/** The autopilot's input for one step: fly to the nearest unscanned planet (or the
 * station when fuel is low) and hold scan whenever a planet is in range. */
function autopilot(state) {
  const ship = state.ship;
  let target = null;
  let bestDist = Infinity;
  if (state.fuel < 30) {
    target = { x: 640, y: 356 }; // Meridian Station
  } else {
    for (const p of state.planets) {
      if (p.done) continue;
      const d = Math.hypot(ship.x - p.x, ship.y - p.y);
      if (d < bestDist) {
        bestDist = d;
        target = p;
      }
    }
  }
  const move = target ? steerTo(state, target) : { x: 0, y: 0 };
  // Scan whenever any unscanned planet is within scan range.
  let scan = false;
  for (const p of state.planets) {
    if (!p.done && Math.hypot(ship.x - p.x, ship.y - p.y) - p.r < 96) {
      scan = true;
      break;
    }
  }
  return { x: move.x, y: move.y, scan, waypoint: null };
}

/**
 * Set `world` to the named scene (start, play or end; any other name is start) and
 * return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end') {
    for (let index = 0; index < START_SECONDS / STEP; index += 1) {
      world.step(STEP, { x: 0, y: 0, scan: false, waypoint: null });
    }
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const limit = name === 'end' ? END_LIMIT_SECONDS : PLAY_SECONDS;
  for (let index = 0; index < limit / STEP; index += 1) {
    const events = world.step(STEP, autopilot(world.state));
    if (events & (EVENT_OVER | EVENT_COMPLETE)) break;
  }
  const state = world.state;
  if (state.complete) return { screen: SCREEN_COMPLETE, best: state.score };
  if (state.over) return { screen: SCREEN_OVER, best: state.score };
  return { screen: SCREEN_PLAY, best: state.score };
}
