// dialogue.js — the dialogue box: typewriter text, a queue of lines, and
// click-to-advance. The speaker's name is drawn in gold.
export const Dialogue = {
  queue: [],
  current: null, // { speaker, text, shown }
  active: false,
  say(speaker, text) {
    this.queue.push({ speaker, text, shown: 0 });
    this.active = true;
    if (!this.current) this.next();
  },
  sayMany(lines) { lines.forEach(([s, t]) => this.say(s, t)); },
  next() {
    this.current = this.queue.shift() || null;
    if (!this.current) { this.active = false; return; }
    this.current.shown = 0;
  },
  // advance: finish typing, or move to the next line. Returns true if a line changed.
  advance() {
    if (!this.current) return false;
    if (this.current.shown < this.current.text.length) {
      this.current.shown = this.current.text.length;
      return false;
    }
    this.next();
    return true;
  },
  update(dt) {
    if (!this.current) return;
    this.current.shown = Math.min(
      this.current.text.length,
      this.current.shown + dt * 55,
    );
  },
  get busy() { return this.active && !!this.current; },
  draw(ctx) {
    if (!this.current) return;
    const x = 40, y = 592, w = 1200, h = 72;
    ctx.fillStyle = 'rgba(10,7,4,0.92)';
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.fill();
    ctx.strokeStyle = '#8a6a2f'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.roundRect(x, y, w, h, 8); ctx.stroke();
    ctx.fillStyle = '#e8c96a'; ctx.font = 'bold 15px Georgia, serif'; ctx.textAlign = 'left';
    ctx.fillText(this.current.speaker, x + 18, y + 24);
    ctx.fillStyle = '#f2ead8'; ctx.font = '16px Georgia, serif';
    const text = this.current.text.slice(0, Math.floor(this.current.shown));
    ctx.fillText(text, x + 18, y + 50);
    if (this.current.shown >= this.current.text.length && this.queue.length > 0) {
      ctx.fillStyle = '#8a7a63'; ctx.font = '13px Georgia, serif'; ctx.textAlign = 'right';
      ctx.fillText('click to continue ▸', x + w - 14, y + 50);
    }
  },
};
