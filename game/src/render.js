// Astra Survey — everything drawn: starfield, planets, ship, HUD, discovery log,
// title screen and the mission summary. No rules live here, only pixels.
import { FIELD, STATION } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';
export const SCREEN_COMPLETE = 'complete';

const FONT = 'bold 15px "Segoe UI", system-ui, sans-serif';
const FONT_BIG = 'bold 44px "Segoe UI", system-ui, sans-serif';
const FONT_MED = 'bold 22px "Segoe UI", system-ui, sans-serif';

export function draw(ctx, state, screen, best) {
  ctx.clearRect(0, 0, FIELD.width, FIELD.height);
  drawSpace(ctx, state);
  drawStation(ctx, state);
  for (const planet of state.planets) drawPlanet(ctx, planet, state.time);
  for (const rock of state.asteroids) drawAsteroid(ctx, rock);
  drawWaypoint(ctx, state);
  drawShip(ctx, state);
  if (screen === SCREEN_PLAY || screen === SCREEN_OVER || screen === SCREEN_COMPLETE) {
    drawHud(ctx, state);
    drawLog(ctx, state);
  }
  if (screen === SCREEN_TITLE) drawTitle(ctx, state, best);
  if (screen === SCREEN_OVER) drawEndPanel(ctx, state, 'SHIP LOST', '#ff5a5a', best);
  if (screen === SCREEN_COMPLETE) drawEndPanel(ctx, state, 'MISSION COMPLETE', '#7dff9a', best);
  if (state.messageTime > 0 && screen === SCREEN_PLAY) drawMessage(ctx, state);
}

function drawSpace(ctx, state) {
  const bg = ctx.createLinearGradient(0, 0, 0, FIELD.height);
  bg.addColorStop(0, '#050914');
  bg.addColorStop(0.55, '#0a1030');
  bg.addColorStop(1, '#12082a');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  for (const neb of state.nebulas) {
    const g = ctx.createRadialGradient(neb.x, neb.y, 0, neb.x, neb.y, neb.r);
    g.addColorStop(0, neb.color + '55');
    g.addColorStop(1, neb.color + '00');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(neb.x, neb.y, neb.r, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const star of state.stars) {
    const tw = 0.55 + 0.45 * Math.sin(state.time * 2 + star.twinkle);
    ctx.globalAlpha = tw;
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

function drawStation(ctx, state) {
  const s = STATION;
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.strokeStyle = '#ffd166';
  ctx.lineWidth = 2;
  ctx.fillStyle = '#2a2f45';
  ctx.beginPath();
  ctx.arc(0, 0, s.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.beginPath();
  ctx.arc(0, 0, s.r * 0.55, 0, Math.PI * 2);
  ctx.fillStyle = '#ffd166';
  ctx.fill();
  ctx.strokeStyle = '#ffd166';
  ctx.beginPath();
  ctx.moveTo(-s.r - 16, 0);
  ctx.lineTo(-s.r + 4, 0);
  ctx.moveTo(s.r - 4, 0);
  ctx.lineTo(s.r + 16, 0);
  ctx.stroke();
  ctx.restore();
  label(ctx, s.name + '  ·  REFUEL', s.x, s.y - s.r - 12, '#ffd166');
}

function drawPlanet(ctx, planet, time) {
  ctx.save();
  ctx.translate(planet.x, planet.y);
  // Glow.
  const glow = ctx.createRadialGradient(0, 0, planet.r * 0.6, 0, 0, planet.r * 1.9);
  glow.addColorStop(0, planet.glow + '33');
  glow.addColorStop(1, planet.glow + '00');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(0, 0, planet.r * 1.9, 0, Math.PI * 2);
  ctx.fill();
  // Ring for the gas giant.
  if (planet.ring) {
    ctx.strokeStyle = '#d9c2ff';
    ctx.lineWidth = 5;
    ctx.globalAlpha = 0.75;
    ctx.beginPath();
    ctx.ellipse(0, 0, planet.r * 1.65, planet.r * 0.42, -0.35, 0, Math.PI * 2);
    ctx.stroke();
    ctx.globalAlpha = 1;
  }
  // Body.
  const g = ctx.createRadialGradient(-planet.r * 0.35, -planet.r * 0.4, planet.r * 0.1, 0, 0, planet.r);
  g.addColorStop(0, planet.color);
  g.addColorStop(1, planet.dark);
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(0, 0, planet.r, 0, Math.PI * 2);
  ctx.fill();
  // Surface patches, slowly drifting.
  ctx.globalAlpha = 0.35;
  ctx.fillStyle = planet.dark;
  for (let i = 0; i < 3; i += 1) {
    const a = time * 0.05 + (i * Math.PI * 2) / 3;
    ctx.beginPath();
    ctx.ellipse(Math.cos(a) * planet.r * 0.45, Math.sin(a) * planet.r * 0.35, planet.r * 0.32, planet.r * 0.2, a, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // Surveyed checkmark ring.
  if (planet.done) {
    ctx.strokeStyle = '#7dff9a';
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.beginPath();
    ctx.arc(0, 0, planet.r + 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.setLineDash([]);
  }
  ctx.restore();
  const tag = planet.done ? `✓ ${planet.name}` : planet.name;
  label(ctx, tag, planet.x, planet.y - planet.r - 12, planet.done ? '#7dff9a' : '#ffffff');
  if (planet.depot && !planet.done) label(ctx, 'FUEL DEPOT', planet.x, planet.y + planet.r + 18, '#ffd166');
}

function drawAsteroid(ctx, rock) {
  ctx.save();
  ctx.translate(rock.x, rock.y);
  ctx.rotate(rock.rot);
  ctx.fillStyle = '#8a7f74';
  ctx.strokeStyle = '#5c534a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  for (let i = 0; i < 8; i += 1) {
    const a = (i / 8) * Math.PI * 2;
    const rr = rock.r * (0.75 + 0.25 * Math.sin(rock.seed + i * 2.3));
    if (i === 0) ctx.moveTo(Math.cos(a) * rr, Math.sin(a) * rr);
    else ctx.lineTo(Math.cos(a) * rr, Math.sin(a) * rr);
  }
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#6b6156';
  ctx.beginPath();
  ctx.arc(-rock.r * 0.25, -rock.r * 0.15, rock.r * 0.22, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawWaypoint(ctx, state) {
  if (!state.waypoint) return;
  ctx.save();
  ctx.strokeStyle = '#7fd4ff';
  ctx.lineWidth = 2;
  ctx.setLineDash([6, 5]);
  ctx.beginPath();
  ctx.arc(state.waypoint.x, state.waypoint.y, 12, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.beginPath();
  ctx.moveTo(state.waypoint.x - 18, state.waypoint.y);
  ctx.lineTo(state.waypoint.x + 18, state.waypoint.y);
  ctx.moveTo(state.waypoint.x, state.waypoint.y - 18);
  ctx.lineTo(state.waypoint.x, state.waypoint.y + 18);
  ctx.stroke();
  ctx.restore();
}

function drawShip(ctx, state) {
  const ship = state.ship;
  ctx.save();
  ctx.translate(ship.x, ship.y);
  if (state.invulnerable > 0 && Math.floor(state.time * 12) % 2 === 0) ctx.globalAlpha = 0.35;
  ctx.rotate(ship.angle);
  // Engine flame.
  if (ship.thrusting) {
    const flame = 14 + Math.random() * 10;
    ctx.fillStyle = '#ffb347';
    ctx.beginPath();
    ctx.moveTo(-12, -6);
    ctx.lineTo(-12 - flame, 0);
    ctx.lineTo(-12, 6);
    ctx.closePath();
    ctx.fill();
  }
  // Hull: a small survey shuttle.
  ctx.fillStyle = '#e8eef5';
  ctx.strokeStyle = '#7fd4ff';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(18, 0);
  ctx.lineTo(-10, -10);
  ctx.lineTo(-6, 0);
  ctx.lineTo(-10, 10);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();
  ctx.fillStyle = '#2ec8b8';
  ctx.beginPath();
  ctx.arc(4, 0, 4.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  // Scan progress ring.
  if (state.scanTarget) {
    ctx.save();
    ctx.strokeStyle = '#7dff9a';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.arc(ship.x, ship.y, 26, -Math.PI / 2, -Math.PI / 2 + state.scanProgress * Math.PI * 2);
    ctx.stroke();
    ctx.fillStyle = '#7dff9a';
    ctx.font = FONT;
    ctx.textAlign = 'center';
    ctx.fillText(`SCANNING ${state.scanTarget.name}…`, ship.x, ship.y - 34);
    ctx.restore();
  }
  // Refuel note.
  if (state.refueling) {
    ctx.fillStyle = '#ffd166';
    ctx.font = FONT;
    ctx.textAlign = 'center';
    ctx.fillText('REFUELING…', ship.x, ship.y + 34);
  }
}

function drawHud(ctx, state) {
  ctx.save();
  // Top bar.
  ctx.fillStyle = 'rgba(5, 12, 28, 0.82)';
  ctx.fillRect(0, 0, FIELD.width, 54);
  ctx.strokeStyle = '#2a3a5f';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(0, 54);
  ctx.lineTo(FIELD.width, 54);
  ctx.stroke();
  ctx.font = FONT;
  ctx.textAlign = 'left';
  ctx.fillStyle = '#ffffff';
  ctx.fillText('ASTRA SURVEY', 16, 22);
  ctx.fillStyle = '#8fa8d8';
  ctx.font = '13px "Segoe UI", system-ui, sans-serif';
  ctx.fillText(`Surveyed ${state.scanned}/6 worlds`, 16, 42);
  // Fuel bar.
  bar(ctx, 210, 14, 150, 14, state.fuel / 100, state.fuel < 25 ? '#ff5a5a' : '#ffb347', 'FUEL');
  // Hull bar.
  bar(ctx, 430, 14, 150, 14, state.hull / 100, state.hull < 30 ? '#ff5a5a' : '#58c96b', 'HULL');
  // Resources.
  ctx.font = FONT;
  ctx.fillStyle = '#7fd4ff';
  ctx.fillText(`He-3  ${state.helium}`, 620, 26);
  ctx.fillStyle = '#c9a6ff';
  ctx.fillText(`Minerals  ${state.minerals}`, 730, 26);
  ctx.fillStyle = '#ffd166';
  ctx.fillText(`Credits  ${state.credits}`, 870, 26);
  ctx.fillStyle = '#ffffff';
  ctx.fillText(`SCORE  ${state.score}`, 1010, 26);
  ctx.font = '13px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = '#8fa8d8';
  ctx.fillText('WASD / arrows: thrust   ·   E or click a planet: scan   ·   click space: set course   ·   R: restart', 620, 44);
  ctx.restore();
}

function bar(ctx, x, y, w, h, frac, color, name) {
  ctx.fillStyle = '#1a2440';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = color;
  ctx.fillRect(x, y, w * Math.max(0, Math.min(1, frac)), h);
  ctx.strokeStyle = '#3a4a70';
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 11px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`${name} ${Math.round(frac * 100)}`, x + 4, y + h - 3);
}

function drawLog(ctx, state) {
  const x = FIELD.width - 312;
  const y = 66;
  const w = 296;
  const h = 34 + state.log.length * 20;
  ctx.save();
  ctx.fillStyle = 'rgba(5, 12, 28, 0.82)';
  ctx.fillRect(x, y, w, h);
  ctx.strokeStyle = '#2a3a5f';
  ctx.strokeRect(x, y, w, h);
  ctx.fillStyle = '#ffd166';
  ctx.font = 'bold 14px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('DISCOVERY LOG', x + 12, y + 22);
  ctx.font = '13px "Segoe UI", system-ui, sans-serif';
  ctx.fillStyle = '#d7e2ff';
  state.log.forEach((line, i) => {
    ctx.fillText('• ' + line, x + 12, y + 44 + i * 20, w - 24);
  });
  ctx.restore();
}

function drawMessage(ctx, state) {
  ctx.save();
  ctx.font = FONT_MED;
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.shadowColor = '#000000';
  ctx.shadowBlur = 6;
  ctx.fillText(state.message, FIELD.width / 2, FIELD.height - 34);
  ctx.restore();
}

function drawTitle(ctx, state, _best) {
  ctx.save();
  ctx.fillStyle = 'rgba(3, 6, 18, 0.55)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffffff';
  ctx.font = FONT_BIG;
  ctx.fillText('ASTRA SURVEY', FIELD.width / 2, 218);
  ctx.fillStyle = '#7fd4ff';
  ctx.font = FONT_MED;
  ctx.fillText('A deep-space survey expedition', FIELD.width / 2, 258);
  ctx.fillStyle = '#d7e2ff';
  ctx.font = '17px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('Pilot the survey shuttle across the Virelia Reach. Scan all 6 worlds,', FIELD.width / 2, 316);
  ctx.fillText('harvest Helium-3 and minerals, dodge the asteroid belt — and mind your fuel.', FIELD.width / 2, 342);
  ctx.fillStyle = '#ffd166';
  ctx.font = FONT;
  ctx.fillText('WASD / ARROW KEYS — thrust      E or CLICK a planet — scan', FIELD.width / 2, 398);
  ctx.fillText('CLICK empty space — set course      Fly to Meridian Station or a depot to refuel', FIELD.width / 2, 424);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px "Segoe UI", system-ui, sans-serif';
  const blink = Math.floor(state.time * 2) % 2 === 0;
  if (blink) ctx.fillText('— press SPACE or CLICK to launch —', FIELD.width / 2, 486);
  ctx.fillStyle = '#8fa8d8';
  ctx.font = '13px "Segoe UI", system-ui, sans-serif';
  ctx.fillText('An original game — no assets, names or music copied from any other game.', FIELD.width / 2, 660);
  ctx.restore();
}

function drawEndPanel(ctx, state, title, color, best) {
  ctx.save();
  ctx.fillStyle = 'rgba(3, 6, 18, 0.62)';
  ctx.fillRect(0, 0, FIELD.width, FIELD.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = color;
  ctx.font = FONT_BIG;
  ctx.fillText(title, FIELD.width / 2, 200);
  ctx.fillStyle = '#ffffff';
  ctx.font = FONT_MED;
  const lines = [
    `Worlds surveyed:  ${state.scanned} / 6`,
    `Helium-3:  ${state.helium}      Minerals:  ${state.minerals}      Credits:  ${state.credits}`,
    `Fuel left:  ${Math.round(state.fuel)}      Hull:  ${Math.round(state.hull)}`,
    `FINAL SCORE:  ${state.score}`,
  ];
  lines.forEach((line, i) => ctx.fillText(line, FIELD.width / 2, 262 + i * 36));
  if (best > 0) {
    ctx.fillStyle = '#8fa8d8';
    ctx.font = '15px "Segoe UI", system-ui, sans-serif';
    ctx.fillText(`Best score this session: ${best}`, FIELD.width / 2, 262 + lines.length * 36 + 8);
  }
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 20px "Segoe UI", system-ui, sans-serif';
  const blink = Math.floor(state.time * 2) % 2 === 0;
  if (blink) ctx.fillText('— press R to fly again —', FIELD.width / 2, 500);
  ctx.restore();
}

function label(ctx, text, x, y, color) {
  ctx.save();
  ctx.font = 'bold 13px "Segoe UI", system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(3, 6, 18, 0.6)';
  const w = ctx.measureText(text).width + 10;
  ctx.fillRect(x - w / 2, y - 13, w, 17);
  ctx.fillStyle = color;
  ctx.fillText(text, x, y);
  ctx.restore();
}
