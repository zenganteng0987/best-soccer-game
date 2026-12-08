// Match clock: real minutes map to a 90-minute broadcast clock; full time ends the match.
'use strict';
const FDclock = globalThis.FD = globalThis.FD || {};

function tickMatchClock(state, dt) {
  if (state.phase !== 'play' && state.phase !== 'goal') return;
  state.elapsed += dt;
  if (state.elapsed >= state.durationSec) endMatchAtFullTime(state);
}

function broadcastClockText(state) {
  const total = Math.min(90, (state.elapsed / state.durationSec) * 90);
  const mins = Math.floor(total);
  const secs = Math.floor((total - mins) * 60);
  return String(mins).padStart(2, '0') + ':' + String(secs).padStart(2, '0');
}

function endMatchAtFullTime(state) {
  state.phase = 'fulltime';
  state.banner = 'FULL TIME';
  state.bannerSub = state.score[0] === state.score[1]
    ? 'Honours even under the floodlights'
    : FDclock.TEAMS[state.score[0] > state.score[1] ? 0 : 1].name + ' take the derby';
  if (FDclock.playWhistle) FDclock.playWhistle(3);
  if (FDclock.reactCrowdToGoal) FDclock.reactCrowdToGoal(state, state.score[0] >= state.score[1] ? 0 : 1);
}
FDclock.tickMatchClock = tickMatchClock;
FDclock.broadcastClockText = broadcastClockText;
FDclock.endMatchAtFullTime = endMatchAtFullTime;
