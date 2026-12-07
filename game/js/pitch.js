// Pitch geometry and the marked, striped night-league field.
const PITCH = { left: 92, right: 1188, top: 152, bottom: 698, goalTop: 362, goalBottom: 488, goalDepth: 34 };
const VIEW = { width: 1280, height: 800 };

function pitchCenterX() { return (PITCH.left + PITCH.right) / 2; }
function pitchCenterY() { return (PITCH.top + PITCH.bottom) / 2; }
function clampToPitch(value, low, high) { return Math.max(low, Math.min(high, value)); }

function drawStripedGrass(ctx) {
  const stripeCount = 14;
  const stripeWidth = (PITCH.right - PITCH.left) / stripeCount;
  for (let i = 0; i < stripeCount; i++) {
    ctx.fillStyle = i % 2 === 0 ? '#2e9e4f' : '#278a43';
    ctx.fillRect(PITCH.left + i * stripeWidth, PITCH.top, stripeWidth + 1, PITCH.bottom - PITCH.top);
  }
  const sheen = ctx.createLinearGradient(0, PITCH.top, 0, PITCH.bottom);
  sheen.addColorStop(0, 'rgba(255,255,210,0.13)');
  sheen.addColorStop(0.5, 'rgba(255,255,255,0)');
  sheen.addColorStop(1, 'rgba(0,40,20,0.18)');
  ctx.fillStyle = sheen;
  ctx.fillRect(PITCH.left, PITCH.top, PITCH.right - PITCH.left, PITCH.bottom - PITCH.top);
}

function drawPitchMarkings(ctx) {
  const cx = pitchCenterX(), cy = pitchCenterY();
  ctx.strokeStyle = 'rgba(255,255,255,0.94)';
  ctx.lineWidth = 4;
  ctx.strokeRect(PITCH.left, PITCH.top, PITCH.right - PITCH.left, PITCH.bottom - PITCH.top);
  ctx.beginPath(); ctx.moveTo(cx, PITCH.top); ctx.lineTo(cx, PITCH.bottom); ctx.stroke();
  ctx.beginPath(); ctx.arc(cx, cy, 82, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(cx, cy, 6, 0, Math.PI * 2); ctx.fill();
  drawPenaltyArea(ctx, PITCH.left, 1);
  drawPenaltyArea(ctx, PITCH.right, -1);
  for (const [x, y, start] of [[PITCH.left, PITCH.top, 0], [PITCH.right, PITCH.top, Math.PI / 2], [PITCH.right, PITCH.bottom, Math.PI], [PITCH.left, PITCH.bottom, -Math.PI / 2]]) {
    ctx.beginPath(); ctx.arc(x, y, 20, start, start + Math.PI / 2); ctx.stroke();
  }
}

function drawPenaltyArea(ctx, lineX, direction) {
  const cy = pitchCenterY();
  ctx.strokeRect(direction > 0 ? lineX : lineX - 168, cy - 150, 168, 300);
  ctx.strokeRect(direction > 0 ? lineX : lineX - 68, cy - 82, 68, 164);
  const spotX = lineX + direction * 116;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(spotX, cy, 5, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath();
  if (direction > 0) ctx.arc(spotX, cy, 72, -0.93, 0.93);
  else ctx.arc(spotX, cy, 72, Math.PI - 0.93, Math.PI + 0.93);
  ctx.stroke();
}

function drawGoal(ctx, side) {
  const x = side < 0 ? PITCH.left - PITCH.goalDepth : PITCH.right;
  const mouthX = side < 0 ? PITCH.left : PITCH.right;
  ctx.fillStyle = 'rgba(235,248,255,0.20)';
  ctx.fillRect(x, PITCH.goalTop, PITCH.goalDepth, PITCH.goalBottom - PITCH.goalTop);
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.lineWidth = 1.5;
  for (let i = 1; i < 5; i++) {
    ctx.beginPath(); ctx.moveTo(x + i * PITCH.goalDepth / 5, PITCH.goalTop); ctx.lineTo(x + i * PITCH.goalDepth / 5, PITCH.goalBottom); ctx.stroke();
  }
  for (let i = 1; i < 7; i++) {
    const y = PITCH.goalTop + i * (PITCH.goalBottom - PITCH.goalTop) / 7;
    ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + PITCH.goalDepth, y); ctx.stroke();
  }
  ctx.strokeStyle = '#ffffff';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(mouthX, PITCH.goalTop); ctx.lineTo(mouthX, PITCH.goalBottom); ctx.stroke();
  ctx.fillStyle = '#ffffff';
  for (const y of [PITCH.goalTop, PITCH.goalBottom]) { ctx.beginPath(); ctx.arc(mouthX, y, 7, 0, Math.PI * 2); ctx.fill(); }
}

function drawAdvertisingBoards(ctx) {
  ctx.fillStyle = '#0b2d4d';
  ctx.fillRect(PITCH.left, PITCH.top - 30, PITCH.right - PITCH.left, 26);
  ctx.fillRect(PITCH.left, PITCH.bottom + 4, PITCH.right - PITCH.left, 26);
  ctx.fillStyle = '#ffd75e';
  ctx.font = 'bold 17px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('HARBOUR LIGHTS  •  NIGHT LEAGUE  •  EMBER CITY  •  PASS  •  PRESS  •  SHOOT', pitchCenterX(), PITCH.top - 11);
  ctx.fillStyle = '#9fe8ff';
  ctx.fillText('WASD MOVE   SHIFT SPRINT   SPACE PASS   HOLD X / CLICK SHOOT   Z TACKLE   Q SWITCH', pitchCenterX(), PITCH.bottom + 23);
}

function drawPitch(ctx) {
  ctx.fillStyle = '#1d6f38';
  ctx.fillRect(0, 118, VIEW.width, 612);
  drawStripedGrass(ctx);
  drawPitchMarkings(ctx);
  drawGoal(ctx, -1);
  drawGoal(ctx, 1);
  drawAdvertisingBoards(ctx);
}
