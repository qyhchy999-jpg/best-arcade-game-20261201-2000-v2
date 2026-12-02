# Glowflock — catch the glowing wisps

[![make.fun](https://make.fun/badge/best-arcade-game-20261201-2000.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![rank](https://make.fun/badge/best-arcade-game-20261201-2000/qyhchy999-jpg/best-arcade-game-20261201-2000-v2/rank.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)
[![reward](https://make.fun/badge/best-arcade-game-20261201-2000/qyhchy999-jpg/best-arcade-game-20261201-2000-v2/reward.svg)](https://make.fun/bounty/best-arcade-game-20261201-2000)

[Best arcade game bounty — $100, 50 paid places](https://make.fun/bounty/best-arcade-game-20261201-2000)

Glowflock is an original arcade game: steer a paper lantern through a night
field, catch the glowing wisps as they fall, and keep clear of the gloom.
One rule learned in ten seconds, a hundred rounds to master.

## How to play

- **Move** the lantern with your mouse, arrow keys, or WASD.
- **Catch glow wisps** for +10. **Catch gold wisps** for +50 — and 8 seconds of
  **FEVER x2**, where every catch scores double.
- **Dodge the glooms.** Touching one costs a life — you have 3. A gloom is
  bigger than a glow wisp, purple, and it has eyes.
- **DARING:** catch a wisp low on the field (below the middle, y > 520) and
  earn +10 extra. The risk is real: a wisp you let fall that far is one
  heartbeat from the bottom line, and any glow wisp that reaches the line
  breaks your combo.
- **Gloom escape:** a gloom only flees the lantern when it gets close (within
  90 px), drifting sideways at 40 px/s — and it falls 1.25× faster than a
  glow wisp, so a gloom aimed at a parked lantern still arrives.
- **Combo:** every 5 catches in a row raises the multiplier one step, up to
  x4. Every 12 catches raises the wave: faster falls, faster spawns, more
  glooms (10% on wave 1, +3 points a wave, capped at 30%).
- **P** pauses, **M** mutes, **R** (or a click) restarts instantly after game
  over. Your best score is kept on this browser.

## Run it

```sh
node serve.ts        # then open http://localhost:8080
```

No build step, no dependencies, no network requests: the game is static
files under `game/` (plain ES modules on a Canvas), all art is drawn in
code and all sound is synthesized with WebAudio. Screenshots live in
`screenshots/` — the first by name is the cover — and `main.ts` hands the
entry in by copying `game/` and `screenshots/` and writing `dossier.json`:

```sh
mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
```

## Files

- `game/index.html` — the page; `game/src/` holds one module per job:
  `config.js` (tuning), `random.js` (seeded RNG), `input.js` (keyboard and
  mouse), `lantern.js` (movement), `wisps.js` (spawning, falling, fleeing),
  `effects.js` (particle bursts and floating score text), `render.js` (all
  drawing), `game.js` (state machine, scoring, collisions), `shots.js`
  (deterministic screenshot poses), `audio.js` (synthesized sound),
  `main.js` (boot and frame loop).
- `main.ts` — the hand-in program; `serve.ts` — the local static server;
  `shots.json` — the four screenshot poses; `vendor/makefun-game.ts` — the
  kit's dossier library, unchanged.

## License

MIT — see [LICENSE](LICENSE).
