// Keyboard and mouse input, translated into canvas coordinates.
function createInput(canvas) {
  const input = {
    keys: new Set(), pressed: new Set(),
    mouseX: pitchCenterX() + 260, mouseY: pitchCenterY(), mouseDown: false, mousePressed: false, mouseReleased: false, mouseSeen: false
  };
  function canvasPoint(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: (event.clientX - rect.left) * VIEW.width / rect.width,
      y: (event.clientY - rect.top) * VIEW.height / rect.height
    };
  }
  window.addEventListener('keydown', (event) => {
    const key = event.key.toLowerCase();
    if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) event.preventDefault();
    if (!input.keys.has(key)) input.pressed.add(key);
    input.keys.add(key);
  });
  window.addEventListener('keyup', (event) => input.keys.delete(event.key.toLowerCase()));
  canvas.addEventListener('mousemove', (event) => {
    const point = canvasPoint(event);
    input.mouseX = point.x; input.mouseY = point.y; input.mouseSeen = true;
  });
  canvas.addEventListener('mousedown', (event) => {
    const point = canvasPoint(event);
    input.mouseX = point.x; input.mouseY = point.y; input.mouseSeen = true;
    input.mouseDown = true; input.mousePressed = true;
  });
  window.addEventListener('mouseup', () => {
    if (input.mouseDown) input.mouseReleased = true;
    input.mouseDown = false;
  });
  input.moveVector = function moveVector() {
    let x = 0, y = 0;
    if (input.keys.has('a') || input.keys.has('arrowleft')) x -= 1;
    if (input.keys.has('d') || input.keys.has('arrowright')) x += 1;
    if (input.keys.has('w') || input.keys.has('arrowup')) y -= 1;
    if (input.keys.has('s') || input.keys.has('arrowdown')) y += 1;
    const length = Math.hypot(x, y) || 1;
    return { x: x / length, y: y / length, moving: x !== 0 || y !== 0 };
  };
  input.endFrame = function endFrame() {
    input.pressed.clear();
    input.mousePressed = false;
    input.mouseReleased = false;
  };
  return input;
}
