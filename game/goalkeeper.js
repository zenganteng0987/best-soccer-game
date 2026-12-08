// Goalkeeper: tracks the ball across the goal mouth, dives and parries rising shots.
'use strict';
const FDgk = globalThis.FD = globalThis.FD || {};

function diveGoalkeeper(keeper, ball, state) {
  const P = FDgk.PITCH, cy = P.y + P.h / 2;
  const homeX = keeper.team === 0 ? P.x + 34 : P.x + P.w - 34;
  const incoming = keeper.team === 0 ? ball.vx < -160 : ball.vx > 160;
  const nearGoal = Math.abs(ball.x - homeX) < 330;
  if (incoming && nearGoal && keeper.diveT <= 0) {
    // Predict where the shot crosses the keeper line, then commit to the dive.
    const t = Math.abs((homeX - ball.x) / (ball.vx || 1));
    keeper.diveY = clampGk(ball.y + ball.vy * t, cy - P.goalHalf - 14, cy + P.goalHalf + 14);
    keeper.diveT = 0.55;
    return 'dive';
  }
  if (keeper.diveT > 0) {
    keeper.diveT -= 1 / 60;
    keeper.y += (keeper.diveY - keeper.y) * 0.34;
    keeper.x = homeX;
  } else {
    const trackY = clampGk(cy + (ball.y - cy) * 0.55, cy - P.goalHalf + 8, cy + P.goalHalf - 8);
    keeper.y += (trackY - keeper.y) * 0.08;
    keeper.x += (homeX + (keeper.team === 0 ? 1 : -1) * Math.max(0, 120 - Math.abs(ball.x - homeX)) * 0.12 - keeper.x) * 0.06;
  }
  keeper.anim += 0.08;
  return 'track';
}

function parryShotAway(keeper, ball) {
  // A save pushes the ball wide and back into play instead of swallowing it.
  // Corner-bound shots get only fingertips: weaker, higher parry, rebound live.
  const away = keeper.team === 0 ? 1 : -1;
  const wide = ball.y < FDgk.PITCH.y + FDgk.PITCH.h / 2 ? -1 : 1;
  const fingertips = Math.abs(ball.y - (FDgk.PITCH.y + FDgk.PITCH.h / 2)) > FDgk.PITCH.goalHalf - 18;
  ball.vx = away * (fingertips ? 170 + Math.random() * 90 : 260 + Math.random() * 140);
  ball.vy = wide * (fingertips ? 260 + Math.random() * 120 : 180 + Math.random() * 160);
  ball.height = Math.max(ball.height, 14);
  ball.vz = 90;
  ball.owner = null;
  ball.lastTouch = keeper.team;
}
function clampGk(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
FDgk.diveGoalkeeper = diveGoalkeeper;
FDgk.parryShotAway = parryShotAway;
