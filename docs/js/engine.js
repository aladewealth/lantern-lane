export function createEngine(canvas) {
  const ctx = canvas.getContext('2d');
  const state = {
    keys: {},
    pressed: new Set(),
    mouse: { x: 0, y: 0, clicked: false },
    running: false,
    startTime: 0,
    now: 0,
    dt: 0,
    lastTime: 0
  };

  const updateMouse = (e) => {
    const rect = canvas.getBoundingClientRect();
    state.mouse.x = ((e.clientX - rect.left) / rect.width) * 1280;
    state.mouse.y = ((e.clientY - rect.top) / rect.height) * 720;
  };

  window.addEventListener('keydown', (e) => {
    if (!state.keys[e.key]) state.pressed.add(e.key);
    state.keys[e.key] = true;
  });
  window.addEventListener('keyup', (e) => state.keys[e.key] = false);
  canvas.addEventListener('mousemove', updateMouse);
  canvas.addEventListener('mousedown', () => state.mouse.clicked = true);

  function loop(timestamp) {
    if (!state.running) return;
    if (!state.startTime) state.startTime = timestamp;
    state.now = (timestamp - state.startTime) / 1000;
    state.dt = (timestamp - state.lastTime) / 1000;
    state.lastTime = timestamp;

    state.render(ctx, state);
    state.pressed.clear();
    state.mouse.clicked = false;
    requestAnimationFrame(loop);
  }

  return {
    start: (renderFn) => {
      state.render = renderFn;
      state.running = true;
      requestAnimationFrame(loop);
    },
    stop: () => state.running = false,
    get now() { return state.now; },
    get dt() { return state.dt; },
    get keys() { return state.keys; },
    get pressed() { return state.pressed; },
    get mouse() { return state.mouse; }
  };
}