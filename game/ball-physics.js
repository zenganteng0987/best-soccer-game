// Ball physics: gliding passes, rising shots (height + shadow), friction, goal-line checks.
'use strict';
const FDball = globalThis.FD = globalThis.FD || {};

function launchBall(ball, angle, power, height) {
  ball.vx = Math.cos(angle) * power;
  ball.vy = Math.sin(angle) * power;
  ball.height = height || 0;
  ball.vz = ball.height > 0 ? height * 2.4 : 0;
  ball.owner = null;
  ball.trail.length = 0;
}

function moveBallWithFriction(ball, dt) {
  ball.trail.push({ x: ball.x, y: ball.y, h: ball.height });
  if (ball.trail.length > 14) ball.trail.shift();
  ball.x += ball.vx * dt;
  ball.y += ball.vy * dt;
  const drag = Math.pow(0.32, dt); // strong grass friction: passes glide then settle
  ball.vx *= drag; ball.vy *= drag;
  if (ball.height > 0 || ball.vz > 0) {
    ball.height = Math.max(0, ball.height + ball.vz * dt);
    ball.vz -= 260 * dt;
    if (ball.height === 0) ball.vz = 0;
  }
  ball.spin += Math.hypot(ball.vx, ball.vy) * dt * 0.05;
}

function ballCrossedGoalLine(ball) {
  const P = FDball.PITCH, cy = P.y + P.h / 2;
  const inMouth = Math.abs(ball.y - cy) < P.goalHalf && ball.height < 46;
  if (inMouth && ball.x < P.x - 4) return 1; // right team scores in left goal
  if (inMouth && ball.x > P.x + P.w + 4) return 0;
  return -1;
}

function drawBallWithHeightAndTrail(ctx, ball) {
  for (let i = 0; i < ball.trail.length; i++) {
    const t = ball.trail[i], a = i / ball.trail.length;
    ctx.fillStyle = 'rgba(255,255,255,' + (a * 0.35).toFixed(3) + ')';
    ctx.beginPath(); ctx.arc(t.x, t.y - t.h, 4 + a * 6, 0, Math.PI * 2); ctx.fill();
  }
  // ground shadow separates from the ball as the shot rises
  ctx.fillStyle = 'rgba(0,0,0,.35)';
  ctx.beginPath(); ctx.ellipse(ball.x, ball.y + 4, 11 - Math.min(5, ball.height * 0.08), 4.5, 0, 0, Math.PI * 2); ctx.fill();
  const r = 10 + ball.height * 0.16;
  const by = ball.y - ball.height;
  ctx.fillStyle = '#ffffff';
  ctx.beginPath(); ctx.arc(ball.x, by, r, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#222'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = '#1c1c1c';
  for (let i = 0; i < 5; i++) {
    const a = ball.spin + (i / 5) * Math.PI * 2;
    ctx.beginPath(); ctx.arc(ball.x + Math.cos(a) * r * 0.58, by + Math.sin(a) * r * 0.58, r * 0.26, 0, Math.PI * 2); ctx.fill();
  }
  ctx.beginPath(); ctx.arc(ball.x, by, r * 0.3, 0, Math.PI * 2); ctx.fill();
}
FDball.launchBall = launchBall;
FDball.moveBallWithFriction = moveBallWithFriction;
FDball.ballCrossedGoalLine = ballCrossedGoalLine;
FDball.drawBallWithHeightAndTrail = drawBallWithHeightAndTrail;
if (typeof module !== 'undefined') module.exports = { launchBall, moveBallWithFriction, ballCrossedGoalLine };
