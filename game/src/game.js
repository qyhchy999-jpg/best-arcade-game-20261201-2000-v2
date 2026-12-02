// Glowflock's state machine, scoring and collisions. One Game owns the
// lantern, the wisp field, the effects and the sound; the renderer only
// draws what this class reports, and the screenshot poses only drive this
// class's public methods — so a pose is always a real game, never a diorama.
import { FEEDBACK, RULES, SCORING } from './config.js';
import { createRng } from './random.js';
import { Lantern } from './lantern.js';
import { Wisps } from './wisps.js';
import { Effects } from './effects.js';
import { Sound } from './audio.js';
import { drawGame } from './render.js';

const BEST_KEY = 'glowflock-best';

export class Game {
  constructor(input) {
    this.input = input;
    this.sound = new Sound();
    this.lantern = new Lantern();
    this.rng = createRng((Math.random() * 0x7fffffff) | 0);
    this.wisps = new Wisps(this.rng);
    this.effects = new Effects();
    this.state = 'title';
    this.time = 0;
    this.score = 0;
    this.combo = 0;
    this.bestCombo = 0;
    this.catches = 0;
    this.goldenCaught = 0;
    this.daringCatches = 0;
    this.lives = RULES.lives;
    this.wave = 1;
    this.multiplier = 1;
    this.feverUntil = -1;
    this.invulnerableUntil = -1;
    this.shake = 0;
    this.flash = 0;
    this.best = this.loadBest();
  }

  loadBest() {
    try {
      const raw = window.localStorage.getItem(BEST_KEY);
      const n = raw === null ? 0 : Number(raw);
      return Number.isFinite(n) && n > 0 ? Math.floor(n) : 0;
    } catch {
      return 0;
    }
  }

  saveBest() {
    try {
      window.localStorage.setItem(BEST_KEY, String(this.best));
    } catch {
      // A host that forbids storage still plays fine.
    }
  }

  // A fresh run. `seed` is only used by the screenshot poses; the live game
  // reseeds from Math.random so no two runs share a sky.
  reset(seed = null) {
    this.rng = createRng(seed ?? ((Math.random() * 0x7fffffff) | 0));
    this.wisps.reset(this.rng);
    this.effects.reset();
    this.lantern.reset();
    this.state = 'playing';
    this.time = 0;
    this.score = 0;
    this.combo = 0;
    this.bestCombo = 0;
    this.catches = 0;
    this.goldenCaught = 0;
    this.daringCatches = 0;
    this.lives = RULES.lives;
    this.wave = 1;
    this.multiplier = 1;
    this.feverUntil = -1;
    this.invulnerableUntil = -1;
    this.shake = 0;
    this.flash = 0;
  }

  start() {
    this.sound.unlock();
    this.sound.click();
    this.reset();
  }

  togglePause() {
    if (this.state === 'playing') this.state = 'paused';
    else if (this.state === 'paused') this.state = 'playing';
  }

  get feverActive() {
    return this.time < this.feverUntil;
  }

  // Fever pays a flat x2; otherwise the combo climbs one step every 5
  // catches, up to x4. The display reads this, never a stale stored value.
  currentMultiplier() {
    if (this.feverActive) return SCORING.feverMultiplier;
    return Math.min(SCORING.maxMultiplier, 1 + Math.floor(this.combo / SCORING.comboStep));
  }

  step(dt) {
    const clamped = Math.max(0, Math.min(dt, 0.05));
    if (this.state === 'playing') {
      this.time += clamped;
      this.multiplier = this.currentMultiplier();
      this.lantern.update(clamped, this.input);
      this.wisps.update(clamped, this.wave, this.lantern, true);
      this.resolveCollisions();
      this.resolveMisses();
      this.effects.update(clamped);
      this.shake = Math.max(0, this.shake - clamped);
      this.flash = Math.max(0, this.flash - clamped);
    } else if (this.state === 'title') {
      // The title screen keeps a slow drift of wisps behind the menu.
      this.time += clamped;
      this.wisps.update(clamped, 1, null, true);
      this.effects.update(clamped);
    } else if (this.state === 'over') {
      this.effects.update(clamped);
      this.shake = Math.max(0, this.shake - clamped);
      this.flash = Math.max(0, this.flash - clamped);
    }
  }

  resolveCollisions() {
    for (const wisp of this.wisps.list) {
      if (wisp.dead) continue;
      const dx = wisp.x - this.lantern.x;
      const dy = wisp.y - this.lantern.y;
      const reach = this.lantern.catchRadius + wisp.radius;
      if (dx * dx + dy * dy > reach * reach) continue;
      if (wisp.kind === 'gloom') this.hitGloom(wisp);
      else this.catchWisp(wisp);
      // A hit can end the run mid-frame: nothing else scores after death.
      if (this.state === 'over') break;
    }
    this.wisps.list = this.wisps.list.filter((w) => !w.dead);
  }

  catchWisp(wisp) {
    wisp.dead = true;
    const mult = this.currentMultiplier();
    let points;
    let label;
    if (wisp.kind === 'gold') {
      points = SCORING.goldPoints * mult;
      label = `+${points}`;
      this.goldenCaught++;
      this.feverUntil = this.time + SCORING.feverSeconds;
      this.multiplier = this.currentMultiplier();
      this.sound.goldChime();
    } else {
      points = SCORING.glowPoints * mult;
      label = `+${points}`;
      this.sound.catchNote(this.combo);
    }
    // DARING: a catch low on the field pays a flat bonus on top — the risk
    // is letting the wisp fall that far in the first place.
    if (wisp.y > SCORING.daringY) {
      points += SCORING.daringBonus;
      this.daringCatches++;
      label = `DARING +${points}`;
    }
    this.score += points;
    this.combo++;
    this.bestCombo = Math.max(this.bestCombo, this.combo);
    this.catches++;
    const nextWave = 1 + Math.floor(this.catches / SCORING.catchesPerWave);
    if (nextWave > this.wave) {
      this.wave = nextWave;
      this.sound.waveUp();
      this.effects.addFloatText(this.lantern.x, this.lantern.y - 70, `WAVE ${this.wave}`, '#9be8ff');
    }
    this.effects.burst(wisp.x, wisp.y, wisp.kind);
    this.effects.addFloatText(wisp.x, wisp.y - 14, label);
  }

  hitGloom(wisp) {
    // A gloom the lantern touches always vanishes — even inside the
    // invulnerability window — so one bad moment cannot cost two lives.
    wisp.dead = true;
    if (this.time < this.invulnerableUntil) return;
    this.lives--;
    this.combo = 0;
    this.invulnerableUntil = this.time + RULES.invulnerableSeconds;
    this.shake = FEEDBACK.shakeSeconds;
    this.flash = FEEDBACK.flashSeconds;
    this.effects.hitBurst(this.lantern.x, this.lantern.y);
    this.sound.hitThud();
    if (this.lives <= 0) this.endGame();
  }

  resolveMisses() {
    for (const wisp of this.wisps.list) {
      if (wisp.dead) continue;
      if (wisp.y < RULES.missLineY) continue;
      wisp.dead = true;
      // A glow or gold wisp that reaches the bottom line breaks the combo.
      if (wisp.kind !== 'gloom') this.combo = 0;
    }
    this.wisps.list = this.wisps.list.filter((w) => !w.dead);
  }

  endGame() {
    this.state = 'over';
    if (this.score > this.best) {
      this.best = this.score;
      this.saveBest();
    }
    this.sound.gameOver();
  }

  render(ctx) {
    drawGame(ctx, this);
  }

  // Plain snapshot for the playtest probes (and the pose diagnostics).
  snapshot() {
    return {
      state: this.state,
      score: this.score,
      lives: this.lives,
      wave: this.wave,
      combo: this.combo,
      bestCombo: this.bestCombo,
      multiplier: this.multiplier,
      feverActive: this.feverActive,
      feverUntil: this.feverUntil,
      time: this.time,
      catches: this.catches,
      goldenCaught: this.goldenCaught,
      daringCatches: this.daringCatches,
      best: this.best,
      shake: this.shake,
      flash: this.flash,
      particles: this.effects.particles.length,
      floatTexts: this.effects.floatTexts.length,
      wisps: this.wisps.list.map((w) => ({ kind: w.kind, x: w.x, y: w.y })),
    };
  }
}
