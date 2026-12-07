// Boot, scoreboard, menu and full-time screens, aim indicator and screenshot scenes.
const canvas = document.getElementById('game-canvas');
const ctx = canvas.getContext('2d');
const input = createInput(canvas);
const audio = createStadiumAudio();
const state = createMatch(audio);
const crowdFans = makeCrowd();
const menuButtons = [];
let lastTimestamp = 0;

function roundedPanel(x, y, width, height, radius, fill) {
  ctx.fillStyle = fill;
  ctx.beginPath();
  ctx.roundRect(x, y, width, height, radius);
  ctx.fill();
}

function drawScoreboard() {
  roundedPanel(238, 8, 804, 58, 14, 'rgba(4,24,42,0.94)');
  ctx.strokeStyle = '#ffd75e'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(238, 8, 804, 58, 14); ctx.stroke();
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#2ee6c8';
  ctx.font = 'bold 25px Arial, sans-serif';
  ctx.textAlign = 'right';
  ctx.fillText('HARBOUR LIGHTS', 560, 31);
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 38px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(state.scoreHome + ' — ' + state.scoreAway, 640, 32);
  ctx.fillStyle = '#ff8a70';
  ctx.font = 'bold 25px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('EMBER CITY', 722, 31);
  ctx.fillStyle = '#ffd75e';
  ctx.font = 'bold 24px Arial, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(matchClockText(state), 640, 56);
  ctx.fillStyle = '#cfeaff';
  ctx.font = 'bold 15px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(matchPhaseText(state), 258, 24);
  ctx.textAlign = 'right';
  ctx.fillText('7 v 7', 1022, 24);
  const stamina = state.activePlayer ? state.activePlayer.stamina : 1;
  ctx.fillStyle = 'rgba(255,255,255,0.22)';
  ctx.fillRect(258, 40, 104, 8);
  ctx.fillStyle = stamina > 0.3 ? '#7df29a' : '#ffb84d';
  ctx.fillRect(258, 40, 104 * stamina, 8);
  ctx.fillStyle = '#cfeaff';
  ctx.font = 'bold 11px Arial, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('STAMINA', 258, 57);
  if (state.charging) {
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    ctx.fillRect(918, 40, 104, 8);
    ctx.fillStyle = state.charge > 0.78 ? '#ff5a3c' : '#ffd75e';
    ctx.fillRect(918, 40, 104 * state.charge, 8);
    ctx.fillStyle = '#cfeaff';
    ctx.font = 'bold 11px Arial, sans-serif';
    ctx.textAlign = 'left';
    ctx.fillText('SHOT POWER', 918, 57);
  }
}

function drawAimIndicator() {
  const owner = state.ball.owner;
  if (state.phase !== 'play' || !owner || owner.team !== TEAM_HOME) return;
  const aim = aimDirection(state, input, owner);
  const endX = owner.x + aim.x * 128, endY = owner.y + aim.y * 128;
  ctx.strokeStyle = state.charging ? '#ff5a3c' : 'rgba(255,231,76,0.92)';
  ctx.lineWidth = state.charging ? 6 : 4;
  ctx.setLineDash([12, 9]);
  ctx.beginPath(); ctx.moveTo(state.ball.x, state.ball.y); ctx.lineTo(endX, endY); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = state.charging ? '#ff5a3c' : '#ffe74c';
  ctx.beginPath(); ctx.arc(endX, endY, 8, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = '#073b4c'; ctx.lineWidth = 2; ctx.stroke();
}

function drawPassLane() {
  const receiver = state.ball.intendedReceiver;
  if (!receiver || state.ball.owner) return;
  ctx.strokeStyle = 'rgba(255,255,255,0.75)';
  ctx.lineWidth = 3;
  ctx.setLineDash([8, 8]);
  ctx.beginPath(); ctx.moveTo(state.ball.x, state.ball.y); ctx.lineTo(receiver.x, receiver.y); ctx.stroke();
  ctx.setLineDash([]);
  ctx.strokeStyle = '#ffe74c'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(receiver.x, receiver.y, 25, 0, Math.PI * 2); ctx.stroke();
}

function drawBanner() {
  if (!state.banner || state.phase === 'fulltime' || state.phase === 'menu') return;
  if (state.phase === 'play' && state.phaseTimer <= 0) return;
  const big = state.banner === 'GOAL!';
  roundedPanel(big ? 340 : 450, big ? 292 : 330, big ? 600 : 380, big ? 150 : 92, 22, big ? 'rgba(255,183,32,0.96)' : 'rgba(4,24,42,0.92)');
  ctx.fillStyle = big ? '#17324a' : '#ffffff';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.font = 'bold ' + (big ? 86 : 42) + 'px Arial, sans-serif';
  ctx.fillText(state.banner, 640, big ? 350 : 362);
  ctx.font = 'bold ' + (big ? 30 : 20) + 'px Arial, sans-serif';
  ctx.fillText(state.bannerSub, 640, big ? 414 : 398);
}

function drawMessageBar() {
  roundedPanel(330, 756, 620, 34, 17, 'rgba(4,24,42,0.88)');
  ctx.fillStyle = '#eaf6ff';
  ctx.font = 'bold 17px Arial, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(state.message, 640, 774);
}

function drawMenu() {
  ctx.fillStyle = 'rgba(3,18,32,0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  roundedPanel(270, 118, 740, 540, 28, 'rgba(5,35,58,0.97)');
  ctx.strokeStyle = '#ffd75e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(270, 118, 740, 540, 28); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd75e'; ctx.font = 'bold 25px Arial, sans-serif';
  ctx.fillText('NIGHT LEAGUE  •  SEVEN-A-SIDE', 640, 166);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 68px Arial, sans-serif';
  ctx.fillText('HARBOUR LIGHTS', 640, 228);
  ctx.fillStyle = '#2ee6c8'; ctx.font = 'bold 34px Arial, sans-serif';
  ctx.fillText('vs  EMBER CITY', 640, 282);
  ctx.fillStyle = '#d9efff'; ctx.font = '21px Arial, sans-serif';
  ctx.fillText('Pass into space. Press together. Shoot before the keeper sets.', 640, 330);
  menuButtons.length = 0;
  drawMenuChoiceRow('MATCH LENGTH', ['1 MIN', '2 MIN', '3 MIN'], [60, 120, 180], state.duration, 382, 'duration');
  drawMenuChoiceRow('DIFFICULTY', ['CASUAL', 'PRO', 'LEGEND'], [1, 2, 3], state.difficulty, 462, 'difficulty');
  roundedPanel(470, 548, 340, 62, 31, '#ffd75e');
  menuButtons.push({ x: 470, y: 548, width: 340, height: 62, action: 'start' });
  ctx.fillStyle = '#17324a'; ctx.font = 'bold 29px Arial, sans-serif';
  ctx.fillText('▶  KICK OFF', 640, 580);
  ctx.fillStyle = '#bcd9ef'; ctx.font = '17px Arial, sans-serif';
  ctx.fillText('WASD / arrows move • Shift sprint • Space pass • hold X or mouse to shoot', 640, 632);
}

function drawMenuChoiceRow(label, labels, values, selected, y, action) {
  ctx.fillStyle = '#9fe8ff'; ctx.font = 'bold 17px Arial, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(label, 640, y - 28);
  labels.forEach((text, index) => {
    const x = 400 + index * 170;
    const active = values[index] === selected;
    roundedPanel(x, y, 150, 46, 12, active ? '#0fb5a8' : 'rgba(255,255,255,0.14)');
    menuButtons.push({ x, y, width: 150, height: 46, action, value: values[index] });
    ctx.fillStyle = '#ffffff'; ctx.font = 'bold 20px Arial, sans-serif';
    ctx.fillText(text, x + 75, y + 24);
  });
}

function drawFullTime() {
  ctx.fillStyle = 'rgba(3,18,32,0.66)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  roundedPanel(300, 176, 680, 430, 28, 'rgba(5,35,58,0.97)');
  ctx.strokeStyle = '#ffd75e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.roundRect(300, 176, 680, 430, 28); ctx.stroke();
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillStyle = '#ffd75e'; ctx.font = 'bold 62px Arial, sans-serif';
  ctx.fillText('FULL TIME', 640, 248);
  ctx.fillStyle = '#2ee6c8'; ctx.font = 'bold 31px Arial, sans-serif';
  ctx.fillText('HARBOUR LIGHTS', 470, 330);
  ctx.fillStyle = '#ff8a70';
  ctx.fillText('EMBER CITY', 812, 330);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 92px Arial, sans-serif';
  ctx.fillText(state.scoreHome + ' — ' + state.scoreAway, 640, 402);
  const verdict = state.scoreHome > state.scoreAway ? 'Harbour Lights win under the floodlights!' : state.scoreHome < state.scoreAway ? 'Ember City take the night. Run it back.' : 'Honours even at the harbour.';
  ctx.font = 'bold 25px Arial, sans-serif'; ctx.fillStyle = '#d9efff';
  ctx.fillText(verdict, 640, 474);
  ctx.font = '19px Arial, sans-serif';
  ctx.fillText('Shots ' + state.shotsHome + ' — ' + state.shotsAway + '   •   Completed passes ' + state.passesHome, 640, 516);
  roundedPanel(470, 542, 340, 52, 26, '#ffd75e');
  ctx.fillStyle = '#17324a'; ctx.font = 'bold 24px Arial, sans-serif';
  ctx.fillText('ENTER  •  REMATCH', 640, 569);
}

function drawPaused() {
  ctx.fillStyle = 'rgba(3,18,32,0.58)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 64px Arial, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText('PAUSED', 640, 380);
  ctx.font = 'bold 24px Arial, sans-serif';
  ctx.fillText('Press P to play on', 640, 440);
}

function drawGame() {
  ctx.clearRect(0, 0, VIEW.width, VIEW.height);
  ctx.fillStyle = '#07131f';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  drawCrowd(ctx, crowdFans, state.excitement, state.time);
  drawPitch(ctx);
  drawPassLane();
  drawPlayers(ctx, state.players, state.phase === 'play' ? state.activePlayer : null, state.time);
  drawBall(ctx, state.ball);
  drawAimIndicator();
  drawConfetti(ctx, state.confetti);
  drawScoreboard();
  drawBanner();
  if (state.phase === 'play' || state.phase === 'goal' || state.phase === 'out') drawMessageBar();
  if (state.phase === 'menu') drawMenu();
  if (state.phase === 'fulltime') drawFullTime();
  if (state.phase === 'pause') drawPaused();
}

function handleMenuInput() {
  if (input.pressed.has('arrowleft') || input.pressed.has('a')) state.duration = state.duration <= 60 ? 180 : state.duration - 60;
  if (input.pressed.has('arrowright') || input.pressed.has('d')) state.duration = state.duration >= 180 ? 60 : state.duration + 60;
  if (input.pressed.has('arrowup') || input.pressed.has('w')) state.difficulty = state.difficulty >= 3 ? 1 : state.difficulty + 1;
  if (input.pressed.has('arrowdown') || input.pressed.has('s')) state.difficulty = state.difficulty <= 1 ? 3 : state.difficulty - 1;
  if (input.mousePressed) {
    for (const button of menuButtons) {
      if (input.mouseX >= button.x && input.mouseX <= button.x + button.width && input.mouseY >= button.y && input.mouseY <= button.y + button.height) {
        audio.unlock();
        if (button.action === 'duration') state.duration = button.value;
        if (button.action === 'difficulty') state.difficulty = button.value;
        if (button.action === 'start') startMatch(state, audio);
      }
    }
  }
  if (input.pressed.has('enter')) { audio.unlock(); startMatch(state, audio); }
}

function handleGlobalKeys() {
  if (input.pressed.has('p') && (state.phase === 'play' || state.phase === 'pause')) {
    state.phase = state.phase === 'pause' ? 'play' : 'pause';
  }
  if (input.pressed.has('r') && state.phase !== 'menu') { audio.unlock(); startMatch(state, audio); }
  if (state.phase === 'fulltime' && (input.pressed.has('enter') || input.mousePressed)) { audio.unlock(); startMatch(state, audio); }
}

function placePlayer(player, x, y, faceX, faceY) {
  player.x = x; player.y = y; player.vx = 0; player.vy = 0;
  player.faceX = faceX; player.faceY = faceY;
}

function setupScreenshotScene(scene) {
  state.phase = 'play';
  state.duration = 180;
  state.elapsed = 156;
  state.time = 4.25;
  state.excitement = 0.55;
  state.banner = '';
  resetPlayersToFormation(state.players);
  const h = state.homePlayers, a = state.awayPlayers;
  if (scene === 1) {
    state.scoreHome = 2; state.scoreAway = 1; state.clockOverride = '78:24';
    const spotsH = [[180, 425], [430, 300], [455, 555], [690, 330], [760, 520], [905, 405], [1010, 300]];
    const spotsA = [[1148, 455], [930, 300], [955, 555], [790, 390], [815, 500], [610, 300], [640, 565]];
    h.forEach((p, i) => placePlayer(p, spotsH[i][0], spotsH[i][1], 1, i % 2 ? 0.25 : -0.2));
    a.forEach((p, i) => placePlayer(p, spotsA[i][0], spotsA[i][1], -1, i % 2 ? -0.25 : 0.2));
    state.activePlayer = h[5];
    h[5].stamina = 0.72;
    placeBallAt(state.ball, h[5].x + 28, h[5].y + 10, h[5]);
    input.mouseX = 1160; input.mouseY = 405; input.mouseSeen = true;
    state.message = 'Two-one, late on — one more move to seal it.';
  } else if (scene === 2) {
    state.scoreHome = 1; state.scoreAway = 1; state.clockOverride = '41:07';
    const spotsH = [[180, 425], [360, 285], [385, 565], [560, 425], [705, 300], [860, 390], [875, 545]];
    const spotsA = [[1148, 425], [920, 300], [945, 555], [735, 470], [700, 585], [520, 300], [545, 565]];
    h.forEach((p, i) => placePlayer(p, spotsH[i][0], spotsH[i][1], 1, 0.15));
    a.forEach((p, i) => placePlayer(p, spotsA[i][0], spotsA[i][1], -1, -0.15));
    state.activePlayer = h[4];
    h[4].stamina = 0.86;
    placeBallAt(state.ball, 585, 382, null);
    state.ball.vx = 420; state.ball.vy = -70;
    state.ball.intendedReceiver = h[4];
    state.ball.trail = [{ x: 532, y: 398 }, { x: 552, y: 392 }, { x: 570, y: 387 }];
    input.mouseX = 1010; input.mouseY = 360; input.mouseSeen = true;
    state.message = 'Pass travelling — run onto it and keep the move alive.';
  } else if (scene === 3) {
    state.scoreHome = 3; state.scoreAway = 1; state.clockOverride = '84:51';
    state.phase = 'goal'; state.phaseTimer = 2.4;
    state.banner = 'GOAL!'; state.bannerSub = 'HARBOUR LIGHTS  3 — 1';
    state.excitement = 1;
    const spotsH = [[180, 425], [470, 300], [500, 555], [720, 340], [800, 520], [980, 430], [1045, 320]];
    const spotsA = [[1148, 470], [950, 305], [970, 555], [825, 395], [850, 505], [625, 305], [650, 560]];
    h.forEach((p, i) => placePlayer(p, spotsH[i][0], spotsH[i][1], 1, -0.2));
    a.forEach((p, i) => placePlayer(p, spotsA[i][0], spotsA[i][1], -1, 0.2));
    state.activePlayer = h[5];
    placeBallAt(state.ball, 1212, 438, null);
    state.confetti = [];
    let seed = 987654;
    const rand = () => { seed = (seed * 1103515245 + 12345) % 2147483648; return seed / 2147483648; };
    const colours = ['#ffd75e', '#2ee6c8', '#ff7a59', '#ffffff', '#5aa9ff'];
    for (let i = 0; i < 170; i++) {
      state.confetti.push({ x: 180 + rand() * 920, y: 120 + rand() * 430, vx: 0, vy: 0, size: 6 + rand() * 8, spin: rand() * 6.28, colour: colours[i % colours.length], life: 3 });
    }
    state.message = 'The crowd is on its feet!';
  } else if (scene === 4) {
    state.scoreHome = 3; state.scoreAway = 1; state.clockOverride = '90:00';
    state.phase = 'fulltime'; state.excitement = 0.9;
    state.shotsHome = 9; state.shotsAway = 5; state.passesHome = 34;
    placeBallAt(state.ball, pitchCenterX(), pitchCenterY(), null);
  }
}

function frame(timestamp) {
  const dt = Math.min(0.033, lastTimestamp ? (timestamp - lastTimestamp) / 1000 : 0.016);
  lastTimestamp = timestamp;
  if (state.phase === 'menu') handleMenuInput();
  handleGlobalKeys();
  if (state.phase !== 'menu' && state.phase !== 'pause' && state.phase !== 'fulltime') updateMatch(state, input, dt, audio);
  else { state.time += dt; state.confetti = stepConfetti(state.confetti, dt); }
  if (state.phase === 'play' && state.phaseTimer > 0) state.phaseTimer -= dt;
  drawGame();
  input.endFrame();
  requestAnimationFrame(frame);
}

const shotMatch = /[?&]shot=([1-4])/.exec(window.location.search);
if (shotMatch) {
  setupScreenshotScene(Number(shotMatch[1]));
  drawGame();
} else {
  requestAnimationFrame(frame);
}
