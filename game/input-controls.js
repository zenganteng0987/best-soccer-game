// Input controls: WASD/arrows to move, mouse to aim, click pass, hold to charge the shot.
'use strict';
const FDinput = globalThis.FD = globalThis.FD || {};
const keysDown = new Set();
const mouseAim = { x: 900, y: 435, down: false };

function readMovementVector() {
  let x = 0, y = 0;
  if (keysDown.has('a') || keysDown.has('arrowleft')) x -= 1;
  if (keysDown.has('d') || keysDown.has('arrowright')) x += 1;
  if (keysDown.has('w') || keysDown.has('arrowup')) y -= 1;
  if (keysDown.has('s') || keysDown.has('arrowdown')) y += 1;
  const d = Math.hypot(x, y) || 1;
  return { x: x / d, y: y / d, active: x !== 0 || y !== 0 };
}
function isSprinting() { return keysDown.has('shift'); }
function bindInputControls(canvas, hooks) {
  addEventListener('keydown', e => {
    const k = e.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
    if (!keysDown.has(k)) {
      if (k === 'j') hooks.onPass(false);
      if (k === 'l') hooks.onTackle();
      if (k === 'p') hooks.onPause();
      if (k === ' ' || k === 'k') hooks.onShootStart();
      if (k === 'enter') hooks.onConfirm();
    }
    keysDown.add(k === ' ' ? 'space' : k);
  });
  addEventListener('keyup', e => {
    const k = e.key.toLowerCase();
    keysDown.delete(k === ' ' ? 'space' : k);
    if (k === ' ' || k === 'k') hooks.onShootRelease();
  });
  const toGame = e => {
    const r = canvas.getBoundingClientRect();
    mouseAim.x = (e.clientX - r.left) * (1280 / r.width);
    mouseAim.y = (e.clientY - r.top) * (800 / r.height);
  };
  canvas.addEventListener('mousemove', toGame);
  canvas.addEventListener('mousedown', e => { toGame(e); mouseAim.down = true; hooks.onPass(e.shiftKey); });
  addEventListener('mouseup', () => { mouseAim.down = false; });
}
FDinput.readMovementVector = readMovementVector;
FDinput.isSprinting = isSprinting;
FDinput.bindInputControls = bindInputControls;
FDinput.mouseAim = mouseAim;
FDinput.keysDown = keysDown;
