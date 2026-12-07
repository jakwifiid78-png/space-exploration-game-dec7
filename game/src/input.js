// Keyboard + mouse input: WASD/arrows thrust, E scans, Space launches, R restarts,
// a click on a planet scans it (when close) and a click on empty space sets a course.
export function createInput(canvas, onLaunch, onRestart) {
  const keys = new Set();
  const input = { x: 0, y: 0, scan: false, waypoint: null };
  let click = null; // {x, y} in logical field coordinates, consumed once per frame

  function keyDown(event) {
    if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '].includes(event.key)) event.preventDefault();
    keys.add(event.key.toLowerCase());
    if (event.key === ' ') onLaunch();
    if (event.key.toLowerCase() === 'r') onRestart();
  }
  function keyUp(event) {
    keys.delete(event.key.toLowerCase());
  }
  function pointerDown(event) {
    const rect = canvas.getBoundingClientRect();
    const scaleX = 1280 / rect.width;
    const scaleY = 720 / rect.height;
    click = { x: (event.clientX - rect.left) * scaleX, y: (event.clientY - rect.top) * scaleY };
    onLaunch();
  }
  window.addEventListener('keydown', keyDown);
  window.addEventListener('keyup', keyUp);
  canvas.addEventListener('pointerdown', pointerDown);

  return {
    /** Read the current input for one simulation step. */
    poll(state) {
      let x = 0;
      let y = 0;
      if (keys.has('a') || keys.has('arrowleft')) x -= 1;
      if (keys.has('d') || keys.has('arrowright')) x += 1;
      if (keys.has('w') || keys.has('arrowup')) y -= 1;
      if (keys.has('s') || keys.has('arrowdown')) y += 1;
      const scanKey = keys.has('e');
      // A click is consumed exactly once: on a planet it scans, elsewhere it sets a course.
      let scan = scanKey;
      if (click) {
        const c = click;
        click = null;
        let hit = null;
        for (const p of state.planets) {
          if (!p.done && Math.hypot(c.x - p.x, c.y - p.y) < p.r + 30) {
            hit = p;
            break;
          }
        }
        if (hit) {
          input.waypoint = null;
          scan = true;
          // Nudge the ship toward the planet if it is just out of scan range.
          state.waypoint = { x: hit.x, y: hit.y };
        } else {
          state.waypoint = { x: c.x, y: c.y };
        }
      }
      input.x = x;
      input.y = y;
      input.scan = scan;
      return input;
    },
  };
}
