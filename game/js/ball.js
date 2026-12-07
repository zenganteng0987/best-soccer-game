// Ball state, rolling and rising physics, posts and the readable match ball.
function makeBall() {
  return { x: pitchCenterX(), y: pitchCenterY(), vx: 0, vy: 0, z: 0, vz: 0, owner: null, lastTouch: null, intendedReceiver: null, spin: 0, trail: [] };
}

function placeBallAt(ball, x, y, owner) {
  ball.x = x; ball.y = y; ball.vx = 0; ball.vy = 0; ball.z = 0; ball.vz = 0;
  ball.owner = owner || null;
  ball.intendedReceiver = null;
  ball.trail.length = 0;
  if (owner) ball.lastTouch = owner.team;
}

function kickBall(ball, directionX, directionY, power, lift, kicker) {
  const length = Math.hypot(directionX, directionY) || 1;
  ball.vx = directionX / length * power;
  ball.vy = directionY / length * power;
  ball.vz = lift;
  ball.owner = null;
  if (kicker) ball.lastTouch = kicker.team;
}

function stepBallPhysics(ball, dt) {
  if (ball.owner) {
    const owner = ball.owner;
    ball.x = owner.x + owner.faceX * 24;
    ball.y = owner.y + owner.faceY * 24 + 8;
    ball.vx = owner.vx; ball.vy = owner.vy; ball.z = 0; ball.vz = 0;
    ball.spin += dt * Math.hypot(owner.vx, owner.vy) * 0.03;
    return;
  }
  ball.trail.push({ x: ball.x, y: ball.y - ball.z, life: 0.22 });
  if (ball.trail.length > 18) ball.trail.shift();
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  ball.z += ball.vz * dt;
  ball.vz -= 620 * dt;
  if (ball.z <= 0) { ball.z = 0; ball.vz = ball.vz < -190 ? -ball.vz * 0.42 : 0; }
  const friction = ball.z > 2 ? 0.35 : 1.15;
  const damp = Math.max(0, 1 - friction * dt);
  ball.vx *= damp; ball.vy *= damp;
  if (Math.hypot(ball.vx, ball.vy) < 7) { ball.vx = 0; ball.vy = 0; }
  ball.spin += dt * Math.hypot(ball.vx, ball.vy) * 0.025;
  for (const post of goalPostPositions()) {
    const dx = ball.x - post.x, dy = ball.y - post.y;
    const distance = Math.hypot(dx, dy);
    if (distance > 0 && distance < 15 && ball.z < 46) {
      const nx = dx / distance, ny = dy / distance;
      const dot = ball.vx * nx + ball.vy * ny;
      if (dot < 0) {
        ball.vx = (ball.vx - 2 * dot * nx) * 0.72;
        ball.vy = (ball.vy - 2 * dot * ny) * 0.72;
        ball.x = post.x + nx * 16;
        ball.y = post.y + ny * 16;
        ball.postHit = true;
      }
    }
  }
}

function goalPostPositions() {
  return [
    { x: PITCH.left, y: PITCH.goalTop }, { x: PITCH.left, y: PITCH.goalBottom },
    { x: PITCH.right, y: PITCH.goalTop }, { x: PITCH.right, y: PITCH.goalBottom }
  ];
}

function drawBallTrail(ctx, ball) {
  for (const mark of ball.trail) {
    ctx.fillStyle = 'rgba(255,255,255,0.20)';
    ctx.beginPath(); ctx.arc(mark.x, mark.y, 6, 0, Math.PI * 2); ctx.fill();
  }
}

function drawBall(ctx, ball) {
  const radius = 10 + Math.min(9, ball.z * 0.10);
  ctx.fillStyle = 'rgba(0,35,18,0.38)';
  ctx.beginPath();
  ctx.ellipse(ball.x + 4 + ball.z * 0.12, ball.y + 10, 11, 4.5, 0, 0, Math.PI * 2);
  ctx.fill();
  drawBallTrail(ctx, ball);
  const drawY = ball.y - ball.z;
  ctx.fillStyle = '#ffffff';
  ctx.strokeStyle = '#17202a';
  ctx.lineWidth = 2.4;
  ctx.beginPath(); ctx.arc(ball.x, drawY, radius, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#17202a';
  for (let i = 0; i < 5; i++) {
    const angle = ball.spin + i * Math.PI * 2 / 5;
    ctx.beginPath();
    ctx.arc(ball.x + Math.cos(angle) * radius * 0.58, drawY + Math.sin(angle) * radius * 0.58, radius * 0.20, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.beginPath(); ctx.arc(ball.x, drawY, radius * 0.26, 0, Math.PI * 2); ctx.fill();
}
