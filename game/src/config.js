// Astra Survey — tuning numbers and colours in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.
export const FIELD = { width: 1280, height: 720 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

export const SHIP = {
  radius: 14,
  thrust: 260, // px/s^2 while a thrust key (or waypoint autopilot) is held
  drag: 0.35, // per-second velocity damping, keeps the ship controllable
  maxSpeed: 320,
  fuelPerSecond: 7, // fuel burned while thrusting
  scanRange: 96, // extra px beyond a planet's radius inside which a scan works
  refuelRange: 80,
};

export const GAME = {
  fuelMax: 100,
  hullMax: 100,
  scanSeconds: 1.4, // how long a scan takes once it starts
  asteroidHitDamage: 16,
  invulnerableSeconds: 1.5,
  scanScore: 50,
  creditPerHelium: 10,
};

/** The six survey targets. All names, colours and resources are original. */
export const PLANETS = [
  { name: 'Virelia',  x: 218,  y: 168, r: 46, color: '#2ec8b8', dark: '#0d5f57', glow: '#3ff5dd', resource: 'helium', amount: 12, credits: 120, blurb: 'Ocean world — He-3 in the upper atmosphere' },
  { name: 'Kharos',   x: 622,  y: 132, r: 38, color: '#e0643a', dark: '#7a2c12', glow: '#ff9a66', resource: 'minerals', amount: 18, credits: 90,  blurb: 'Rust desert — rich iron-nickel dunes' },
  { name: 'Nimbos',   x: 1036, y: 196, r: 62, color: '#9b6ee8', dark: '#4a2a86', glow: '#c9a6ff', resource: 'helium', amount: 25, credits: 160, blurb: 'Violet gas giant — dense He-3 clouds', ring: true },
  { name: 'Ferrum-9', x: 296,  y: 536, r: 34, color: '#b8c0cc', dark: '#5c6672', glow: '#e8eef5', resource: 'minerals', amount: 22, credits: 110, blurb: 'Metal world — exposed ore veins', depot: true },
  { name: 'Glaciem',  x: 756,  y: 512, r: 42, color: '#7fd4ff', dark: '#2b6a94', glow: '#bfe9ff', resource: 'helium', amount: 15, credits: 130, blurb: 'Ice world — frozen volatiles under the crust' },
  { name: 'Thalassa', x: 1112, y: 528, r: 40, color: '#58c96b', dark: '#1f6b2e', glow: '#8ff0a0', resource: 'minerals', amount: 20, credits: 200, blurb: 'Jungle world — rare bio-crystals', depot: true },
];

/** Home base: refuel here any time, free. */
export const STATION = { name: 'Meridian Station', x: 640, y: 356, r: 26 };

export const ASTEROID_COUNT = 9;
