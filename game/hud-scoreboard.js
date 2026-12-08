// HUD scoreboard: broadcast bar with both teams, score, clock, stamina and shot power.
'use strict';
const FDhud = globalThis.FD = globalThis.FD || {};

function drawBroadcastScoreboard(ctx, state) {
  ctx.fillStyle = 'rgba(5,18,10,.92)';
  roundRectHud(ctx, 240, 16, 800, 66, 14); ctx.fill();
  ctx.strokeStyle = '#ffd83d'; ctx.lineWidth = 3; roundRectHud(ctx, 240, 16, 800, 66, 14); ctx.stroke();
  // team chips
  ctx.fillStyle = FDhud.TEAMS[0].shirt; roundRectHud(ctx, 258, 28, 196, 42, 9); ctx.fill();
  ctx.fillStyle = FDhud.TEAMS[1].shirt; roundRectHud(ctx, 826, 28, 196, 42, 9); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 19px Verdana'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(FDhud.TEAMS[0].name, 356, 50);
  ctx.fillText(FDhud.TEAMS[1].name, 924, 50);
  ctx.font = 'bold 40px Verdana';
  ctx.fillText(state.score[0] + ' - ' + state.score[1], 640, 44);
  ctx.font = 'bold 17px Verdana'; ctx.fillStyle = '#ffe83d';
  ctx.fillText(FDhud.broadcastClockText(state) + (state.phase === 'fulltime' ? '  FT' : ''), 640, 72);
  drawStaminaAndPowerBars(ctx, state);
}

function drawStaminaAndPowerBars(ctx, state) {
  // stamina (green) and shot charge (orange) under the scoreboard, always readable
  ctx.fillStyle = 'rgba(0,0,0,.55)'; roundRectHud(ctx, 440, 88, 400, 30, 8); ctx.fill();
  ctx.fillStyle = '#fff'; ctx.font = 'bold 12px Verdana'; ctx.textAlign = 'left';
  ctx.fillText('STAMINA', 452, 99);
  ctx.fillStyle = '#234'; ctx.fillRect(530, 93, 190, 11);
  ctx.fillStyle = state.stamina > 0.28 ? '#39d353' : '#e5534b';
  ctx.fillRect(530, 93, 190 * Math.max(0, Math.min(1, state.stamina)), 11);
  ctx.fillStyle = '#fff'; ctx.fillText('SHOT', 730, 99);
  ctx.fillStyle = '#234'; ctx.fillRect(772, 93, 56, 11);
  ctx.fillStyle = '#39d353'; ctx.fillRect(772 + 56 * 0.55, 93, 56 * 0.3, 11); // sweet spot
  ctx.fillStyle = '#e5534b'; ctx.fillRect(772 + 56 * 0.85, 93, 56 * 0.15, 11); // overhit
  ctx.fillStyle = '#ff9f1c'; ctx.fillRect(772, 93, 56 * Math.max(0, Math.min(1, state.shotCharge)), 11);
  drawMatchStatsAndTutorialHint(ctx, state);
  if (state.message) {
    ctx.font = 'bold 17px Verdana'; ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(0,0,0,.72)'; roundRectHud(ctx, 415, 148, 450, 30, 8); ctx.fill();
    ctx.fillStyle = '#fff'; ctx.fillText(state.message, 640, 164);
  }
}

function drawMatchStatsAndTutorialHint(ctx, state) {
  // Live stats under the scoreboard: shots, saves and possession share.
  const s = state.stats || { shots: [0, 0], saves: [0, 0], possession: [1, 1] };
  const poss = Math.round(100 * s.possession[0] / Math.max(1, s.possession[0] + s.possession[1]));
  ctx.fillStyle = 'rgba(5,18,10,.94)'; roundRectHud(ctx, 430, 120, 420, 24, 8); ctx.fill();
  ctx.strokeStyle = 'rgba(255,216,61,.55)'; ctx.lineWidth = 2; roundRectHud(ctx, 430, 120, 420, 24, 8); ctx.stroke();
  ctx.fillStyle = '#ffffff'; ctx.font = 'bold 13px Verdana'; ctx.textAlign = 'center';
  ctx.fillText('SHOTS ' + s.shots[0] + '-' + s.shots[1] + '   SAVES ' + s.saves[0] + '-' + s.saves[1] +
    '   POSSESSION ' + poss + '%', 640, 133);
  // Contextual tutorial: the next useful action, always on screen in play.
  if (state.phase !== 'play') return;
  const hint = state.charging ? 'Release in the green sweet spot — red skies it!'
    : state.ball.owner === state.controlled ? 'Click pass · Shift+click through ball · Hold Space shoot'
    : state.ball.owner && state.ball.owner.team === 1 ? 'L tackle / press · Shift sprint to close down'
    : 'L switch to the nearest red · chase the loose ball';
  ctx.fillStyle = 'rgba(5,18,10,.78)'; roundRectHud(ctx, 340, 688, 600, 28, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(255,216,61,.7)'; ctx.lineWidth = 2; roundRectHud(ctx, 340, 688, 600, 28, 10); ctx.stroke();
  ctx.fillStyle = '#ffe83d'; ctx.font = 'bold 15px Verdana';
  ctx.fillText(hint, 640, 703);
}

function drawBannerAndFullTime(ctx, state) {
  if (state.phase === 'goal' || state.phase === 'fulltime') {
    ctx.fillStyle = state.phase === 'goal' ? 'rgba(8,30,16,.55)' : 'rgba(5,16,10,.72)';
    ctx.fillRect(0, 300, 1280, 200);
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.font = 'bold 92px Verdana';
    ctx.fillStyle = '#ffd83d'; ctx.strokeStyle = '#5a3b00'; ctx.lineWidth = 8;
    ctx.strokeText(state.banner, 640, 378); ctx.fillText(state.banner, 640, 378);
    ctx.font = 'bold 26px Verdana'; ctx.fillStyle = '#fff';
    ctx.fillText(state.bannerSub || '', 640, 448);
    if (state.phase === 'fulltime') {
      ctx.font = 'bold 34px Verdana';
      ctx.fillText(FDhud.TEAMS[0].name + '  ' + state.score[0] + ' - ' + state.score[1] + '  ' + FDhud.TEAMS[1].name, 640, 492);
      const s = state.stats || { shots: [0, 0], saves: [0, 0], possession: [1, 1] };
      const poss = Math.round(100 * s.possession[0] / Math.max(1, s.possession[0] + s.possession[1]));
      ctx.font = 'bold 19px Verdana'; ctx.fillStyle = '#cfe8d4';
      ctx.fillText('Shots ' + s.shots[0] + '-' + s.shots[1] + ' · Saves ' + s.saves[0] + '-' + s.saves[1] +
        ' · Possession ' + poss + '%', 640, 530);
      ctx.font = '18px Verdana'; ctx.fillStyle = '#ffe83d';
      ctx.fillText('Press ENTER for a rematch', 640, 562);
    }
  }
  if (state.paused && state.phase === 'play') {
    ctx.fillStyle = 'rgba(0,0,0,.55)'; ctx.fillRect(0, 0, 1280, 800);
    ctx.fillStyle = '#fff'; ctx.font = 'bold 54px Verdana'; ctx.textAlign = 'center';
    ctx.fillText('PAUSED', 640, 400);
    ctx.font = '18px Verdana'; ctx.fillText('Press P to resume', 640, 445);
  }
}
function roundRectHud(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
FDhud.drawBroadcastScoreboard = drawBroadcastScoreboard;
FDhud.drawBannerAndFullTime = drawBannerAndFullTime;
