# Floodlight Derby: Seven-a-Side

[![make.fun](https://make.fun/badge/best-soccer-game-20261207-1600.svg)](https://make.fun/c/best-soccer-game-20261207-1600)
[![rank](https://make.fun/badge/best-soccer-game-20261207-1600/zenganteng0987/best-soccer-game/rank.svg)](https://make.fun/c/best-soccer-game-20261207-1600)
[![reward](https://make.fun/badge/best-soccer-game-20261207-1600/zenganteng0987/best-soccer-game/reward.svg)](https://make.fun/c/best-soccer-game-20261207-1600)

A complete 7v7 soccer game under the floodlights: Harbor Reds vs Metro Blues on a fully
marked pitch with two goals, a broadcast scoreboard and clock, terraces, and a match that
runs to full time. Static files only — open `game/index.html` in a desktop browser, no network.

## How to play

- **WASD / Arrow keys** — move the highlighted player
- **Mouse** — aim passes and shots (dashed guide shows the line)
- **Click / J** — pass to the teammate nearest your aim; **Shift+click** — through pass into space
- **Hold Space / K, release** — charge a shot toward the aim ring; release in the green
  sweet spot for a true strike, overcharge into the red and it scatters or skies
- The dotted lane previews the teammate a click pass will find, and the hint bar at the
  bottom always names your next useful action
- **Shift** — sprint, limited by the stamina bar
- **L** — tackle / press, or switch to the player nearest a loose ball
- **P** — pause · **Enter** — rematch after full time
- Choose a 1, 2 or 3 minute match and Amateur / Pro / Legend difficulty on the start screen.

## Features

- Passing that glides across the grass, through passes, a dotted lane preview, and a
  third-man runner bursting beyond the ball for the through ball
- Opponents who press, screen lanes and cover goal-side; AI carriers dribble, cut back
  from wide angles, pass under pressure, and shoot
- Rising shots with height, a separating ground shadow, a motion trail, and a
  sweet-spot charge bar
- Goalkeepers in their own colours who track the ball, dive at full stretch with gloves
  leading, fingertip corner-bound shots wide, and distribute
- Throw-ins, corner kicks, goal kicks, posts, and kickoffs after every goal
- Live shots / saves / possession stats, repeated on the full-time screen
- Tiered crowd terraces, home reds and away blues, and confetti on a goal
- Synthesized WebAudio sound: kicks, whistles, post ping, crowd swell — no audio files
- Broadcast scoreboard with both teams, score, 90-minute clock, stamina and shot-power bars
- Full-time screen with the result and a rematch

## Run it

Serve locally with `node serve.ts`, then open http://localhost:8080.
Build the entry dossier with `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.
