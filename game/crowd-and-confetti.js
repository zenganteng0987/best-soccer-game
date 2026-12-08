// Crowd and confetti: terraces behind both goals erupt when the ball crosses the line.
'use strict';
const FDcrowd = globalThis.FD = globalThis.FD || {};
const CROWD_COLORS = ['#ffd83d', '#ffffff', '#d7263d', '#1557c0', '#ffb3c1', '#9be15d', '#f2c49b'];
const crowdDots = [];
// Tiered terraces: neat seat rows of heads, home reds left, away blues right.
for (let row = 0; row < 4; row++) {
  for (let seat = 0; seat < 118; seat++) {
    const i = row * 118 + seat;
    const hash = Math.abs(Math.sin(i * 127.1) * 43758.5453) % 1;
    const homeSide = seat < 78;
    crowdDots.push({
      x: 26 + seat * 10.6 + (row % 2) * 5,
      y: 108 + row * 11,
      c: hash < 0.42 ? (homeSide ? '#d7263d' : '#1557c0') : CROWD_COLORS[i % CROWD_COLORS.length],
      ph: (i % 17) * 0.37,
    });
    crowdDots.push({
      x: 26 + seat * 10.6 + (row % 2) * 5,
      y: 754 + row * 10,
      c: hash < 0.42 ? (homeSide ? '#d7263d' : '#1557c0') : CROWD_COLORS[(i + 3) % CROWD_COLORS.length],
      ph: (i % 13) * 0.41,
    });
  }
}

function drawTerraceCrowd(ctx, state) {
  // Stand tiers with aisle steps, then the crowd rows bounce on a goal.
  for (let tier = 0; tier < 4; tier++) {
    ctx.fillStyle = tier % 2 ? '#14301f' : '#10281a';
    ctx.fillRect(0, 100 + tier * 12, 1280, 12);
    ctx.fillStyle = tier % 2 ? '#10281a' : '#14301f';
    ctx.fillRect(0, 748 + tier * 11, 1280, 11);
  }
  ctx.fillStyle = 'rgba(255,255,255,.16)';
  for (const aisleX of [318, 638, 958]) { ctx.fillRect(aisleX, 100, 7, 50); ctx.fillRect(aisleX, 748, 7, 44); }
  const bounce = state.crowdEnergy > 0 ? 4.5 : 1;
  for (const d of crowdDots) {
    const bob = Math.sin(state.time * (state.crowdEnergy > 0 ? 11 : 2.4) + d.ph) * bounce;
    ctx.fillStyle = d.c;
    ctx.beginPath(); ctx.arc(d.x, d.y + bob, 3.1, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#f2c49b';
    ctx.beginPath(); ctx.arc(d.x, d.y - 3.4 + bob, 1.7, 0, Math.PI * 2); ctx.fill();
  }
  // ad boards
  ctx.fillStyle = '#0d3b8c'; ctx.fillRect(90, 720, 1100, 0);
  ctx.font = 'bold 15px Verdana'; ctx.textAlign = 'center';
  const boards = ['FLOODLIGHT DERBY', 'HARBOR REDS', 'METRO BLUES', 'SEVEN-A-SIDE'];
  for (let i = 0; i < 4; i++) {
    ctx.fillStyle = i % 2 ? '#d7263d' : '#0d3b8c';
    ctx.fillRect(90 + i * 275, 722, 275, 24);
    ctx.fillStyle = '#fff'; ctx.fillText(boards[i], 90 + i * 275 + 137, 739);
  }
}

function reactCrowdToGoal(state, scoringTeam) {
  state.crowdEnergy = 3.2;
  const colors = scoringTeam === 0 ? ['#d7263d', '#ffffff', '#ffd83d'] : ['#1557c0', '#ffd83d', '#ffffff'];
  for (let i = 0; i < 190; i++) {
    state.confetti.push({
      x: 140 + Math.random() * 1000, y: 120 + Math.random() * 160,
      vx: (Math.random() - 0.5) * 130, vy: 40 + Math.random() * 150,
      rot: Math.random() * Math.PI, c: colors[i % colors.length],
    });
  }
}

function updateAndDrawConfetti(ctx, state, dt) {
  state.crowdEnergy = Math.max(0, state.crowdEnergy - dt);
  state.confetti = state.confetti.filter(p => p.y < 800);
  for (const p of state.confetti) {
    p.x += p.vx * dt; p.y += p.vy * dt; p.vy += 60 * dt; p.rot += dt * 6;
    ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot);
    ctx.fillStyle = p.c; ctx.fillRect(-5, -2.5, 10, 5); ctx.restore();
  }
}
FDcrowd.drawTerraceCrowd = drawTerraceCrowd;
FDcrowd.reactCrowdToGoal = reactCrowdToGoal;
FDcrowd.updateAndDrawConfetti = updateAndDrawConfetti;
