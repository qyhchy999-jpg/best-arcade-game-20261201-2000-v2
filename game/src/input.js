// Keyboard and mouse input for Glowflock. The game owns what each key means;
// this module only reports what the player did, in canvas coordinates.
//
// Pointer position is converted from the page into the 1280x720 stage, so the
// lantern follows the mouse exactly even when the canvas is scaled by CSS.
import { STAGE } from './config.js';

export class Input {
  constructor(canvas) {
    this.canvas = canvas;
    this.pointer = { x: STAGE.width / 2, y: 480, active: false };
    this.keys = new Set();
    // Handlers the game installs: onAction('pause' | 'mute' | 'restart' | 'confirm').
    this.onAction = null;
    this._bind();
  }

  _toStage(event) {
    const rect = this.canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * STAGE.width,
      y: ((event.clientY - rect.top) / rect.height) * STAGE.height,
    };
  }

  _bind() {
    this.canvas.addEventListener('mousemove', (event) => {
      const p = this._toStage(event);
      this.pointer.x = p.x;
      this.pointer.y = p.y;
      this.pointer.active = true;
    });
    this.canvas.addEventListener('mousedown', (event) => {
      const p = this._toStage(event);
      this.pointer.x = p.x;
      this.pointer.y = p.y;
      this.pointer.active = true;
      if (this.onAction) this.onAction('confirm');
    });
    window.addEventListener('keydown', (event) => {
      const key = event.key.toLowerCase();
      if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(key)) {
        event.preventDefault();
      }
      if (event.repeat) return;
      this.keys.add(key);
      if (!this.onAction) return;
      if (key === 'p' || key === 'escape') this.onAction('pause');
      else if (key === 'm') this.onAction('mute');
      else if (key === 'r' || key === 'enter' || key === ' ') this.onAction('restart');
    });
    window.addEventListener('keyup', (event) => {
      this.keys.delete(event.key.toLowerCase());
    });
    window.addEventListener('blur', () => this.keys.clear());
  }

  // Held-direction vector for keyboard steering: -1, 0 or 1 on each axis.
  moveVector() {
    let x = 0;
    let y = 0;
    if (this.keys.has('arrowleft') || this.keys.has('a')) x -= 1;
    if (this.keys.has('arrowright') || this.keys.has('d')) x += 1;
    if (this.keys.has('arrowup') || this.keys.has('w')) y -= 1;
    if (this.keys.has('arrowdown') || this.keys.has('s')) y += 1;
    return { x, y };
  }
}
