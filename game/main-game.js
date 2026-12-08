// Main game: 7v7 Floodlight Derby — kickoff, passing, pressing, shooting, restarts, full time.
'use strict';
const FDmain = globalThis.FD;
const canvas = document.getElementById('pitch');
const ctx = canvas.getContext('2d');
const P = FDmain.PITCH, CY = P.y + P.h / 2;

const FORMATION = [
  { role: 'GK', x: 0.04, y: 0.50, n: 1 }, { role: 'DEF', x: 0.20, y: 0.28, n: 4 },
  { role: 'DEF', x: 0.20, y: 0.72, n: 5 }, { role: 'MID', x: 0.36, y: 0.50, n: 8 },
  { role: 'MID', x: 0.42, y: 0.24, n: 7 }, { role: 'MID', x: 0.42, y: 0.76, n: 11 },
  { role: 'FWD', x: 0.47, y: 0.50, n: 9 },
];

function makePlayers() {
  const players = [];
  for (let team = 0; team < 2; team++) {
    for (const f of FORMATION) {
      const hx = team === 0 ? P.x + f.x * P.w : P.x + P.w - f.x * P.w;
      const hy = P.y + f.y * P.h;
      players.push({ team, role: f.role, number: f.n, x: hx, y: hy, homeX: hx, homeY: hy,
        facing: team === 0 ? 0 : Math.PI, anim: f.n, diveT: 0, diveY: hy, cooldown: 0 });
    }
  }
  return players;
}

const state = {
  phase: 'menu', paused: false, time: 0, elapsed: 0, durationSec: 120, difficulty: 1,
  score: [0, 0], players: makePlayers(),
  ball: { x: 640, y: CY, vx: 0, vy: 0, height: 0, vz: 0, spin: 0, owner: null, lastTouch: 0, trail: [] },
  controlled: null, stamina: 1, shotCharge: 0, charging: false,
  banner: '', bannerSub: '', message: '', messageT: 0, crowdEnergy: 0, confetti: [],
  goalTimer: 0, restartTimer: 0, shotMode: null,
  stats: { shots: [0, 0], saves: [0, 0], possession: [1, 1] },
};
state.controlled = state.players[6];

function resetKickoff(concededTeam) {
  state.players = makePlayers();
  state.ball = { x: 640, y: CY, vx: 0, vy: 0, height: 0, vz: 0, spin: 0, owner: null, lastTouch: concededTeam, trail: [] };
  const taker = state.players[concededTeam * 7 + 6];
  taker.x = 640 - (concededTeam === 0 ? 24 : -24); taker.y = CY;
  state.ball.owner = taker;
  state.controlled = state.players[6];
  state.shotCharge = 0; state.charging = false;
}

function startMatch() {
  state.score = [0, 0]; state.elapsed = 0; state.stamina = 1; state.confetti = [];
  state.stats = { shots: [0, 0], saves: [0, 0], possession: [1, 1] };
  state.phase = 'play'; state.paused = false;
  resetKickoff(0);
  showMessage('Kick off — Harbor Reds to attack right');
  FDmain.ensureAudio(); FDmain.playWhistle(1);
  document.getElementById('menu').classList.add('hidden');
}
function showMessage(text) { state.message = text; state.messageT = 2.6; }

function nearestTeammateToAim(from, through) {
  const mates = state.players.filter(p => p.team === from.team && p !== from && p.role !== 'GK');
  let best = null, bestScore = -1e9;
  for (const m of mates) {
    const aimDist = Math.hypot(m.x - FDmain.mouseAim.x, m.y - FDmain.mouseAim.y);
    const forward = (from.team === 0 ? m.x - from.x : from.x - m.x);
    const score = -aimDist + forward * 0.35 + (through ? forward * 0.8 : 0);
    if (score > bestScore) { bestScore = score; best = m; }
  }
  return best;
}

function passBallToTeammate(from, through) {
  const mate = nearestTeammateToAim(from, through);
  if (!mate) return;
  const dir = from.team === 0 ? 1 : -1;
  const tx = mate.x + (through ? dir * 95 : (mate.x - from.x) * 0.06);
  const ty = mate.y + (through ? (mate.y - CY) * 0.12 : 0);
  const angle = Math.atan2(ty - from.y, tx - from.x);
  const dist = Math.hypot(tx - from.x, ty - from.y);
  FDmain.launchBall(state.ball, angle, Math.min(760, 300 + dist * 1.55), 0);
  state.ball.lastTouch = from.team;
  state.ball.intended = mate;
  if (from.team === 0) state.controlled = mate;
  FDmain.playKickSound(300);
}

function chargeShotWithHeight() {
  if (state.phase !== 'play' || state.ball.owner !== state.controlled) return;
  state.charging = true;
}
function releaseChargedShot() {
  if (!state.charging) return;
  state.charging = false;
  const p = state.controlled;
  if (state.phase !== 'play' || state.ball.owner !== p) { state.shotCharge = 0; return; }
  const aimX = FDmain.mouseAim.x, aimY = FDmain.mouseAim.y;
  // Sweet spot 0.55-0.85 flies true; overcharging scatters and skies the shot.
  const scatter = state.shotCharge > 0.85 ? (Math.random() - 0.5) * 0.16 : 0;
  const angle = Math.atan2(aimY - p.y, aimX - p.x) + scatter;
  const power = 520 + state.shotCharge * 620;
  const height = 6 + state.shotCharge * 34; // longer charge lifts the ball over the keeper
  state.stats.shots[0]++;
  FDmain.launchBall(state.ball, angle, power, height);
  state.ball.lastTouch = 0; state.ball.intended = null;
  FDmain.playKickSound(power);
  state.shotCharge = 0;
}

function aiShoot(player) {
  const goalX = player.team === 0 ? P.x + P.w : P.x;
  const aimY = CY + (Math.random() < 0.5 ? -1 : 1) * (26 + Math.random() * 30);
  const angle = Math.atan2(aimY - player.y, goalX - player.x);
  state.stats.shots[player.team]++;
  FDmain.launchBall(state.ball, angle, 700 + Math.random() * 260, 8 + Math.random() * 26);
  state.ball.lastTouch = player.team; state.ball.intended = null;
  FDmain.playKickSound(700);
}

function tackleOrPress() {
  if (state.phase !== 'play') return;
  const p = state.controlled, b = state.ball;
  if (b.owner && b.owner.team === 1 && Math.hypot(p.x - b.x, p.y - b.y) < 46) {
    if (Math.random() < 0.72) {
      b.owner = p; b.vx = b.vy = 0; showMessage('Won it back — drive forward!');
    } else {
      FDmain.launchBall(b, Math.atan2(b.y - p.y, b.x - p.x), 330, 4);
      b.lastTouch = 1; showMessage('Poked loose!');
    }
  } else if (!b.owner) {
    // switch control to the red nearest the loose ball
    const reds = state.players.filter(q => q.team === 0 && q.role !== 'GK');
    state.controlled = reds.sort((a, c) => Math.hypot(a.x - b.x, a.y - b.y) - Math.hypot(c.x - b.x, c.y - b.y))[0];
  }
}

function awardRestart(kind, team) {
  // Throw-in, corner or goal kick: place the ball, give it to the right team, keep playing.
  const b = state.ball;
  const taker = state.players.filter(p => p.team === team && p.role !== 'GK')
    .sort((a, c) => Math.hypot(a.x - b.x, a.y - b.y) - Math.hypot(c.x - b.x, c.y - b.y))[0];
  b.vx = b.vy = 0; b.height = 0; b.vz = 0; b.owner = taker;
  taker.x = b.x; taker.y = b.y;
  if (team === 0) state.controlled = taker;
  showMessage(kind + ' — ' + FDmain.TEAMS[team].name);
  FDmain.playWhistle(1);
}

function handleOutOfBounds() {
  const b = state.ball;
  const scorer = FDmain.ballCrossedGoalLine(b);
  if (scorer >= 0) { celebrateGoal(scorer); return; }
  if (b.y < P.y - 6 || b.y > P.y + P.h + 6) {
    b.y = Math.max(P.y + 16, Math.min(P.y + P.h - 16, b.y));
    b.x = Math.max(P.x + 20, Math.min(P.x + P.w - 20, b.x));
    awardRestart('Throw-in', 1 - b.lastTouch);
  } else if (b.x < P.x - 8 || b.x > P.x + P.w + 8) {
    const attackingTeam = b.x > P.x + P.w ? 0 : 1;
    const defendingTeam = 1 - attackingTeam;
    if (b.lastTouch === defendingTeam) {
      b.x = attackingTeam === 0 ? P.x + P.w - 18 : P.x + 18;
      b.y = b.y < CY ? P.y + 18 : P.y + P.h - 18;
      awardRestart('Corner kick', attackingTeam);
    } else {
      b.x = defendingTeam === 0 ? P.x + 70 : P.x + P.w - 70;
      b.y = CY;
      awardRestart('Goal kick', defendingTeam);
    }
  }
  // posts: ping off the uprights
  for (const gx of [P.x, P.x + P.w]) {
    for (const py of [CY - P.goalHalf, CY + P.goalHalf]) {
      if (Math.hypot(b.x - gx, b.y - py) < 13 && Math.hypot(b.vx, b.vy) > 200) {
        b.vx *= -0.55; b.vy += (b.y < py ? -90 : 90);
        FDmain.playPostPing(); showMessage('Off the post!');
      }
    }
  }
}

function celebrateGoal(scorer) {
  state.score[scorer]++;
  state.phase = 'goal'; state.goalTimer = 2.8;
  state.banner = 'GOAL!';
  state.bannerSub = FDmain.TEAMS[scorer].name + ' score — ' + state.score[0] + ' - ' + state.score[1];
  state.ball.vx *= 0.25; state.ball.vy *= 0.25;
  FDmain.reactCrowdToGoal(state, scorer);
  FDmain.playCrowdSwell(); FDmain.playWhistle(1);
  state.conceded = 1 - scorer;
}

function updatePlayers(dt) {
  const b = state.ball;
  for (const p of state.players) {
    p.cooldown = Math.max(0, p.cooldown - dt);
    if (p.role === 'GK') {
      const action = FDmain.diveGoalkeeper(p, b, state);
      if (!b.owner && Math.hypot(p.x - b.x, p.y - b.y) < 30 && b.height < 52 && Math.hypot(b.vx, b.vy) > 240) {
        FDmain.parryShotAway(p, b); state.stats.saves[p.team]++; showMessage('Saved by the keeper!');
      } else if (!b.owner && Math.hypot(p.x - b.x, p.y - b.y) < 26 && Math.hypot(b.vx, b.vy) <= 240) {
        b.owner = p; b.vx = b.vy = 0;
        setTimeout(() => { if (state.ball.owner === p && state.phase === 'play') {
          const mate = state.players.filter(q => q.team === p.team && q.role === 'MID')[0];
          FDmain.launchBall(b, Math.atan2(mate.y - p.y, mate.x - p.x), 620, 26);
          b.lastTouch = p.team; b.intended = mate;
        } }, 650);
      }
      continue;
    }
    if (p === state.controlled && p.team === 0) {
      const mv = FDmain.readMovementVector();
      const sprint = FDmain.isSprinting() && state.stamina > 0.02 && mv.active;
      const speed = sprint ? 335 : 218;
      if (sprint) state.stamina = Math.max(0, state.stamina - dt * 0.30);
      else state.stamina = Math.min(1, state.stamina + dt * 0.13);
      if (mv.active) {
        p.x += mv.x * speed * dt; p.y += mv.y * speed * dt;
        p.facing = Math.atan2(mv.y, mv.x); p.anim += dt * speed * 0.055;
      }
      p.x = Math.max(P.x + 14, Math.min(P.x + P.w - 14, p.x));
      p.y = Math.max(P.y + 14, Math.min(P.y + P.h - 14, p.y));
      continue;
    }
    if (b.owner === p) {
      const act = FDmain.decideCarrierAction(p, state);
      if (act === 'shoot') aiShoot(p);
      else if (act === 'pass') passBallToTeammate(p, Math.random() < 0.3);
      else {
        const goalX = p.team === 0 ? P.x + P.w - 60 : P.x + 60;
        FDmain.steerPlayerToward(p, { x: goalX, y: CY + Math.sin(state.time * 1.4 + p.number) * 90 },
          178 * state.difficulty, dt);
      }
      continue;
    }
    const myTeamHasBall = b.owner && b.owner.team === p.team;
    const loose = !b.owner;
    let target, speed = 172 * (p.team === 1 ? state.difficulty : 1);
    if (myTeamHasBall || (loose && p.team === 0)) {
      target = FDmain.shapePassingLane(p, state);
      if (loose && b.intended === p) target = { x: b.x, y: b.y };
      speed *= 0.92;
    } else {
      target = FDmain.pressNearestOpponent(p, state);
      speed *= target.speed || 0.85;
    }
    FDmain.steerPlayerToward(p, target, speed, dt);
    // AI tackle when pressing close
    if (p.team === 1 && b.owner && b.owner.team === 0 && Math.hypot(p.x - b.x, p.y - b.y) < 34 && p.cooldown <= 0) {
      p.cooldown = 1.1;
      if (Math.random() < 0.30 * state.difficulty) { b.owner = p; showMessage('Tackled — press L to win it back'); }
    }
  }
}

function updateBall(dt) {
  const b = state.ball;
  if (b.owner) {
    const o = b.owner;
    b.x = o.x + Math.cos(o.facing) * 20;
    b.y = o.y + Math.sin(o.facing) * 20 + 6;
    b.height = 0; b.trail.length = 0;
    return;
  }
  FDmain.moveBallWithFriction(b, dt);
  handleOutOfBounds();
  if (state.phase !== 'play') return;
  const speed = Math.hypot(b.vx, b.vy);
  for (const p of state.players) {
    if (p.role === 'GK') continue;
    const d = Math.hypot(p.x - b.x, p.y - b.y);
    const reach = b.intended === p ? 30 : 22;
    if (d < reach && b.height < 30) {
      if (speed > 640 && b.intended !== p) { // too hot to control: deflects away
        b.vx *= -0.35; b.vy = (Math.random() - 0.5) * 260; b.lastTouch = p.team;
      } else {
        b.owner = p; b.vx = b.vy = 0; b.intended = null; b.lastTouch = p.team;
        if (p.team === 0) state.controlled = p;
      }
      break;
    }
  }
  if (!b.owner && speed < 26) { // dead ball: nearest outfielder collects it, match never stalls
    const near = state.players.filter(p => p.role !== 'GK')
      .sort((a, c) => Math.hypot(a.x - b.x, a.y - b.y) - Math.hypot(c.x - b.x, c.y - b.y))[0];
    FDmain.steerPlayerToward(near, b, 240, dt);
    if (Math.hypot(near.x - b.x, near.y - b.y) < 24) {
      b.owner = near; if (near.team === 0) state.controlled = near;
    }
  }
}

function update(dt) {
  state.time += dt;
  if (state.messageT > 0) { state.messageT -= dt; if (state.messageT <= 0) state.message = ''; }
  if (state.phase === 'goal') {
    state.goalTimer -= dt;
    FDmain.moveBallWithFriction(state.ball, dt);
    FDmain.tickMatchClock(state, dt);
    if (state.goalTimer <= 0 && state.phase === 'goal') { state.phase = 'play'; resetKickoff(state.conceded || 0); }
    return;
  }
  if (state.phase !== 'play' || state.paused) return;
  if (state.ball.owner) state.stats.possession[state.ball.owner.team] += dt;
  if (state.charging) state.shotCharge = Math.min(1, state.shotCharge + dt * 1.5);
  updatePlayers(dt);
  updateBall(dt);
  FDmain.tickMatchClock(state, dt);
}

function drawAimGuide() {
  const p = state.controlled;
  if (state.phase !== 'play' || state.ball.owner !== p) return;
  // Dotted passing lane to the teammate a click would find, plus the aim ring
  // a charged shot will fly toward: both reads before you commit.
  const mate = nearestTeammateToAim(p, false);
  if (mate) {
    ctx.fillStyle = 'rgba(255,255,255,.85)';
    for (let i = 1; i <= 7; i++) {
      const t = i / 8;
      ctx.beginPath();
      ctx.arc(p.x + (mate.x - p.x) * t, p.y + (mate.y - p.y) * t, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.ellipse(mate.x, mate.y + 15, 20, 9, 0, 0, Math.PI * 2); ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255,232,61,.85)'; ctx.lineWidth = 3; ctx.setLineDash([8, 8]);
  ctx.beginPath(); ctx.moveTo(p.x, p.y);
  ctx.lineTo(p.x + (FDmain.mouseAim.x - p.x) * 0.34, p.y + (FDmain.mouseAim.y - p.y) * 0.34);
  ctx.stroke(); ctx.setLineDash([]);
  ctx.strokeStyle = '#ffe83d'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(FDmain.mouseAim.x, FDmain.mouseAim.y, 13, 0, Math.PI * 2); ctx.stroke();
  ctx.beginPath(); ctx.arc(FDmain.mouseAim.x, FDmain.mouseAim.y, 3, 0, Math.PI * 2);
  ctx.fillStyle = '#ffe83d'; ctx.fill();
}

function draw() {
  FDmain.drawPitchWithMarkings(ctx);
  FDmain.drawTerraceCrowd(ctx, state);
  const sorted = state.players.slice().sort((a, b) => a.y - b.y);
  for (const p of sorted) FDmain.drawPlayerKit(ctx, p, state.ball.owner === p, p === state.controlled && state.phase === 'play');
  drawAimGuide();
  FDmain.drawBallWithHeightAndTrail(ctx, state.ball);
  FDmain.updateAndDrawConfetti(ctx, state, 1 / 60);
  FDmain.drawBroadcastScoreboard(ctx, state);
  FDmain.drawBannerAndFullTime(ctx, state);
}

// ---- deterministic screenshot scenes (?shot=cover|attack|goal|fulltime) ----
function poseShotScene(kind) {
  document.getElementById('menu').classList.add('hidden');
  state.phase = 'play'; state.score = [2, 1]; state.elapsed = state.durationSec * 0.68;
  state.stamina = 0.72; state.shotCharge = kind === 'attack' ? 0.8 : 0.25;
  state.stats = { shots: [7, 5], saves: [3, 4], possession: [54, 46] };
  FDmain.mouseAim.x = 1060; FDmain.mouseAim.y = 372;
  const pose = [
    [150, CY], [330, 300], [330, 580], [520, 435], [560, 270], [560, 610], [760, 420],
    [1130, CY], [950, 320], [950, 560], [760, 560], [720, 280], [860, 435], [520, 520],
  ];
  state.players.forEach((p, i) => { p.x = pose[i][0]; p.y = pose[i][1]; p.anim = i * 1.3; });
  state.controlled = state.players[6];
  if (kind === 'cover') {
    FDmain.mouseAim.x = 880; FDmain.mouseAim.y = 300;
    state.players[4].x = 880; state.players[4].y = 300; // winger on the third-man run
    state.ball = { x: 782, y: 428, vx: 0, vy: 0, height: 0, vz: 0, spin: 1, owner: state.players[6], lastTouch: 0, trail: [] };
    showMessage('Harbor Reds shape the attack');
  } else if (kind === 'attack') {
    state.players[6].x = 880; state.players[6].y = 400;
    state.players[7].y = CY - 44; // keeper mid-dive
    state.players[7].diveT = 0.4; state.players[7].diveY = CY - 70;
    state.ball = { x: 1015, y: 392, vx: 700, vy: -60, height: 30, vz: 40, spin: 3, owner: null, lastTouch: 0,
      trail: [{ x: 940, y: 402, h: 12 }, { x: 968, y: 398, h: 20 }, { x: 992, y: 395, h: 26 }] };
    showMessage('Rising shot — keeper at full stretch!');
  } else if (kind === 'goal') {
    state.phase = 'goal'; state.banner = 'GOAL!';
    state.bannerSub = 'HARBOR REDS score — 2 - 1';
    state.ball = { x: P.x + P.w + 18, y: CY - 30, vx: 0, vy: 0, height: 10, vz: 0, spin: 2, owner: null, lastTouch: 0, trail: [] };
    state.crowdEnergy = 3;
    FDmain.reactCrowdToGoal(state, 0);
    state.confetti.forEach(p => { p.y = 150 + Math.random() * 420; });
  } else if (kind === 'fulltime') {
    state.elapsed = state.durationSec;
    FDmain.endMatchAtFullTime(state);
    state.ball = { x: 640, y: CY, vx: 0, vy: 0, height: 0, vz: 0, spin: 0, owner: null, lastTouch: 0, trail: [] };
    FDmain.reactCrowdToGoal(state, 0);
    state.confetti.forEach(p => { p.y = 150 + Math.random() * 380; });
  }
  state.shotMode = kind;
  draw();
}

// ---- wiring ----
document.querySelectorAll('[data-minutes]').forEach(btn => btn.addEventListener('click', () => {
  document.querySelectorAll('[data-minutes]').forEach(b => b.classList.remove('on'));
  btn.classList.add('on'); state.durationSec = Number(btn.dataset.minutes) * 60;
}));
document.querySelectorAll('[data-diff]').forEach(btn => btn.addEventListener('click', () => {
  document.querySelectorAll('[data-diff]').forEach(b => b.classList.remove('on'));
  btn.classList.add('on'); state.difficulty = Number(btn.dataset.diff);
}));
document.getElementById('kickoff').addEventListener('click', startMatch);
FDmain.bindInputControls(canvas, {
  onPass: through => { if (state.phase === 'play' && state.ball.owner === state.controlled) passBallToTeammate(state.controlled, through || FDmain.isSprinting()); },
  onTackle: tackleOrPress,
  onPause: () => { if (state.phase === 'play') state.paused = !state.paused; },
  onShootStart: chargeShotWithHeight,
  onShootRelease: releaseChargedShot,
  onConfirm: () => { if (state.phase === 'fulltime' || state.phase === 'menu') startMatch(); },
});

const shot = new URLSearchParams(location.search).get('shot');
if (shot) {
  poseShotScene(shot);
} else {
  let last = performance.now();
  const frame = now => {
    const dt = Math.min(0.033, (now - last) / 1000); last = now;
    update(dt); draw();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
