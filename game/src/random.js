// Seeded randomness for Glowflock. The live game seeds from Math.random;
// the screenshot poses seed from a fixed number so a pose renders the same
// sky every time it is taken.

export function createRng(seed) {
  // mulberry32: small, fast, and good enough for spawn patterns.
  let state = seed >>> 0;
  return function next() {
    state |= 0;
    state = (state + 0x6d2b79f5) | 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export function range(rng, min, max) {
  return min + rng() * (max - min);
}
