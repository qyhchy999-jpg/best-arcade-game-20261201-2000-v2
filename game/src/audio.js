// Synthesized sound for Glowflock — every note is built with WebAudio, so the
// game ships no audio files and makes no network request. The audio context is
// created lazily on the first user gesture (browsers block sound before that),
// and every call is guarded: a page that forbids audio must never break the game.
export class Sound {
  constructor() {
    this.ctx = null;
    this.muted = false;
  }

  unlock() {
    if (this.ctx) {
      if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
      return;
    }
    try {
      const Ctor = window.AudioContext || window.webkitAudioContext;
      if (!Ctor) return;
      this.ctx = new Ctor();
    } catch {
      this.ctx = null;
    }
  }

  toggleMute() {
    this.muted = !this.muted;
    return this.muted;
  }

  _tone(freq, dur, type, gain, when = 0) {
    if (this.muted || !this.ctx) return;
    try {
      const start = this.ctx.currentTime + when;
      const osc = this.ctx.createOscillator();
      const amp = this.ctx.createGain();
      osc.type = type;
      osc.frequency.value = freq;
      amp.gain.setValueAtTime(0, start);
      amp.gain.linearRampToValueAtTime(gain, start + 0.012);
      amp.gain.exponentialRampToValueAtTime(0.0001, start + dur);
      osc.connect(amp).connect(this.ctx.destination);
      osc.start(start);
      osc.stop(start + dur + 0.05);
    } catch {
      // Sound is garnish; never let it interrupt play.
    }
  }

  // A catch blips higher the longer the combo runs — the pitch is the reward.
  catchNote(combo) {
    const step = Math.min(combo, 12);
    this._tone(520 * Math.pow(1.0595, step), 0.14, 'sine', 0.16);
  }

  goldChime() {
    this._tone(880, 0.16, 'sine', 0.18);
    this._tone(1318, 0.22, 'sine', 0.14, 0.07);
    this._tone(1760, 0.26, 'sine', 0.1, 0.14);
  }

  hitThud() {
    this._tone(110, 0.3, 'sawtooth', 0.22);
    this._tone(70, 0.34, 'triangle', 0.2, 0.02);
  }

  waveUp() {
    this._tone(660, 0.12, 'triangle', 0.14);
    this._tone(880, 0.12, 'triangle', 0.14, 0.09);
    this._tone(990, 0.2, 'triangle', 0.14, 0.18);
  }

  gameOver() {
    this._tone(392, 0.25, 'triangle', 0.16);
    this._tone(311, 0.25, 'triangle', 0.16, 0.22);
    this._tone(233, 0.5, 'triangle', 0.16, 0.44);
  }

  click() {
    this._tone(700, 0.06, 'sine', 0.1);
  }
}
