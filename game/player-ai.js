// Player AI: teammates shape passing lanes, opponents press, carriers dribble and decide.
'use strict';
const FDai = globalThis.FD = globalThis.FD || {};

function shapePassingLane(player, state) {
  // Off-ball teammates drift to open lanes ahead of the ball, rewarding build-up play.
  const dir = player.team === 0 ? 1 : -1;
  const ball = state.ball;
  const laneY = player.homeY + Math.sin(state.time * 0.7 + player.number * 1.7) * 46;
  const push = player.role === 'FWD' ? 150 : player.role === 'MID' ? 70 : -30;
  return {
    x: clampAi(player.homeX + dir * push + (ball.x - 640) * 0.28, FDai.PITCH.x + 30, FDai.PITCH.x + FDai.PITCH.w - 30),
    y: clampAi(laneY + (ball.y - 435) * 0.22, FDai.PITCH.y + 34, FDai.PITCH.y + FDai.PITCH.h - 34),
  };
}

function pressNearestOpponent(player, state) {
  // Only the closest defender presses hard; the next one screens the passing lane.
  const mates = state.players.filter(p => p.team === player.team && p.role !== 'GK');
  const ranked = mates.slice().sort((a, b) => distAi(a, state.ball) - distAi(b, state.ball));
  if (ranked[0] === player) return { x: state.ball.x, y: state.ball.y, speed: 1 };
  if (ranked[1] === player) return { x: (state.ball.x + player.homeX) / 2, y: (state.ball.y + player.homeY) / 2, speed: 0.82 };
  return Object.assign(shapePassingLane(player, state), { speed: 0.7 });
}

function decideCarrierAction(player, state) {
  // AI carrier: shoot in range, pass under pressure, otherwise dribble at goal.
  const goalX = player.team === 0 ? FDai.PITCH.x + FDai.PITCH.w : FDai.PITCH.x;
  const goalY = FDai.PITCH.y + FDai.PITCH.h / 2;
  const distGoal = Math.hypot(goalX - player.x, goalY - player.y);
  const nearestFoe = Math.min(...state.players.filter(p => p.team !== player.team).map(p => distAi(p, player)));
  if (distGoal < 300 && Math.random() < 0.02 * state.difficulty) return 'shoot';
  if (nearestFoe < 74 && Math.random() < 0.05) return 'pass';
  if (Math.random() < 0.006) return 'pass';
  return 'dribble';
}

function steerPlayerToward(player, target, speed, dt) {
  const dx = target.x - player.x, dy = target.y - player.y;
  const d = Math.hypot(dx, dy);
  if (d < 4) { player.anim += dt * 2; return; }
  const step = Math.min(d, speed * dt);
  player.x += (dx / d) * step;
  player.y += (dy / d) * step;
  player.facing = Math.atan2(dy, dx);
  player.anim += dt * speed * 0.055;
}
function distAi(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
function clampAi(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
FDai.shapePassingLane = shapePassingLane;
FDai.pressNearestOpponent = pressNearestOpponent;
FDai.decideCarrierAction = decideCarrierAction;
FDai.steerPlayerToward = steerPlayerToward;
