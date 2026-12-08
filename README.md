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
- **Hold Space / K, release** — charge a shot; longer charge means more power and more height
- **Shift** — sprint, limited by the stamina bar
- **L** — tackle / press, or switch to the player nearest a loose ball
- **P** — pause · **Enter** — rematch after full time
- Choose a 1, 2 or 3 minute match and Amateur / Pro / Legend difficulty on the start screen.

## Features

- Passing that glides across the grass, through passes, and teammates who shape passing lanes
- Opponents who press the ball and screen lanes; AI carriers dribble, pass under pressure, and shoot
- Rising shots with height, a separating ground shadow, and a motion trail
- Goalkeepers who track the ball, dive at full stretch, parry shots wide, and distribute
- Throw-ins, corner kicks, goal kicks, posts, and kickoffs after every goal
- Crowd terraces and confetti that erupt when the ball crosses the line
- Synthesized WebAudio sound: kicks, whistles, post ping, crowd swell — no audio files
- Broadcast scoreboard with both teams, score, 90-minute clock, stamina and shot-power bars
- Full-time screen with the result and a rematch

## Run it

Serve locally with `node serve.ts`, then open http://localhost:8080.
Build the entry dossier with `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.
