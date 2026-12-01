# Orbit Rush

[![Make the best arcade game](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![Rank](https://make.fun/badge/best-arcade-game-20261201-2000/skwanz001/makefun-arcade-game/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![Reward](https://make.fun/badge/best-arcade-game-20261201-2000/skwanz001/makefun-arcade-game/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

**Orbit Rush** — ride the rings around a dying star. You are a spark in
orbit. **Hold** mouse or SPACE to dive toward the star, **release** to
drift back out. Catch stardust, dodge the rocks. Closer orbits pay up to
**x5** — and the belt gets thicker every wave.

One rule, learned in ten seconds, spent a hundred rounds mastering:
dive for the rich inner rings or play it safe outside. Chain stardust
pickups into combos, graze rocks for near-miss bonuses, and mind your
three sparks — a rock impact costs one, and the game always tells you
exactly what killed you.

## Play

Open `game/index.html` in a desktop browser (or `node serve.ts` and open
http://localhost:8080). No build step, no network requests: every file
the game loads lives under `game/`.

- **Hold mouse / SPACE / ↓** — dive inward (faster orbit, up to x5 points)
- **Release** — drift outward
- **P** pause · **R** instant restart · **M** mute

## Layout

- `game/index.html` — the page, canvas only, no DOM HUD
- `game/src/config.js` — every tuning number and the palette
- `game/src/random.js` — seeded RNG for reproducible scenes
- `game/src/audio.js` — synthesized WebAudio SFX and drone, no audio files
- `game/src/input.js` — keyboard + mouse, edge-triggered keys
- `game/src/entities.js` — the spark, asteroids, stardust, particles
- `game/src/waves.js` — the wave director and difficulty curve
- `game/src/render.js` — every pixel: star, orbits, HUD, screens
- `game/src/game.js` — state machine, scoring, collisions
- `game/src/main.js` — boot, frame loop, `?shot=` screenshot modes
- `main.ts` — the make.fun entry program (Node 22, stdlib only)
- `vendor/makefun-game.ts` — the kit's dossier library, unchanged

Screenshots in `screenshots/` are real renders of the game's own code in
headless Chrome (1280×800): `1-play.jpg` is the cover.

## Entry

Built for the make.fun bounty [Make the best arcade game](https://make.fun/bounty/best-arcade-game-20261201-2000).
`main.ts` copies `game/` and `screenshots/` to `/output` and writes
`/output/dossier.json` with `buildDossier` from `vendor/makefun-game.ts`.
