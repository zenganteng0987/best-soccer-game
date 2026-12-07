// Two fictional seven-a-side teams: kits, formation homes and player drawing.
const TEAM_HOME = { key: 'home', name: 'HARBOUR LIGHTS', short: 'HAR', shirt: '#0fb5a8', stripe: '#ffffff', shorts: '#073b4c', socks: '#ffffff', attackDirection: 1 };
const TEAM_AWAY = { key: 'away', name: 'EMBER CITY', short: 'EMB', shirt: '#ff5a3c', stripe: '#20131c', shorts: '#20131c', socks: '#ffd75e', attackDirection: -1 };
const FORMATION = [
  { role: 'GK', x: 0.045, y: 0.50, number: 1 },
  { role: 'DF', x: 0.22, y: 0.28, number: 4 },
  { role: 'DF', x: 0.22, y: 0.72, number: 5 },
  { role: 'MF', x: 0.42, y: 0.34, number: 8 },
  { role: 'MF', x: 0.42, y: 0.66, number: 10 },
  { role: 'FW', x: 0.63, y: 0.36, number: 9 },
  { role: 'FW', x: 0.63, y: 0.64, number: 11 }
];

function formationPoint(team, slot) {
  const width = PITCH.right - PITCH.left;
  const height = PITCH.bottom - PITCH.top;
  const xFraction = team.attackDirection > 0 ? slot.x : 1 - slot.x;
  return { x: PITCH.left + xFraction * width, y: PITCH.top + slot.y * height };
}

function makeTeamPlayers(team) {
  return FORMATION.map((slot) => {
    const home = formationPoint(team, slot);
    return {
      team, role: slot.role, number: slot.number,
      homeX: home.x, homeY: home.y, x: home.x, y: home.y,
      vx: 0, vy: 0, faceX: team.attackDirection, faceY: 0,
      stamina: 1, tackleCooldown: 0, diveTimer: 0, diveY: 0, runPhase: Math.random() * 6.28
    };
  });
}

function resetPlayersToFormation(players) {
  for (const player of players) {
    player.x = player.homeX; player.y = player.homeY;
    player.vx = 0; player.vy = 0;
    player.faceX = player.team.attackDirection; player.faceY = 0;
    player.diveTimer = 0;
  }
}

function movePlayerToward(player, targetX, targetY, speed, dt) {
  const dx = targetX - player.x, dy = targetY - player.y;
  const distance = Math.hypot(dx, dy);
  if (distance < 3) { player.vx = 0; player.vy = 0; return distance; }
  const step = Math.min(distance, speed * dt);
  player.vx = dx / distance * speed;
  player.vy = dy / distance * speed;
  player.x += dx / distance * step;
  player.y += dy / distance * step;
  player.faceX = dx / distance;
  player.faceY = dy / distance;
  player.runPhase += dt * speed * 0.055;
  player.x = clampToPitch(player.x, PITCH.left - 26, PITCH.right + 26);
  player.y = clampToPitch(player.y, PITCH.top - 16, PITCH.bottom + 16);
  return distance;
}

function drawPlayerShadow(ctx, player) {
  ctx.fillStyle = 'rgba(0,35,18,0.34)';
  ctx.beginPath();
  ctx.ellipse(player.x + 5, player.y + 17, 17, 6.5, 0, 0, Math.PI * 2);
  ctx.fill();
}

function drawPlayerKit(ctx, player, isActive, timeSeconds) {
  const bob = Math.sin(player.runPhase) * (Math.hypot(player.vx, player.vy) > 20 ? 1.8 : 0.4);
  const x = player.x, y = player.y + bob;
  if (isActive) {
    ctx.strokeStyle = '#ffe74c';
    ctx.lineWidth = 4;
    ctx.beginPath(); ctx.ellipse(x, player.y + 18, 24, 9, 0, 0, Math.PI * 2); ctx.stroke();
    ctx.fillStyle = '#ffe74c';
    ctx.beginPath();
    ctx.moveTo(x - 9, y - 38); ctx.lineTo(x + 9, y - 38); ctx.lineTo(x, y - 27); ctx.closePath(); ctx.fill();
  }
  const legSwing = Math.sin(player.runPhase) * 8;
  ctx.strokeStyle = player.team.socks;
  ctx.lineWidth = 6;
  ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x - 6, y + 11); ctx.lineTo(x - 7 + legSwing * 0.5, y + 22); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x + 6, y + 11); ctx.lineTo(x + 7 - legSwing * 0.5, y + 22); ctx.stroke();
  ctx.fillStyle = player.team.shorts;
  ctx.beginPath(); ctx.ellipse(x, y + 10, 13, 8, 0, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = player.team.shirt;
  ctx.strokeStyle = 'rgba(0,0,0,0.35)';
  ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(x, y - 2, 16, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.save();
  ctx.beginPath(); ctx.arc(x, y - 2, 15, 0, Math.PI * 2); ctx.clip();
  ctx.fillStyle = player.team.stripe;
  ctx.fillRect(x - 5, y - 19, 10, 34);
  ctx.restore();
  ctx.fillStyle = player.team.key === 'home' ? '#073b4c' : '#ffffff';
  ctx.font = 'bold 13px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(String(player.number), x, y - 1);
  ctx.fillStyle = '#f2c79b';
  ctx.strokeStyle = 'rgba(70,35,15,0.55)';
  ctx.beginPath(); ctx.arc(x + player.faceX * 7, y - 19 + player.faceY * 4, 7.5, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#2b1b12';
  ctx.beginPath(); ctx.arc(x + player.faceX * 5, y - 23 + player.faceY * 4, 6.5, Math.PI, Math.PI * 2); ctx.fill();
  if (player.role === 'GK') {
    ctx.fillStyle = '#ffe74c';
    ctx.beginPath(); ctx.arc(x + player.faceX * 18, y + 2, 5.5, 0, Math.PI * 2); ctx.fill();
    ctx.beginPath(); ctx.arc(x - player.faceX * 18, y + 2, 5.5, 0, Math.PI * 2); ctx.fill();
  }
  void timeSeconds;
}

function drawPlayers(ctx, players, activePlayer, timeSeconds) {
  const ordered = [...players].sort((a, b) => a.y - b.y);
  for (const player of ordered) drawPlayerShadow(ctx, player);
  for (const player of ordered) drawPlayerKit(ctx, player, player === activePlayer, timeSeconds);
}
