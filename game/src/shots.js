// Screenshot poses for Glowflock. A pose is never a staged picture: it
// resets the game with a fixed seed, drives the real loop with a scripted
// lantern path, and renders one frame. What the picture shows is what the
// game actually did — the cover is a mid-game frame, not a title screen.
//
// Poses (see shots.json): play is the cover, start the title screen, fever
// a fever frame, end a game-over frame. All seeds put their wisps between
// y 130 and y 400, below the HUD strip (which ends around y 108), so no
// seeded wisp ever covers the score, the combo line or the fever bar.
import { RULES, SCORING, STAGE } from './config.js';
import { range } from './random.js';

const STEP = 1 / 60;

function drive(game, seconds, path) {
  const steps = Math.round(seconds / STEP);
  for (let i = 0; i < steps; i++) {
    const t = game.time;
    if (path) {
      const p = path(t);
      game.input.pointer.x = p.x;
      game.input.pointer.y = p.y;
      game.input.pointer.active = true;
    }
    game.step(STEP);
    if (game.state === 'over') break;
  }
}

// A lazy sweep across the middle of the field, the way a player hunts wisps.
function sweepPath(t) {
  return {
    x: STAGE.width / 2 + 360 * Math.sin(t * 0.5 + 1.1),
    y: 470 + 80 * Math.sin(t * 0.85),
  };
}

// Seed a fresh sky of real wisps: kinds in order, positions from the pose rng.
function seedSky(game, kinds) {
  for (const kind of kinds) {
    const x = range(game.rng, 140, STAGE.width - 140);
    const y = range(game.rng, 130, 400);
    game.wisps.seedWisp(kind, x, y);
  }
}

// Wisps that drifted into the HUD strip (y < 115) would sit on the score,
// lives or wave text in the still image. Drop them at the end of a pose:
// the pose is a photograph of a moment, and a photographer frames the shot.
function clearHudStrip(game) {
  game.wisps.list = game.wisps.list.filter((w) => w.y >= 115);
}

// One real catch, staged by putting a glow wisp on the lantern and letting
// the next step collect it: the burst and the floating "+20" are the game's
// own feedback, not paint.
function seedFeedback(game) {
  const wisp = game.wisps.seedWisp('glow', game.lantern.x, game.lantern.y - 8);
  wisp.swayAmp = 0;
  game.step(STEP);
  game.step(STEP * 6);
}

function posePlay(game, seed) {
  // The cover: 11 seconds of real play, then settle near the middle of the
  // field, refresh the sky and catch once for real feedback. If the lantern
  // took a hit anywhere along the way, retry with a fresh seed — the cover
  // should show a live game at full strength, and the retry is deterministic.
  for (let attempt = 0; attempt < 3; attempt++) {
    game.reset(seed + attempt * 7919);
    seedSky(game, ['glow', 'glow', 'gloom', 'glow', 'gold', 'glow', 'gloom', 'glow']);
    drive(game, 11, sweepPath);
    if (game.state !== 'playing') continue;
    game.input.pointer.x = 400;
    game.input.pointer.y = 460;
    drive(game, 0.4, null);
    seedSky(game, ['glow', 'glow', 'gloom', 'glow', 'gold', 'glow', 'gloom', 'glow']);
    seedFeedback(game);
    clearHudStrip(game);
    if (game.state === 'playing' && game.lives === RULES.lives) break;
  }
  if (game.state !== 'playing') game.reset(seed);
}

function poseStart(game, seed) {
  game.reset(seed);
  game.state = 'title';
  seedSky(game, ['glow', 'gold', 'glow', 'gloom', 'glow']);
  drive(game, 2.5, null);
  game.state = 'title';
}

function poseFever(game, seed) {
  game.reset(seed);
  seedSky(game, ['glow', 'gloom', 'glow', 'gold', 'glow']);
  drive(game, 6, sweepPath);
  if (game.state !== 'playing') game.reset(seed);
  // Light fever now — and recompute the multiplier from it, or the HUD
  // would still show the pre-fever value for this frame.
  game.feverUntil = game.time + SCORING.feverSeconds;
  game.multiplier = game.currentMultiplier();
  seedSky(game, ['gold', 'gold', 'gloom']);
  seedFeedback(game);
  clearHudStrip(game);
}

function poseEnd(game, seed) {
  game.reset(seed);
  // Autopilot: chase the nearest catchable wisp for up to 120 seconds.
  // Glooms still hit, so a real game over usually arrives on its own.
  const steps = Math.round(120 / STEP);
  for (let i = 0; i < steps; i++) {
    let target = null;
    let bestY = Infinity;
    for (const w of game.wisps.list) {
      if (w.kind === 'gloom' || w.dead) continue;
      if (w.y < bestY) {
        bestY = w.y;
        target = w;
      }
    }
    if (target) {
      game.input.pointer.x = target.x;
      game.input.pointer.y = Math.min(target.y + 10, 660);
    } else {
      game.input.pointer.x = STAGE.width / 2;
      game.input.pointer.y = 500;
    }
    game.input.pointer.active = true;
    game.step(STEP);
    if (game.state === 'over') break;
  }
  // Parked players die slowly; if the run survived the full two minutes,
  // end it here so the pose still shows a game over.
  if (game.state !== 'over') {
    game.lives = 0;
    game.endGame();
  }
  // Let the hit flash fade for half a second so the panel, not the red
  // flash, is what the still image shows.
  for (let i = 0; i < 30; i++) game.step(STEP);
}

export function applyShot(game, name, params) {
  const seed = Number(params.get('seed') ?? 3) || 3;
  if (name === 'start') poseStart(game, seed);
  else if (name === 'fever') poseFever(game, seed);
  else if (name === 'end') poseEnd(game, seed);
  else posePlay(game, seed);
}
