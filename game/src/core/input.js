// Keyboard + mouse + touch, same-frame edges. The game reads thrust
// direction and pointer position from here every tick.
export function createInput(canvas) {
  const input = {
    keys: new Set(),
    justPressed: new Set(),
    pointer: { x: 0, y: 0, down: false, active: false },
    touch: false,
  };

  const KEYMAP = {
    KeyW: 'up', ArrowUp: 'up',
    KeyS: 'down', ArrowDown: 'down',
    KeyA: 'left', ArrowLeft: 'left',
    KeyD: 'right', ArrowRight: 'right',
  };

  window.addEventListener('keydown', (e) => {
    if (e.code === 'Space') e.preventDefault();
    if (!e.repeat) input.justPressed.add(e.code);
    input.keys.add(e.code);
    if (KEYMAP[e.code]) e.preventDefault();
  });
  window.addEventListener('keyup', (e) => input.keys.delete(e.code));
  window.addEventListener('blur', () => input.keys.clear());

  function toGame(e) {
    const rect = canvas.getBoundingClientRect();
    const sx = canvas.width / rect.width;
    const sy = canvas.height / rect.height;
    return { x: (e.clientX - rect.left) * sx, y: (e.clientY - rect.top) * sy };
  }

  canvas.addEventListener('pointerdown', (e) => {
    const p = toGame(e);
    input.pointer.x = p.x; input.pointer.y = p.y;
    input.pointer.down = true; input.pointer.active = true;
    if (e.pointerType === 'touch') input.touch = true;
    input.justPressed.add('Pointer');
  });
  window.addEventListener('pointermove', (e) => {
    if (!input.pointer.down) return;
    const p = toGame(e);
    input.pointer.x = p.x; input.pointer.y = p.y;
  });
  window.addEventListener('pointerup', () => { input.pointer.down = false; });

  /** Keyboard thrust vector, or null when no thrust key is held. */
  input.keyVector = function keyVector() {
    let x = 0, y = 0;
    if (input.keys.has('KeyA') || input.keys.has('ArrowLeft')) x -= 1;
    if (input.keys.has('KeyD') || input.keys.has('ArrowRight')) x += 1;
    if (input.keys.has('KeyW') || input.keys.has('ArrowUp')) y -= 1;
    if (input.keys.has('KeyS') || input.keys.has('ArrowDown')) y += 1;
    if (x === 0 && y === 0) return null;
    const len = Math.hypot(x, y);
    return { x: x / len, y: y / len };
  };

  /** True once for the tick the key was pressed; cleared by the world. */
  input.pressed = function pressed(code) {
    return input.justPressed.has(code);
  };

  input.endTick = function endTick() {
    input.justPressed.clear();
  };

  return input;
}
