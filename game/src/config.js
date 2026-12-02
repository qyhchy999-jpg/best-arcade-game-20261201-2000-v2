// Glowflock tuning — every number the designer reaches for lives in this one file,
// so a balance pass never has to hunt through the game logic.
//
// The field is a fixed 1280x720 stage. Wisps fall from the top; the lantern
// catches glow wisps, grabs gold ones for fever, and must not touch a gloom.
export const STAGE = {
  width: 1280,
  height: 720,
};

export const LANTERN = {
  // Body radius of the paper lantern.
  radius: 26,
  // Catch distance: lantern edge plus a wisp's glow, generous on purpose —
  // the game is about positioning, not pixel-perfect touches.
  catchRadius: 46,
  // Warm halo the lantern casts on the night field.
  lightRadius: 130,
  // Keyboard speed in pixels per second.
  keySpeed: 540,
  // Lowest / highest the lantern may travel (kept off the HUD strip).
  minY: 120,
  maxY: 690,
};

export const SPAWN = {
  // Wave 1: a fresh wisp every 0.85 s. Each wave shaves a little off, down to a floor.
  baseInterval: 0.85,
  intervalStep: 0.07,
  minInterval: 0.35,
  // Wave 1 fall speed. Slow enough to read, fast enough that the field never feels empty.
  baseFallSpeed: 96,
  fallStep: 14,
  // Gloom share of spawns: 10% on wave 1, +3 points a wave, capped at 30%.
  gloomBase: 0.1,
  gloomStep: 0.03,
  gloomMax: 0.3,
  // Gold wisps are rare by design — fever is a treat, not the economy.
  goldChance: 0.06,
};

export const WISP = {
  glowRadius: 9,
  goldRadius: 11,
  // Glooms read as the threat at a glance: bigger than a glow wisp, with eyes.
  gloomRadius: 12,
  eyeRadius: 2.2,
  eyeStroke: 2,
  // A gloom drifts sideways a little as it falls; the sway is what makes
  // its path readable instead of a straight plumb line.
  swayAmp: 26,
  swayFreq: 1.6,
  // Glooms fall faster than glow wisps, or a parked lantern would never be caught.
  gloomFallFactor: 1.25,
  // A gloom only flees when the lantern is close: close enough to threaten it,
  // far enough that a wisp aimed straight at the lantern cannot dodge away.
  fleeRadius: 90,
  fleeSpeed: 40,
};

export const SCORING = {
  glowPoints: 10,
  goldPoints: 50,
  // DARING: catching a wisp low (near the bottom line) pays a flat bonus —
  // the risk is that a wisp you let drop that far breaks your combo.
  daringBonus: 10,
  daringY: 520,
  // Every 5 catches in a row the multiplier climbs one step, up to x4.
  comboStep: 5,
  maxMultiplier: 4,
  // A gold wisp lights 8 seconds of fever at a flat x2 multiplier.
  feverSeconds: 8,
  feverMultiplier: 2,
  // Every 12 catches the wave rises: faster falls, faster spawns, more glooms.
  catchesPerWave: 12,
};

export const RULES = {
  lives: 3,
  // After a hit the lantern is briefly untouchable, so one bad moment
  // cannot cost two lives in the same frame.
  invulnerableSeconds: 1.5,
  // The line a missed glow wisp crosses to break the combo.
  missLineY: 700,
};

export const FEEDBACK = {
  // Catch burst: one particle per point of the catch, roughly.
  catchParticles: 10,
  hitParticles: 14,
  // Hit shake and red flash both start at 0.35 and decay to zero.
  shakeSeconds: 0.35,
  flashSeconds: 0.35,
  floatRiseSpeed: 46,
  floatLife: 0.9,
};
