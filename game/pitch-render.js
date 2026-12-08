// Pitch rendering: mowing stripes, full markings, goals with nets, floodlight vignette.
'use strict';
const FD = globalThis.FD = globalThis.FD || {};
FD.PITCH = { x: 90, y: 150, w: 1100, h: 570, goalHalf: 62, goalDepth: 34 };
FD.TEAMS = [
  { name: 'HARBOR REDS', short: 'RED', shirt: '#d7263d', trim: '#ffffff', shorts: '#ffffff', skin: '#f2c49b' },
  { name: 'METRO BLUES', short: 'BLU', shirt: '#1557c0', trim: '#ffd83d', shorts: '#ffd83d', skin: '#c98a5e' },
];

function drawPitchWithMarkings(ctx) {
  const P = FD.PITCH;
  ctx.fillStyle = '#0b2e18'; ctx.fillRect(0, 0, 1280, 800);
  // mowing stripes
  for (let i = 0; i < 14; i++) {
    ctx.fillStyle = i % 2 ? '#1e8a42' : '#17753a';
    ctx.fillRect(P.x + (P.w / 14) * i, P.y, P.w / 14 + 1, P.h);
  }
  ctx.fillStyle = 'rgba(255,255,255,.05)';
  ctx.fillRect(P.x, P.y, P.w, 26);
  const line = (x1, y1, x2, y2) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); };
  ctx.strokeStyle = 'rgba(255,255,255,.92)'; ctx.lineWidth = 4;
  ctx.strokeRect(P.x, P.y, P.w, P.h);
  line(P.x + P.w / 2, P.y, P.x + P.w / 2, P.y + P.h);
  ctx.beginPath(); ctx.arc(P.x + P.w / 2, P.y + P.h / 2, 82, 0, Math.PI * 2); ctx.stroke();
  ctx.fillStyle = '#fff';
  ctx.beginPath(); ctx.arc(P.x + P.w / 2, P.y + P.h / 2, 6, 0, Math.PI * 2); ctx.fill();
  for (const side of [0, 1]) {
    const gx = side === 0 ? P.x : P.x + P.w;
    const dir = side === 0 ? 1 : -1;
    // penalty box, six-yard box, penalty spot, arc
    ctx.strokeRect(Math.min(gx, gx + dir * 150), P.y + P.h / 2 - 155, 150, 310);
    ctx.strokeRect(Math.min(gx, gx + dir * 58), P.y + P.h / 2 - 82, 58, 164);
    ctx.beginPath(); ctx.arc(gx + dir * 104, P.y + P.h / 2, 5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath();
    ctx.arc(gx + dir * 104, P.y + P.h / 2, 66, side === 0 ? -0.93 : Math.PI - 0.93, side === 0 ? 0.93 : Math.PI + 0.93);
    ctx.stroke();
  }
  // corner arcs
  for (const [cx, cy, a] of [[P.x, P.y, 0], [P.x + P.w, P.y, Math.PI / 2], [P.x + P.w, P.y + P.h, Math.PI], [P.x, P.y + P.h, -Math.PI / 2]]) {
    ctx.beginPath(); ctx.arc(cx, cy, 18, a, a + Math.PI / 2); ctx.stroke();
  }
  drawGoalsWithNets(ctx);
  // floodlight vignette
  const g = ctx.createRadialGradient(640, 420, 320, 640, 420, 900);
  g.addColorStop(0, 'rgba(255,255,220,0)'); g.addColorStop(1, 'rgba(0,0,0,.38)');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 800);
}

function drawGoalsWithNets(ctx) {
  const P = FD.PITCH, cy = P.y + P.h / 2;
  for (const side of [0, 1]) {
    const gx = side === 0 ? P.x - P.goalDepth : P.x + P.w;
    ctx.fillStyle = 'rgba(240,248,255,.30)'; ctx.fillRect(gx, cy - P.goalHalf, P.goalDepth, P.goalHalf * 2);
    ctx.strokeStyle = 'rgba(255,255,255,.45)'; ctx.lineWidth = 1;
    for (let i = 1; i < 4; i++) { ctx.beginPath(); ctx.moveTo(gx + (P.goalDepth / 4) * i, cy - P.goalHalf); ctx.lineTo(gx + (P.goalDepth / 4) * i, cy + P.goalHalf); ctx.stroke(); }
    for (let i = 1; i < 8; i++) { ctx.beginPath(); ctx.moveTo(gx, cy - P.goalHalf + (P.goalHalf * 2 / 8) * i); ctx.lineTo(gx + P.goalDepth, cy - P.goalHalf + (P.goalHalf * 2 / 8) * i); ctx.stroke(); }
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 6;
    ctx.strokeRect(gx, cy - P.goalHalf, P.goalDepth, P.goalHalf * 2);
  }
}

function drawPlayerKit(ctx, p, hasBall, controlled) {
  const base = FD.TEAMS[p.team];
  // Keepers wear their own colours so the last line reads at a glance.
  const t = p.role === 'GK'
    ? { shirt: p.team === 0 ? '#f5c400' : '#7b2d8b', trim: '#141414', shorts: '#141414', skin: base.skin }
    : base;
  const diving = p.role === 'GK' && p.diveT > 0;
  if (diving) {
    // Full-stretch dive: body horizontal toward the ball side, gloves leading.
    const dirY = p.diveY >= p.y ? 1 : -1;
    ctx.fillStyle = 'rgba(0,0,0,.32)';
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 16, 26, 7, 0, 0, Math.PI * 2); ctx.fill();
    ctx.strokeStyle = t.shirt; ctx.lineWidth = 22; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(p.x, p.y - dirY * 18); ctx.lineTo(p.x, p.y + dirY * 14); ctx.stroke();
    ctx.strokeStyle = t.shorts; ctx.lineWidth = 9;
    ctx.beginPath(); ctx.moveTo(p.x, p.y - dirY * 18); ctx.lineTo(p.x - 10, p.y - dirY * 34); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(p.x, p.y - dirY * 18); ctx.lineTo(p.x + 10, p.y - dirY * 32); ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.beginPath(); ctx.arc(p.x - 6, p.y + dirY * 24, 6, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(p.x + 7, p.y + dirY * 22, 6, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = t.skin;
    ctx.beginPath(); ctx.arc(p.x, p.y + dirY * 8, 8, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.font = 'bold 13px Verdana'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.fillText(String(p.number), p.x, p.y - dirY * 6);
    return;
  }
  ctx.fillStyle = 'rgba(0,0,0,.32)';
  ctx.beginPath(); ctx.ellipse(p.x, p.y + 17, 15, 6, 0, 0, Math.PI * 2); ctx.fill();
  if (controlled) {
    ctx.strokeStyle = '#ffe83d'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.ellipse(p.x, p.y + 15, 20, 9, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffe83d';
    ctx.beginPath(); ctx.moveTo(p.x - 8, p.y - 34); ctx.lineTo(p.x + 8, p.y - 34); ctx.lineTo(p.x, p.y - 24); ctx.closePath(); ctx.fill();
  }
  // legs in stride
  const stride = Math.sin(p.anim) * 7;
  ctx.strokeStyle = t.shorts; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(p.x, p.y + 6); ctx.lineTo(p.x - 6 + stride, p.y + 18); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(p.x, p.y + 6); ctx.lineTo(p.x + 6 - stride, p.y + 18); ctx.stroke();
  // torso kit with trim stripe and number
  ctx.fillStyle = t.shirt;
  ctx.beginPath(); ctx.arc(p.x, p.y, 15, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = t.trim; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(p.x - 13, p.y + 6); ctx.lineTo(p.x + 13, p.y + 6); ctx.stroke();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 13px Verdana'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(String(p.number), p.x, p.y - 3);
  // head
  ctx.fillStyle = t.skin;
  ctx.beginPath(); ctx.arc(p.x, p.y - 17, 8, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#26221f';
  ctx.beginPath(); ctx.arc(p.x, p.y - 20, 8, Math.PI, Math.PI * 2); ctx.fill();
  if (hasBall) { ctx.fillStyle = 'rgba(255,232,61,.9)'; ctx.beginPath(); ctx.arc(p.x, p.y - 30, 3, 0, Math.PI * 2); ctx.fill(); }
}
FD.drawPitchWithMarkings = drawPitchWithMarkings;
FD.drawPlayerKit = drawPlayerKit;
