// Stands, floodlights, the reacting crowd and goal confetti.
function makeCrowd() {
  const colours = ['#ffd75e', '#ff7a59', '#7ee0d2', '#f4f7ff', '#5aa9ff', '#ff5d8f', '#b8f26d'];
  const fans = [];
  let seed = 1234567;
  const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
  for (let row = 0; row < 4; row++) {
    for (let x = 18; x < VIEW.width - 10; x += 17) {
      fans.push({ x: x + rand() * 7, y: 78 + row * 13 + rand() * 5, colour: colours[Math.floor(rand() * colours.length)], phase: rand() * 6.28 });
      fans.push({ x: x + rand() * 7, y: 742 + row * 13 + rand() * 5, colour: colours[Math.floor(rand() * colours.length)], phase: rand() * 6.28 });
    }
  }
  return fans;
}

function drawFloodlightGlow(ctx) {
  for (const [x, y] of [[70, 66], [1210, 66], [70, 748], [1210, 748]]) {
    const glow = ctx.createRadialGradient(x, y, 4, x, y, 190);
    glow.addColorStop(0, 'rgba(255,246,190,0.50)');
    glow.addColorStop(1, 'rgba(255,246,190,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(x - 190, y - 190, 380, 380);
    ctx.fillStyle = '#fff7cf';
    for (let dx = -12; dx <= 12; dx += 12) for (let dy = -8; dy <= 8; dy += 8) {
      ctx.beginPath(); ctx.arc(x + dx, y + dy, 4, 0, Math.PI * 2); ctx.fill();
    }
  }
}

function drawCrowd(ctx, fans, excitement, timeSeconds) {
  ctx.fillStyle = '#102a44';
  ctx.fillRect(0, 62, VIEW.width, 62);
  ctx.fillRect(0, 732, VIEW.width, 68);
  ctx.fillStyle = '#0a1d31';
  ctx.fillRect(0, 62, VIEW.width, 8);
  ctx.fillRect(0, 732, VIEW.width, 8);
  for (const fan of fans) {
    const jump = excitement > 0.05 ? Math.abs(Math.sin(timeSeconds * 9 + fan.phase)) * 9 * excitement : Math.sin(timeSeconds * 2 + fan.phase) * 1.2;
    ctx.fillStyle = fan.colour;
    ctx.beginPath(); ctx.arc(fan.x, fan.y - jump, 5.2, 0, Math.PI * 2); ctx.fill();
    ctx.fillRect(fan.x - 4.5, fan.y - jump + 4, 9, 7);
  }
  drawFloodlightGlow(ctx);
}

function spawnGoalConfetti(pieces, originX, originY) {
  const colours = ['#ffd75e', '#2ee6c8', '#ff7a59', '#ffffff', '#5aa9ff'];
  for (let i = 0; i < 150; i++) {
    const angle = Math.random() * Math.PI * 2;
    const speed = 90 + Math.random() * 330;
    pieces.push({
      x: originX, y: originY,
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 150,
      size: 5 + Math.random() * 7, spin: Math.random() * 6.28,
      colour: colours[i % colours.length], life: 2.4 + Math.random()
    });
  }
}

function stepConfetti(pieces, dt) {
  for (const piece of pieces) {
    piece.life -= dt;
    piece.vy += 330 * dt;
    piece.vx *= 0.985;
    piece.x += piece.vx * dt;
    piece.y += piece.vy * dt;
    piece.spin += dt * 7;
  }
  return pieces.filter((piece) => piece.life > 0 && piece.y < VIEW.height + 30);
}

function drawConfetti(ctx, pieces) {
  for (const piece of pieces) {
    ctx.save();
    ctx.translate(piece.x, piece.y);
    ctx.rotate(piece.spin);
    ctx.fillStyle = piece.colour;
    ctx.fillRect(-piece.size / 2, -piece.size / 4, piece.size, piece.size / 2);
    ctx.restore();
  }
}
