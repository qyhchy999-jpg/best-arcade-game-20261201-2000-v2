// The falling wisps: glow wisps to catch, gold wisps that light fever,
// and glooms — the purple threat. One field owns spawning, falling and the
// gloom's near-range flee, so the game loop only asks it to step and to
// hand over what the lantern touched.
import { SPAWN, STAGE, WISP } from './config.js';
import { range } from './random.js';

export class Wisp {
  constructor(kind, x, y, speed, rng = Math.random) {
    this.kind = kind; // 'glow' | 'gold' | 'gloom'
    this.x = x;
    // The sway is computed from baseX every frame; anything that moves a wisp
    // sideways (the gloom flee) must move baseX, never x directly.
    this.baseX = x;
    this.y = y;
    this.speed = speed;
    this.swayAmp = kind === 'gloom' ? WISP.swayAmp * 0.6 : WISP.swayAmp;
    this.swayFreq = range(rng, 1.1, 2.1);
    this.phase = range(rng, 0, Math.PI * 2);
    this.radius =
      kind === 'gloom' ? WISP.gloomRadius : kind === 'gold' ? WISP.goldRadius : WISP.glowRadius;
    this.age = 0;
    this.dead = false;
  }

  update(dt, lantern) {
    this.age += dt;
    const fall = this.kind === 'gloom' ? this.speed * WISP.gloomFallFactor : this.speed;
    this.y += fall * dt;
    if (this.kind === 'gloom' && lantern) {
      // Glooms shy away from the lantern — but only when it is close.
      // A gloom falling straight at a parked lantern never gets the chance
      // to dodge: at 40 px/s it cannot clear the catch radius in time.
      const dx = this.x - lantern.x;
      const dy = this.y - lantern.y;
      const dist = Math.hypot(dx, dy);
      if (dist < WISP.fleeRadius && dist > 0.01) {
        this.baseX += (dx / dist) * WISP.fleeSpeed * dt;
        this.baseX = Math.max(20, Math.min(STAGE.width - 20, this.baseX));
      }
    }
    this.x = this.baseX + Math.sin(this.age * this.swayFreq + this.phase) * this.swayAmp;
  }
}

export class Wisps {
  constructor(rng) {
    this.rng = rng;
    this.list = [];
    this.spawnTimer = 0.4;
  }

  reset(rng) {
    this.rng = rng;
    this.list = [];
    this.spawnTimer = 0.4;
  }

  fallSpeed(wave) {
    return SPAWN.baseFallSpeed + (wave - 1) * SPAWN.fallStep;
  }

  spawnInterval(wave) {
    return Math.max(SPAWN.minInterval, SPAWN.baseInterval - (wave - 1) * SPAWN.intervalStep);
  }

  gloomShare(wave) {
    return Math.min(SPAWN.gloomMax, SPAWN.gloomBase + (wave - 1) * SPAWN.gloomStep);
  }

  pickKind(wave) {
    const roll = this.rng();
    if (roll < this.gloomShare(wave)) return 'gloom';
    if (roll < this.gloomShare(wave) + SPAWN.goldChance) return 'gold';
    return 'glow';
  }

  spawnOne(wave, y = -20) {
    const kind = this.pickKind(wave);
    const x = range(this.rng, 40, STAGE.width - 40);
    const speed = this.fallSpeed(wave) * range(this.rng, 0.92, 1.1);
    const wisp = new Wisp(kind, x, y, speed, this.rng);
    this.list.push(wisp);
    return wisp;
  }

  // Poses seed real wisps at chosen spots (never painted on afterwards).
  seedWisp(kind, x, y, speed = null) {
    const wisp = new Wisp(kind, x, y, speed ?? this.fallSpeed(1), this.rng);
    wisp.swayAmp = 0;
    this.list.push(wisp);
    return wisp;
  }

  update(dt, wave, lantern, spawning) {
    if (spawning) {
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0) {
        this.spawnOne(wave);
        this.spawnTimer = this.spawnInterval(wave) * range(this.rng, 0.85, 1.15);
      }
    }
    for (const wisp of this.list) wisp.update(dt, lantern);
    this.list = this.list.filter((w) => !w.dead && w.y < STAGE.height + 40);
  }

  count(kind) {
    let n = 0;
    for (const w of this.list) if (w.kind === kind) n++;
    return n;
  }
}
