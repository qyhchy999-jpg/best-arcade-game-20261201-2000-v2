// Glowflock boot: wire the canvas, the input and the game together, run the
// frame loop, and — when the page is opened with ?shot= — render one
// deterministic pose instead of starting the live loop.
import { Game } from './game.js';
import { Input } from './input.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const input = new Input(canvas);
const game = new Game(input);

input.onAction = (action) => {
  if (action === 'pause') game.togglePause();
  else if (action === 'mute') game.sound.toggleMute();
  else if (action === 'confirm' || action === 'restart') {
    if (game.state === 'title' || game.state === 'over') game.start();
  }
};

// First gesture unlocks audio (browsers block sound until the player acts).
window.addEventListener('pointerdown', () => game.sound.unlock(), { once: true });
window.addEventListener('keydown', () => game.sound.unlock(), { once: true });

// Test and pose hooks: the playtest reads state through this, never by
// reaching into module internals.
window.__glowflock = {
  game,
  get lantern() {
    return game.lantern;
  },
  get field() {
    return game.wisps;
  },
  snapshot() {
    const snap = game.snapshot();
    snap.lantern = { x: game.lantern.x, y: game.lantern.y };
    return snap;
  },
};

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');
if (shot) {
  // A screenshot pose: one deterministic render, then stop. The pose code
  // drives the real game loop, so the picture is the game, not a mock-up.
  applyShot(game, shot, params);
  game.render(ctx);
  window.__shotReady = true;
} else {
  let last = performance.now();
  const frame = (now) => {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    game.step(dt);
    game.render(ctx);
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
