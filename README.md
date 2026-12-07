# Harbour Lights: Night League Soccer

[![make.fun](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/zenganteng0987/best-soccer-game/rank.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/zenganteng0987/best-soccer-game/reward.svg)](https://make.fun/bounty/best-soccer-game-20261207-1600)

A complete seven-a-side soccer game under the floodlights. You play Harbour
Lights (teal and white, attacking right) against Ember City (coral and black).
Shape a move with passing, press together to win it back, manage your sprint
stamina, and finish before the keeper sets. Matches run 1, 2 or 3 minutes
(shown as a 90-minute clock) at three difficulty levels, with kickoff resets,
throw-ins, corners, goal kicks, post rebounds, goalkeeper dives and parries,
a reacting crowd with confetti, synthesised whistle/kick/cheer sound, and a
full-time result screen with instant rematch.

## How to play

Open `game/index.html` in a desktop browser (or serve `game/` with any static
server). Pick match length and difficulty on the menu, then kick off.

## Controls

- **WASD / arrow keys** — move the highlighted player
- **Shift** — sprint (drains the stamina bar; it recovers as you ease off)
- **Mouse** — aim indicator for passes and shots
- **Space** — pass to the best teammate toward your aim
- **Hold X or mouse button, release** — charged shot; the ball rises as power grows
- **Z** — tackle / press to win the ball back
- **Q** — switch controlled player
- **P** — pause, **R** — restart match, **Enter** — start / rematch

## Layout

- `game/` — the static game: `index.html`, `style.css`, and one-job scripts in
  `game/js/` (pitch, crowd, audio, players, ball, input, match, main)
- `screenshots/` — four real renders of the game
- `main.ts` — copies `game/` and `screenshots/` to the output directory and
  writes `dossier.json` with `vendor/makefun-game.ts`

Run the hand-in locally with `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.
