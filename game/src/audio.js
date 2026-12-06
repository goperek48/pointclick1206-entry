// audio.js — tiny WebAudio sound effects, no audio files needed.
export const AudioFX = {
  ctx: null,
  muted: false,
  ensure() {
    if (!this.ctx) {
      try { this.ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { /* no audio */ }
    }
    if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume();
  },
  tone(freq, dur, type = 'sine', gain = 0.08, when = 0) {
    if (this.muted || !this.ctx) return;
    const t = this.ctx.currentTime + when;
    const o = this.ctx.createOscillator();
    const g = this.ctx.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    g.gain.setValueAtTime(gain, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.ctx.destination);
    o.start(t); o.stop(t + dur + 0.02);
  },
  click() { this.ensure(); this.tone(660, 0.07, 'triangle', 0.05); },
  pickup() { this.ensure(); this.tone(523, 0.1, 'sine', 0.07); this.tone(784, 0.16, 'sine', 0.07, 0.08); },
  unlock() {
    this.ensure();
    this.tone(180, 0.12, 'square', 0.05); this.tone(120, 0.2, 'square', 0.06, 0.1);
    this.tone(880, 0.25, 'sine', 0.05, 0.22);
  },
  denied() { this.ensure(); this.tone(160, 0.18, 'sawtooth', 0.04); },
  thunder() {
    if (this.muted || !this.ctx) return;
    const dur = 1.4, sr = this.ctx.sampleRate;
    const buf = this.ctx.createBuffer(1, sr * dur, sr);
    const data = buf.getChannelData(0);
    for (let i = 0; i < data.length; i++) data[i] = (Math.random() * 2 - 1) * (1 - i / data.length) * 0.5;
    const src = this.ctx.createBufferSource(); src.buffer = buf;
    const f = this.ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 220;
    const g = this.ctx.createGain(); g.gain.value = 0.22;
    src.connect(f); f.connect(g); g.connect(this.ctx.destination); src.start();
  },
  fanfare() {
    this.ensure();
    [523, 659, 784, 1047].forEach((f, i) => this.tone(f, 0.35, 'triangle', 0.08, i * 0.12));
  },
};
