// Match flow: kickoff, passing, pressing, shooting, stamina, goals, outs and full time.
function createMatch(audio) {
  const homePlayers = makeTeamPlayers(TEAM_HOME);
  const awayPlayers = makeTeamPlayers(TEAM_AWAY);
  const state = {
    phase: 'menu', previousPhase: 'play',
    homePlayers, awayPlayers, players: [...homePlayers, ...awayPlayers],
    ball: makeBall(), activePlayer: homePlayers[4],
    scoreHome: 0, scoreAway: 0, elapsed: 0, duration: 120, difficulty: 2,
    clockOverride: null, banner: '', bannerSub: '', phaseTimer: 0,
    excitement: 0.25, confetti: [], charge: 0, charging: false,
    aiDecisionTimer: 0, restartTeam: TEAM_HOME, message: 'Shape a move: pass, press, then shoot.',
    shotsHome: 0, shotsAway: 0, passesHome: 0, time: 0
  };
  resetKickoff(state, TEAM_HOME);
  state.phase = 'menu';
  return state;
}

function resetKickoff(state, teamWithBall) {
  resetPlayersToFormation(state.players);
  const taker = (teamWithBall === TEAM_HOME ? state.homePlayers : state.awayPlayers)[4];
  taker.x = pitchCenterX() - teamWithBall.attackDirection * 18;
  taker.y = pitchCenterY();
  placeBallAt(state.ball, pitchCenterX(), pitchCenterY(), taker);
  state.activePlayer = nearestHomeOutfielder(state, state.ball.x, state.ball.y);
  state.charge = 0; state.charging = false;
}

function startMatch(state, audio) {
  state.scoreHome = 0; state.scoreAway = 0; state.elapsed = 0;
  state.shotsHome = 0; state.shotsAway = 0; state.passesHome = 0;
  state.clockOverride = null;
  for (const player of state.players) player.stamina = 1;
  resetKickoff(state, TEAM_HOME);
  state.phase = 'play';
  state.banner = 'KICK OFF'; state.bannerSub = 'Harbour Lights attack right'; state.phaseTimer = 1.1;
  state.message = 'Pass into space, sprint onto it, shoot before the press arrives.';
  audio.whistle(false);
}

function nearestPlayer(players, x, y, excludeGoalkeeper) {
  let best = null, bestDistance = Infinity;
  for (const player of players) {
    if (excludeGoalkeeper && player.role === 'GK') continue;
    const distance = Math.hypot(player.x - x, player.y - y);
    if (distance < bestDistance) { bestDistance = distance; best = player; }
  }
  return best;
}

function nearestHomeOutfielder(state, x, y) { return nearestPlayer(state.homePlayers, x, y, true); }

function aimDirection(state, input, player) {
  if (input.mouseSeen) {
    const dx = input.mouseX - player.x, dy = input.mouseY - player.y;
    const length = Math.hypot(dx, dy);
    if (length > 24) return { x: dx / length, y: dy / length };
  }
  return { x: player.faceX, y: player.faceY };
}

function choosePassReceiver(state, passer, aim) {
  let best = null, bestScore = -Infinity;
  const teammates = passer.team === TEAM_HOME ? state.homePlayers : state.awayPlayers;
  for (const mate of teammates) {
    if (mate === passer || mate.role === 'GK') continue;
    const dx = mate.x - passer.x, dy = mate.y - passer.y;
    const distance = Math.hypot(dx, dy) || 1;
    const alignment = (dx / distance) * aim.x + (dy / distance) * aim.y;
    const forwardBonus = (mate.x - passer.x) * passer.team.attackDirection * 0.0012;
    const score = alignment * 2.4 - distance * 0.0011 + forwardBonus;
    if (score > bestScore) { bestScore = score; best = mate; }
  }
  return best;
}

function passBall(state, passer, aim, audio) {
  const receiver = choosePassReceiver(state, passer, aim);
  if (!receiver) return;
  const leadX = receiver.x + receiver.vx * 0.35 + passer.team.attackDirection * 26;
  const leadY = receiver.y + receiver.vy * 0.35;
  const distance = Math.hypot(leadX - passer.x, leadY - passer.y);
  kickBall(state.ball, leadX - passer.x, leadY - passer.y, clampToPitch(300 + distance * 0.85, 330, 690), 0, passer);
  state.ball.intendedReceiver = receiver;
  if (passer.team === TEAM_HOME) { state.passesHome++; state.activePlayer = receiver; state.message = 'Pass travelling — run onto it and keep the move alive.'; }
  audio.kick(0.35);
}

function shootBall(state, shooter, aim, charge, audio) {
  const goalX = shooter.team.attackDirection > 0 ? PITCH.right + 12 : PITCH.left - 12;
  const spread = (Math.random() - 0.5) * (shooter.team === TEAM_HOME ? 52 : 86 - state.difficulty * 14);
  const targetX = aim && Math.abs(aim.x) > 0.25 ? shooter.x + aim.x * 520 : goalX;
  const targetY = aim && Math.abs(aim.x) > 0.25 ? shooter.y + aim.y * 520 : pitchCenterY() + spread;
  kickBall(state.ball, targetX - shooter.x, targetY - shooter.y, 560 + charge * 560, 95 + charge * 235, shooter);
  state.ball.intendedReceiver = null;
  if (shooter.team === TEAM_HOME) { state.shotsHome++; state.message = charge > 0.72 ? 'Struck hard and rising!' : 'Placed toward goal.'; }
  else state.shotsAway++;
  audio.kick(0.55 + charge * 0.45);
}

function attemptTackle(state, tackler, audio) {
  if (tackler.tackleCooldown > 0) return;
  tackler.tackleCooldown = 0.85;
  tackler.x += tackler.faceX * 22;
  tackler.y += tackler.faceY * 22;
  audio.tackle();
  const owner = state.ball.owner;
  if (owner && owner.team !== tackler.team && Math.hypot(owner.x - tackler.x, owner.y - tackler.y) < 46) {
    state.ball.owner = tackler;
    state.ball.lastTouch = tackler.team;
    state.ball.intendedReceiver = null;
    if (tackler.team === TEAM_HOME) { state.activePlayer = tackler; state.message = 'Won it back! Drive forward or pass before they recover.'; }
    else state.message = 'Ember City pressed and stole it — chase back with Z.';
  }
}

function collectLooseBall(state) {
  const ball = state.ball;
  if (ball.owner || ball.z > 72) return;
  const speed = Math.hypot(ball.vx, ball.vy);
  for (const player of state.players) {
    if (ball.z > 34 && player.role !== 'GK') continue;
    const reach = player.role === 'GK' ? 44 : 27;
    if (Math.hypot(player.x - ball.x, player.y - ball.y) < reach) {
      if (speed > 620 && player.role !== 'GK' && player !== ball.intendedReceiver) continue;
      if (speed > 760 && player.role === 'GK') {
        ball.vx = player.team.attackDirection * 430;
        ball.vy = (ball.y < pitchCenterY() ? -1 : 1) * 260;
        ball.vz = 120; ball.z = Math.max(ball.z, 8);
        ball.lastTouch = player.team;
        player.diveTimer = 0.55; player.diveY = ball.y;
        state.message = player.team === TEAM_HOME ? 'Your keeper parries it away!' : 'Ember keeper gets a glove to it!';
        return;
      }
      ball.owner = player;
      ball.lastTouch = player.team;
      ball.intendedReceiver = null;
      ball.vx = 0; ball.vy = 0; ball.z = 0; ball.vz = 0;
      if (player.team === TEAM_HOME && player.role !== 'GK') state.activePlayer = player;
      if (player.role === 'GK') state.aiDecisionTimer = Math.min(state.aiDecisionTimer, 0.45);
      return;
    }
  }
}

function goalkeeperChallenge(state, audio) {
  const owner = state.ball.owner;
  if (!owner || owner.role === 'GK') return;
  const keeper = (owner.team === TEAM_HOME ? state.awayPlayers : state.homePlayers)[0];
  if (Math.hypot(keeper.x - owner.x, keeper.y - owner.y) < 54) {
    keeper.diveTimer = 0.55;
    state.ball.owner = keeper;
    state.ball.lastTouch = keeper.team;
    state.ball.intendedReceiver = null;
    state.aiDecisionTimer = 0.8;
    state.message = keeper.team === TEAM_HOME ? 'Your keeper smothers it at the striker\u2019s feet!' : 'Ember keeper smothers it — shoot earlier!';
    audio.tackle();
  }
}

function goalScored(state, scoringTeam, audio) {
  if (scoringTeam === TEAM_HOME) state.scoreHome++; else state.scoreAway++;
  state.phase = 'goal';
  state.phaseTimer = 2.8;
  state.banner = 'GOAL!';
  state.bannerSub = scoringTeam.name + '  ' + state.scoreHome + ' — ' + state.scoreAway;
  state.excitement = 1;
  state.restartTeam = scoringTeam === TEAM_HOME ? TEAM_AWAY : TEAM_HOME;
  spawnGoalConfetti(state.confetti, state.ball.x, state.ball.y);
  spawnGoalConfetti(state.confetti, pitchCenterX(), 150);
  audio.cheer();
  audio.whistle(false);
}

function awardRestart(state, team, x, y, label, audio) {
  state.phase = 'out';
  state.phaseTimer = 1.35;
  state.banner = label;
  state.bannerSub = team.name + ' ball';
  const taker = nearestPlayer(team === TEAM_HOME ? state.homePlayers : state.awayPlayers, x, y, true);
  taker.x = clampToPitch(x, PITCH.left + 18, PITCH.right - 18);
  taker.y = clampToPitch(y, PITCH.top + 18, PITCH.bottom - 18);
  placeBallAt(state.ball, taker.x + team.attackDirection * 22, taker.y, taker);
  if (team === TEAM_HOME) state.activePlayer = taker;
  audio.whistle(false);
}

function checkBallOutOfPlay(state, audio) {
  const ball = state.ball;
  if (state.phase !== 'play') return;
  const inGoalMouth = ball.y > PITCH.goalTop + 4 && ball.y < PITCH.goalBottom - 4 && ball.z < 58;
  if (ball.x > PITCH.right + 8 && inGoalMouth) return goalScored(state, TEAM_HOME, audio);
  if (ball.x < PITCH.left - 8 && inGoalMouth) return goalScored(state, TEAM_AWAY, audio);
  if (ball.y < PITCH.top - 12 || ball.y > PITCH.bottom + 12) {
    const team = ball.lastTouch === TEAM_HOME ? TEAM_AWAY : TEAM_HOME;
    return awardRestart(state, team, ball.x, ball.y < pitchCenterY() ? PITCH.top + 24 : PITCH.bottom - 24, 'THROW-IN', audio);
  }
  if (ball.x > PITCH.right + 14) {
    if (ball.lastTouch === TEAM_AWAY) return awardRestart(state, TEAM_HOME, PITCH.right - 46, ball.y < pitchCenterY() ? PITCH.top + 42 : PITCH.bottom - 42, 'CORNER', audio);
    return awardRestart(state, TEAM_AWAY, PITCH.right - 120, pitchCenterY(), 'GOAL KICK', audio);
  }
  if (ball.x < PITCH.left - 14) {
    if (ball.lastTouch === TEAM_HOME) return awardRestart(state, TEAM_AWAY, PITCH.left + 46, ball.y < pitchCenterY() ? PITCH.top + 42 : PITCH.bottom - 42, 'CORNER', audio);
    return awardRestart(state, TEAM_HOME, PITCH.left + 120, pitchCenterY(), 'GOAL KICK', audio);
  }
}

function formationTarget(state, player) {
  const ballShift = (state.ball.x - pitchCenterX()) * (player.role === 'GK' ? 0.03 : 0.20);
  const laneShift = (state.ball.y - pitchCenterY()) * 0.10;
  let x = player.homeX + ballShift;
  let y = player.homeY + laneShift;
  const owner = state.ball.owner;
  if (owner && owner.team === player.team && player.role !== 'GK') {
    x += player.team.attackDirection * 54;
    y += (player.homeY < pitchCenterY() ? -26 : 26);
  }
  if (player === state.ball.intendedReceiver) { x = state.ball.x; y = state.ball.y; }
  return { x: clampToPitch(x, PITCH.left + 16, PITCH.right - 16), y: clampToPitch(y, PITCH.top + 18, PITCH.bottom - 18) };
}

function updateGoalkeeper(state, keeper, dt) {
  const goalX = keeper.team.attackDirection > 0 ? PITCH.left + 34 : PITCH.right - 34;
  const ballComing = keeper.team.attackDirection > 0 ? state.ball.vx < -260 : state.ball.vx > 260;
  const targetY = clampToPitch(state.ball.y, PITCH.goalTop + 18, PITCH.goalBottom - 18);
  const speed = ballComing && Math.abs(state.ball.x - goalX) < 300 ? 360 : 235;
  movePlayerToward(keeper, goalX + (keeper.team.attackDirection > 0 ? 18 : -18), targetY, speed, dt);
  if (keeper.diveTimer > 0) keeper.diveTimer -= dt;
}

function updateOpponentAi(state, dt, audio) {
  const owner = state.ball.owner;
  const presser = nearestPlayer(state.awayPlayers, state.ball.x, state.ball.y, true);
  const secondPresser = [...state.awayPlayers].filter((p) => p.role !== 'GK' && p !== presser)
    .sort((a, b) => Math.hypot(a.x - state.ball.x, a.y - state.ball.y) - Math.hypot(b.x - state.ball.x, b.y - state.ball.y))[0];
  for (const player of state.awayPlayers) {
    if (player.role === 'GK') { updateGoalkeeper(state, player, dt); continue; }
    if (player === owner) continue;
    if (!owner && player === presser) { movePlayerToward(player, state.ball.x, state.ball.y, 205 + state.difficulty * 22, dt); continue; }
    if (owner && owner.team === TEAM_HOME && player === presser) {
      movePlayerToward(player, owner.x, owner.y, 198 + state.difficulty * 24, dt);
      if (Math.hypot(player.x - owner.x, player.y - owner.y) < 40 && Math.random() < dt * (0.55 + state.difficulty * 0.35)) attemptTackle(state, player, audio);
      continue;
    }
    if (owner && owner.team === TEAM_HOME && player === secondPresser && state.difficulty >= 2) {
      movePlayerToward(player, (owner.x + PITCH.left) / 2, owner.y, 185, dt);
      continue;
    }
    const target = formationTarget(state, player);
    movePlayerToward(player, target.x, target.y, 168, dt);
  }
  if (owner && owner.team === TEAM_AWAY && owner.role !== 'GK') {
    const goalY = pitchCenterY() + Math.sin(state.time * 1.7) * 55;
    movePlayerToward(owner, PITCH.left - 30, goalY, 176 + state.difficulty * 16, dt);
    state.aiDecisionTimer -= dt;
    if (owner.x < PITCH.left + 360 && Math.random() < dt * 1.7) shootBall(state, owner, null, 0.40 + Math.random() * 0.38, audio);
    else if (state.aiDecisionTimer <= 0) {
      state.aiDecisionTimer = 1.1 + Math.random() * 1.2;
      const pressure = nearestPlayer(state.homePlayers, owner.x, owner.y, true);
      if (pressure && Math.hypot(pressure.x - owner.x, pressure.y - owner.y) < 120 && Math.random() < 0.72) {
        passBall(state, owner, { x: -0.8, y: owner.y < pitchCenterY() ? 0.45 : -0.45 }, audio);
      }
    }
  }
  if (owner && owner.team === TEAM_AWAY && owner.role === 'GK') {
    state.aiDecisionTimer -= dt;
    if (state.aiDecisionTimer <= 0) { state.aiDecisionTimer = 1.4; passBall(state, owner, { x: -1, y: 0.2 }, audio); }
  }
}

function updateHomeTeammates(state, dt, audio) {
  const owner = state.ball.owner;
  const presser = owner && owner.team === TEAM_AWAY
    ? [...state.homePlayers].filter((p) => p.role !== 'GK' && p !== state.activePlayer)
      .sort((a, b) => Math.hypot(a.x - owner.x, a.y - owner.y) - Math.hypot(b.x - owner.x, b.y - owner.y))[0]
    : null;
  for (const player of state.homePlayers) {
    if (player.role === 'GK') { updateGoalkeeper(state, player, dt); continue; }
    if (player === state.activePlayer) continue;
    if (player === presser) { movePlayerToward(player, owner.x, owner.y, 202, dt); continue; }
    if (state.ball.owner === player) {
      movePlayerToward(player, PITCH.right + 20, pitchCenterY(), 185, dt);
      continue;
    }
    const target = formationTarget(state, player);
    const chasingLoose = !state.ball.owner && player === state.ball.intendedReceiver;
    movePlayerToward(player, target.x, target.y, chasingLoose ? 238 : 176, dt);
  }
  const keeper = state.homePlayers[0];
  if (state.ball.owner === keeper) {
    state.aiDecisionTimer -= dt;
    if (state.aiDecisionTimer <= 0) state.message = 'Keeper has it — press SPACE to launch the counter.';
    if (state.aiDecisionTimer <= -2.4) { state.aiDecisionTimer = 1.4; passBall(state, keeper, { x: 1, y: keeper.y < pitchCenterY() ? 0.35 : -0.35 }, audio); }
  }
}

function updateControlledPlayer(state, input, dt, audio) {
  const player = state.activePlayer;
  if (!player) return;
  if (input.pressed.has('q')) {
    const sorted = [...state.homePlayers].filter((p) => p.role !== 'GK')
      .sort((a, b) => Math.hypot(a.x - state.ball.x, a.y - state.ball.y) - Math.hypot(b.x - state.ball.x, b.y - state.ball.y));
    const index = sorted.indexOf(player);
    state.activePlayer = sorted[(index + 1) % sorted.length];
    state.message = 'Switched to number ' + state.activePlayer.number + '.';
    return;
  }
  const move = input.moveVector();
  const sprinting = (input.keys.has('shift')) && move.moving && player.stamina > 0.03;
  const speed = sprinting ? 318 : 222;
  if (sprinting) player.stamina = Math.max(0, player.stamina - dt * 0.30);
  else player.stamina = Math.min(1, player.stamina + dt * (move.moving ? 0.10 : 0.20));
  if (move.moving) {
    player.x += move.x * speed * dt;
    player.y += move.y * speed * dt;
    player.vx = move.x * speed; player.vy = move.y * speed;
    player.faceX = move.x; player.faceY = move.y;
    player.runPhase += dt * speed * 0.055;
    player.x = clampToPitch(player.x, PITCH.left - 20, PITCH.right + 20);
    player.y = clampToPitch(player.y, PITCH.top - 12, PITCH.bottom + 12);
  } else { player.vx = 0; player.vy = 0; }
  const ownsBall = state.ball.owner === player || (state.ball.owner && state.ball.owner.team === TEAM_HOME && state.ball.owner.role === 'GK');
  const passer = state.ball.owner && state.ball.owner.team === TEAM_HOME ? state.ball.owner : player;
  if (ownsBall && input.pressed.has(' ')) passBall(state, passer, aimDirection(state, input, passer), audio);
  if (ownsBall && (input.keys.has('x') || input.mouseDown)) {
    state.charging = true;
    state.charge = Math.min(1, state.charge + dt * 1.55);
  }
  if (state.charging && (input.mouseReleased || !input.keys.has('x') && !input.mouseDown)) {
    if (state.ball.owner && state.ball.owner.team === TEAM_HOME) shootBall(state, state.ball.owner, aimDirection(state, input, state.ball.owner), state.charge, audio);
    state.charging = false; state.charge = 0;
  }
  if (!ownsBall && input.pressed.has('z')) {
    const dx = state.ball.x - player.x, dy = state.ball.y - player.y;
    const length = Math.hypot(dx, dy) || 1;
    player.faceX = dx / length; player.faceY = dy / length;
    attemptTackle(state, player, audio);
  }
  if (!state.ball.owner && !state.ball.intendedReceiver) {
    const nearest = nearestHomeOutfielder(state, state.ball.x, state.ball.y);
    if (nearest && Math.hypot(nearest.x - state.ball.x, nearest.y - state.ball.y) < 150) state.activePlayer = nearest;
  }
}

function updateMatch(state, input, dt, audio) {
  state.time += dt;
  state.excitement = Math.max(0.22, state.excitement - dt * 0.24);
  state.confetti = stepConfetti(state.confetti, dt);
  for (const player of state.players) if (player.tackleCooldown > 0) player.tackleCooldown -= dt;
  if (state.phase === 'goal' || state.phase === 'out') {
    state.phaseTimer -= dt;
    stepBallPhysics(state.ball, dt);
    if (state.phaseTimer <= 0) {
      if (state.phase === 'goal') resetKickoff(state, state.restartTeam);
      state.phase = 'play';
      state.banner = '';
    }
    return;
  }
  if (state.phase !== 'play') return;
  state.elapsed += dt;
  if (state.elapsed >= state.duration) {
    state.phase = 'fulltime';
    state.banner = 'FULL TIME';
    state.excitement = 0.9;
    audio.whistle(true);
    return;
  }
  updateControlledPlayer(state, input, dt, audio);
  updateHomeTeammates(state, dt, audio);
  updateOpponentAi(state, dt, audio);
  stepBallPhysics(state.ball, dt);
  if (state.ball.postHit) { state.ball.postHit = false; audio.post(); state.message = 'Off the post!'; state.excitement = Math.max(state.excitement, 0.65); }
  collectLooseBall(state);
  goalkeeperChallenge(state, audio);
  checkBallOutOfPlay(state, audio);
}

function matchClockText(state) {
  if (state.clockOverride) return state.clockOverride;
  const matchSeconds = Math.min(90 * 60, state.elapsed / state.duration * 90 * 60);
  const minutes = Math.floor(matchSeconds / 60);
  const seconds = Math.floor(matchSeconds % 60);
  return String(minutes).padStart(2, '0') + ':' + String(seconds).padStart(2, '0');
}

function matchPhaseText(state) {
  if (state.phase === 'menu') return 'READY';
  if (state.phase === 'goal') return 'GOAL';
  if (state.phase === 'out') return state.banner || 'RESTART';
  if (state.phase === 'pause') return 'PAUSED';
  if (state.phase === 'fulltime') return 'FT';
  return state.elapsed < state.duration / 2 ? '1ST' : '2ND';
}
