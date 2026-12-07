// Astra Survey — the simulation: ship physics, planets, scanning, asteroids, fuel,
// hull, the discovery log and the win/lose conditions. No drawing happens here.
import { ASTEROID_COUNT, FIELD, GAME, PLANETS, SHIP, STATION } from './config.js';
import { createRandom } from './random.js';

export const EVENT_SCANNED = 1;
export const EVENT_OVER = 2;
export const EVENT_COMPLETE = 4;

export function createWorld(seed) {
  const random = createRandom(seed);
  const state = freshState(random);
  return {
    state,
    reset() {
      const next = freshState(createRandom(seed));
      for (const key of Object.keys(next)) state[key] = next[key];
    },
    /** Advance the simulation one fixed step. `input` is {x, y, scan, waypoint}. */
    step(dt, input) {
      return stepWorld(state, dt, input, random);
    },
  };
}

function freshState(random) {
  const stars = [];
  for (let i = 0; i < 170; i += 1) {
    stars.push({
      x: random() * FIELD.width,
      y: random() * FIELD.height,
      r: 0.6 + random() * 1.6,
      twinkle: random() * Math.PI * 2,
    });
  }
  const nebulas = [];
  const nebulaColors = ['#1d3a6e', '#4a2a6e', '#0d4a4a', '#5e2a3a'];
  for (let i = 0; i < 5; i += 1) {
    nebulas.push({
      x: random() * FIELD.width,
      y: random() * FIELD.height,
      r: 180 + random() * 180,
      color: nebulaColors[i % nebulaColors.length],
    });
  }
  const asteroids = [];
  for (let i = 0; i < ASTEROID_COUNT; i += 1) {
    const angle = random() * Math.PI * 2;
    asteroids.push({
      x: 80 + random() * (FIELD.width - 160),
      y: 90 + random() * (FIELD.height - 180),
      r: 12 + random() * 16,
      vx: Math.cos(angle) * (12 + random() * 22),
      vy: Math.sin(angle) * (12 + random() * 22),
      rot: random() * Math.PI * 2,
      spin: (random() - 0.5) * 0.6,
      seed: random() * 100,
    });
  }
  return {
    time: 0,
    ship: { x: STATION.x + 70, y: STATION.y + 40, vx: 0, vy: 0, angle: -Math.PI / 2, thrusting: false },
    fuel: GAME.fuelMax,
    hull: GAME.hullMax,
    helium: 0,
    minerals: 0,
    credits: 0,
    score: 0,
    scanned: 0,
    planets: PLANETS.map((p) => ({ ...p, done: false })),
    asteroids,
    stars,
    nebulas,
    log: ['Survey launched from Meridian Station.', 'Objective: scan all 6 worlds. Watch your fuel.'],
    waypoint: null,
    scanTarget: null,
    scanProgress: 0,
    refueling: false,
    invulnerable: 0,
    over: false,
    complete: false,
    message: '',
    messageTime: 0,
  };
}

function nearestPlanetInRange(state, range) {
  let best = null;
  let bestDist = Infinity;
  for (const p of state.planets) {
    if (p.done) continue;
    const d = Math.hypot(state.ship.x - p.x, state.ship.y - p.y) - p.r;
    if (d < range && d < bestDist) {
      best = p;
      bestDist = d;
    }
  }
  return best;
}

function addLog(state, text) {
  state.log.push(text);
  if (state.log.length > 7) state.log.shift();
}

function stepWorld(state, dt, input, _random) {
  if (state.over || state.complete) return 0;
  state.time += dt;
  let events = 0;
  const ship = state.ship;
  if (state.invulnerable > 0) state.invulnerable -= dt;
  if (state.messageTime > 0) state.messageTime -= dt;

  // --- thrust: keyboard vector, else a clicked waypoint, else drift ---
  let ax = 0;
  let ay = 0;
  if (input.x !== 0 || input.y !== 0) {
    ax = input.x;
    ay = input.y;
    state.waypoint = null;
  } else if (state.waypoint) {
    const dx = state.waypoint.x - ship.x;
    const dy = state.waypoint.y - ship.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 24) state.waypoint = null;
    else {
      const speed = Math.hypot(ship.vx, ship.vy);
      // Brake as we close in so the ship settles on the waypoint.
      const want = Math.min(SHIP.maxSpeed, dist * 1.4);
      if (speed < want || speed > want + 40) {
        ax = dx / dist;
        ay = dy / dist;
        if (speed > want + 40) {
          ax = -ship.vx / speed;
          ay = -ship.vy / speed;
        }
      }
    }
  }
  const thrusting = (ax !== 0 || ay !== 0) && state.fuel > 0;
  if (thrusting) {
    const len = Math.hypot(ax, ay) || 1;
    ship.vx += (ax / len) * SHIP.thrust * dt;
    ship.vy += (ay / len) * SHIP.thrust * dt;
    state.fuel = Math.max(0, state.fuel - SHIP.fuelPerSecond * dt);
    ship.angle = Math.atan2(ship.vy, ship.vx);
  }
  ship.thrusting = thrusting;
  // Drag and speed cap.
  const damp = Math.max(0, 1 - SHIP.drag * dt);
  ship.vx *= damp;
  ship.vy *= damp;
  const speed = Math.hypot(ship.vx, ship.vy);
  if (speed > SHIP.maxSpeed) {
    ship.vx = (ship.vx / speed) * SHIP.maxSpeed;
    ship.vy = (ship.vy / speed) * SHIP.maxSpeed;
  }
  ship.x += ship.vx * dt;
  ship.y += ship.vy * dt;
  // Bounce softly off the map edge.
  if (ship.x < 20) { ship.x = 20; ship.vx = Math.abs(ship.vx) * 0.5; }
  if (ship.x > FIELD.width - 20) { ship.x = FIELD.width - 20; ship.vx = -Math.abs(ship.vx) * 0.5; }
  if (ship.y < 20) { ship.y = 20; ship.vy = Math.abs(ship.vy) * 0.5; }
  if (ship.y > FIELD.height - 20) { ship.y = FIELD.height - 20; ship.vy = -Math.abs(ship.vy) * 0.5; }

  // --- refuel: near the station or a depot planet ---
  const nearStation = Math.hypot(ship.x - STATION.x, ship.y - STATION.y) < STATION.r + SHIP.refuelRange;
  const nearDepot = state.planets.some(
    (p) => p.depot && Math.hypot(ship.x - p.x, ship.y - p.y) < p.r + SHIP.refuelRange,
  );
  state.refueling = (nearStation || nearDepot) && state.fuel < GAME.fuelMax;
  if (state.refueling) state.fuel = Math.min(GAME.fuelMax, state.fuel + 30 * dt);

  // --- scanning ---
  if (input.scan) {
    const target = nearestPlanetInRange(state, SHIP.scanRange);
    if (target && state.scanTarget !== target) {
      state.scanTarget = target;
      state.scanProgress = 0;
    }
  }
  if (state.scanTarget) {
    const target = state.scanTarget;
    const dist = Math.hypot(ship.x - target.x, ship.y - target.y) - target.r;
    if (target.done || dist > SHIP.scanRange + 30) {
      state.scanTarget = null;
      state.scanProgress = 0;
    } else {
      state.scanProgress += dt / GAME.scanSeconds;
      if (state.scanProgress >= 1) {
        target.done = true;
        state.scanned += 1;
        if (target.resource === 'helium') state.helium += target.amount;
        else state.minerals += target.amount;
        state.credits += target.credits;
        state.score += GAME.scanScore + target.credits;
        addLog(state, `Surveyed ${target.name} — ${target.resource === 'helium' ? `He-3 +${target.amount}` : `minerals +${target.amount}`}, Cr +${target.credits}.`);
        state.message = `${target.name} surveyed! ${target.blurb}`;
        state.messageTime = 3;
        state.scanTarget = null;
        state.scanProgress = 0;
        events |= EVENT_SCANNED;
        if (state.scanned >= state.planets.length) {
          state.complete = true;
          state.score += 500;
          addLog(state, 'All 6 worlds surveyed — mission complete!');
          events |= EVENT_COMPLETE;
        }
      }
    }
  }

  // --- asteroids drift and hit ---
  for (const a of state.asteroids) {
    a.x += a.vx * dt;
    a.y += a.vy * dt;
    a.rot += a.spin * dt;
    if (a.x < -30) a.x = FIELD.width + 30;
    if (a.x > FIELD.width + 30) a.x = -30;
    if (a.y < -30) a.y = FIELD.height + 30;
    if (a.y > FIELD.height + 30) a.y = -30;
    const d = Math.hypot(ship.x - a.x, ship.y - a.y);
    if (d < a.r + SHIP.radius && state.invulnerable <= 0) {
      state.hull -= GAME.asteroidHitDamage;
      state.invulnerable = GAME.invulnerableSeconds;
      // Bounce the ship away from the rock.
      const nx = (ship.x - a.x) / (d || 1);
      const ny = (ship.y - a.y) / (d || 1);
      ship.vx = nx * 220;
      ship.vy = ny * 220;
      a.vx = -nx * 30;
      a.vy = -ny * 30;
      addLog(state, `Asteroid strike! Hull -${GAME.asteroidHitDamage}.`);
      state.message = 'Asteroid strike! Hull damaged.';
      state.messageTime = 2;
      if (state.hull <= 0) {
        state.hull = 0;
        state.over = true;
        addLog(state, 'Ship lost. Mission failed.');
        events |= EVENT_OVER;
      }
    }
  }

  // --- fuel warning ---
  if (state.fuel <= 0 && !state._fuelWarned) {
    state._fuelWarned = true;
    addLog(state, 'Fuel empty! Drift to the station or a depot planet.');
    state.message = 'FUEL EMPTY — drift to a refuel point!';
    state.messageTime = 3;
  }
  if (state.fuel > 5) state._fuelWarned = false;

  return events;
}
