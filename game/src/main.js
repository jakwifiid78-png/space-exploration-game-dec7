// Astra Survey — bootstrap: canvas, fixed-step loop, screens, and the deterministic
// ?shot=start|play|end scenes used for screenshots.
import { FIELD, STEP } from './config.js';
import { createInput } from './input.js';
import { draw, SCREEN_COMPLETE, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { stageShot } from './shots.js';
import { createWorld } from './world.js';

const params = new URLSearchParams(window.location.search);
const seed = Number(params.get('seed')) || 1;
const shot = params.get('shot');

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = FIELD.width;
canvas.height = FIELD.height;

const world = createWorld(seed);
let screen = SCREEN_TITLE;
let best = 0;
let accumulator = 0;
let last = performance.now();

function launch() {
  if (screen === SCREEN_TITLE) screen = SCREEN_PLAY;
}
function restart() {
  world.reset();
  screen = SCREEN_TITLE;
  best = Math.max(best, world.state.score);
}

const input = createInput(canvas, launch, restart);

// Deterministic screenshot scenes: stage the world, then freeze on that frame.
if (shot) {
  const staged = stageShot(shot, world);
  screen = staged.screen;
  best = staged.best;
  draw(ctx, world.state, screen, best);
} else {
  requestAnimationFrame(frame);
}

function frame(now) {
  const elapsed = Math.min(0.1, (now - last) / 1000);
  last = now;
  if (screen === SCREEN_PLAY) {
    accumulator += elapsed;
    while (accumulator >= STEP) {
      world.step(STEP, input.poll(world.state));
      accumulator -= STEP;
      if (world.state.over) screen = SCREEN_OVER;
      if (world.state.complete) screen = SCREEN_COMPLETE;
    }
    if (screen === SCREEN_OVER || screen === SCREEN_COMPLETE) {
      best = Math.max(best, world.state.score);
    }
  } else {
    // Title screen keeps the stars twinkling.
    world.state.time += elapsed;
  }
  draw(ctx, world.state, screen, best);
  requestAnimationFrame(frame);
}
