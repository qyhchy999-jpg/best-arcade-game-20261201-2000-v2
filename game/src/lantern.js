// The paper lantern the player steers. It follows the pointer with a
// frame-rate-independent ease, so it feels identical at 60 Hz and 144 Hz,
// and the arrow keys / WASD steer it directly when the mouse stays still.
import { LANTERN, STAGE } from './config.js';

export class Lantern {
  constructor() {
    this.x = STAGE.width / 2;
    this.y = 480;
    this.radius = LANTERN.radius;
    this.catchRadius = LANTERN.catchRadius;
    // A gentle bob so the lantern reads as floating, not pasted on.
    this.bobPhase = 0;
  }

  reset() {
    this.x = STAGE.width / 2;
    this.y = 480;
  }

  // dt is seconds since the last frame. The ease factor k = 1 - exp(-20*dt)
  // makes the follow speed independent of frame rate: at 60 fps each frame
  // closes ~28% of the gap, at 30 fps ~49%, and the lantern lands on the
  // pointer in the same wall-clock time either way.
  update(dt, input) {
    this.bobPhase += dt * 2.2;
    const pointer = input.pointer;
    if (pointer.active) {
      const k = 1 - Math.exp(-20 * dt);
      this.x += (pointer.x - this.x) * k;
      this.y += (pointer.y - this.y) * k;
    }
    const move = input.moveVector();
    if (move.x !== 0 || move.y !== 0) {
      const length = Math.hypot(move.x, move.y) || 1;
      this.x += (move.x / length) * LANTERN.keySpeed * dt;
      this.y += (move.y / length) * LANTERN.keySpeed * dt;
      // Steering by keys takes over from the pointer while keys are held.
      pointer.x = this.x;
      pointer.y = this.y;
    }
    this.x = Math.max(this.radius, Math.min(STAGE.width - this.radius, this.x));
    this.y = Math.max(LANTERN.minY, Math.min(LANTERN.maxY, this.y));
  }

  // The bob offset the renderer adds to the drawn lantern (not to collisions).
  bobOffset() {
    return Math.sin(this.bobPhase) * 3;
  }
}
