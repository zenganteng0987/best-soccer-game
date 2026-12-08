// Crowd and confetti: terraces behind both goals erupt when the ball crosses the line.
'use strict';
const FDcrowd = globalThis.FD = globalThis.FD || {};
const CROWD_COLORS = ['#ffd83d', '#ffffff', '#d7263d', '#1557c0', '#ffb3c1', '#9be15d', '#f2c49b'];
const crowdDots = [];
for (let i = 0; i < 900; i++) {
  const top = i % 2 === 0;
  const hashA = Math.abs(Math.sin(i * 127.1) * 43758.5453) % 1;
  const hashB = Math.abs(Math.sin(i * 311.7) * 12543.123) % 1;
  crowdDots.push({
    x: 20 + hashA * 1240,
    y: top ? 104 + hashB * 40 : 750 + hashB * 26,
    c: CROWD_COLORS[i % CROWD_COLORS.length],
    ph: (i % 17) * 0.37,
  });
}

function drawTerraceCrowd(ctx, state) {
  ctx.fillStyle = '#10281a'; ctx.fillRect(0, 96, 1280, 54); ctx.fillRect(0, 720, 1280, 58);
  const bounce = state.crowdEnergy > 0 ? 5 : 1.2;
  for (const d of crowdDots) {
    ctx.fillStyle = d.c;
    ctx.beginPath();
    ctx.arc(d.x, d.y + Math.sin(state.time * (state.crowdEnergy > 0 ? 11 : 2.4) + d.ph) * bounce, 3.4, 0, Math.PI * 2);
    ctx.fill();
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
