# Astra Survey

[![make.fun](https://make.fun/badge/best-space-exploration-game-20261204-1200.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200) [![Rank](https://make.fun/badge/best-space-exploration-game-20261204-1200/jakwifiid78-png/space-exploration-game-dec7/rank.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200) [![Reward](https://make.fun/badge/best-space-exploration-game-20261204-1200/jakwifiid78-png/space-exploration-game-dec7/reward.svg)](https://make.fun/bounty/best-space-exploration-game-20261204-1200)

An original 2D space exploration game, built for the
[make.fun "best space exploration game" bounty](https://make.fun/bounty/best-space-exploration-game-20261204-1200).

## The game

You pilot the survey shuttle *Astra* across the Virelia Reach, a star system with
six original worlds worth reaching: the ocean world **Virelia**, the rust desert
**Kharos**, the violet gas giant **Nimbos**, the metal world **Ferrum-9**, the ice
world **Glaciem**, and the jungle world **Thalassa**. Your mission: **scan all six
worlds** and bring home Helium-3, minerals and credits — without running out of
fuel or smashing into the asteroid belt.

- **Fly with thrust and inertia** — WASD or arrow keys burn fuel; drifting is free.
- **Scan planets** — fly close and press **E** (or click the planet) to run a survey.
  Every completed scan is written into the **Discovery Log** on the right of the
  screen, with the resources it yielded.
- **Fuel is a decision** — refuel for free at Meridian Station or at the fuel-depot
  worlds (Ferrum-9, Thalassa). A long detour to a rich planet can leave you
  stranded, so plan your route.
- **Asteroids drift** through the Reach and damage your hull on impact.
- **HUD** shows fuel, hull, Helium-3, minerals, credits and score at all times.
- **Mission complete** when all six worlds are surveyed (+500 bonus); **game over**
  if your hull reaches zero. Press **R** to fly again.

## How to play

Serve the `game/` folder with any static HTTP server (a helper is included):

```sh
node serve.ts
# open http://localhost:8080
```

Or open `game/index.html` directly from any static server — no build step, no
network requests, no libraries. Desktop Chrome recommended.

| Input | Action |
| --- | --- |
| WASD / arrow keys | Thrust (burns fuel) |
| E or click a planet | Scan it (when in range) |
| Click empty space | Set a course — the shuttle flies there itself |
| Space / click | Launch from the title screen |
| R | Restart |

Deterministic screenshot scenes: `?shot=start&seed=1` (title),
`?shot=play&seed=1` (mid-mission gameplay), `?shot=end&seed=1` (mission summary).

## Structure

- `game/index.html` — the page; `game/src/` — ES modules, one job each:
  `config.js` (tuning + planets), `random.js` (seeded RNG), `world.js`
  (simulation), `render.js` (drawing), `input.js` (keyboard + mouse),
  `shots.js` (deterministic screenshot scenes), `main.js` (bootstrap + loop).
- `main.ts` — the make.fun hand-in program (Node 22): copies `game/` and
  `screenshots/` to `/output` (or `MAKEFUN_OUTPUT_DIR`) and writes
  `dossier.json` via the vendored `vendor/makefun-game.ts`.
- `screenshots/` — three real renders of the game itself.
- `serve.ts` — tiny static server for local play.

## Originality

Everything here is original: the game idea, the planet names, the art (drawn in
code on canvas) and the rules. Nothing is copied from any commercial game.

## License

MIT — see [LICENSE](LICENSE).
