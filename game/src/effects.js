// Catch feedback: particle bursts and floating score text. Every catch, hit
// and daring grab leaves something visible on the field, so the score is
// never just a number changing in the corner.
import { FEEDBACK } from './config.js';

const BURST_COLORS = {
  glow: ['#ffd76a', '#fff3c4', '#ffb347'],
  gold: ['#ffe27a', '#fffbe0', '#ffbf00'],
  gloom: ['#c084fc', '#a855f7', '#e9d5ff'],
};

export class Effects {
  constructor() {
    this.particles = [];
    this.floatTexts = [];
  }

  reset() {
    this.particles = [];
    this.floatTexts = [];
  }

  burst(x, y, kind, count = FEEDBACK.catchParticles) {
    const colors = BURST_COLORS[kind] || BURST_COLORS.glow;
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 60 + Math.random() * 160;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        life: 0.55 + Math.random() * 0.3,
        maxLife: 0.85,
        size: 2 + Math.random() * 3.5,
        color: colors[i % colors.length],
      });
    }
  }

  // The hit burst is purple and bigger: the player must see why a life went.
  hitBurst(x, y) {
    this.burst(x, y, 'gloom', FEEDBACK.hitParticles);
  }

  addFloatText(x, y, text, color = '#ffe9a8') {
    this.floatTexts.push({
      x,
      y,
      text,
      color,
      life: FEEDBACK.floatLife,
      maxLife: FEEDBACK.floatLife,
    });
  }

  update(dt) {
    for (const p of this.particles) {
      p.life -= dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 260 * dt;
      p.vx *= 1 - 1.6 * dt;
    }
    this.particles = this.particles.filter((p) => p.life > 0);
    for (const t of this.floatTexts) {
      t.life -= dt;
      t.y -= FEEDBACK.floatRiseSpeed * dt;
    }
    this.floatTexts = this.floatTexts.filter((t) => t.life > 0);
  }
}
