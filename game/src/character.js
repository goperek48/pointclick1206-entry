// character.js — Elin, the keeper: drawn figure, click-to-walk with a
// simple two-frame walk cycle and a facing direction.
export const Elin = {
  x: 640, y: 528, targetX: null, speed: 240, facing: 1, walking: false,
  walkPhase: 0,
  reset(x = 640) { this.x = x; this.targetX = null; this.walking = false; this.facing = 1; },
  walkTo(x) {
    this.targetX = Math.max(90, Math.min(1190, x));
    this.facing = this.targetX >= this.x ? 1 : -1;
    this.walking = true;
  },
  update(dt) {
    if (!this.walking || this.targetX === null) return;
    const dx = this.targetX - this.x;
    const step = this.speed * dt;
    if (Math.abs(dx) <= step) {
      this.x = this.targetX; this.targetX = null; this.walking = false;
    } else {
      this.x += Math.sign(dx) * step;
      this.walkPhase += dt * 10;
    }
  },
  get arrived() { return !this.walking; },
  draw(ctx, t) {
    const bob = this.walking ? Math.abs(Math.sin(this.walkPhase)) * 3 : Math.sin(t * 0.002) * 1.2;
    const x = this.x, y = this.y - bob;
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(this.facing, 1);
    // shadow
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.beginPath(); ctx.ellipse(0, 4, 26, 6, 0, 0, Math.PI * 2); ctx.fill();
    // dress (deep teal, reads by silhouette)
    ctx.fillStyle = '#1f5f5a';
    ctx.beginPath(); ctx.moveTo(-14, 2); ctx.lineTo(-9, -52); ctx.lineTo(9, -52); ctx.lineTo(15, 2); ctx.closePath(); ctx.fill();
    // apron
    ctx.fillStyle = '#e8ddc0';
    ctx.beginPath(); ctx.moveTo(-8, -48); ctx.lineTo(8, -48); ctx.lineTo(11, -6); ctx.lineTo(-11, -6); ctx.closePath(); ctx.fill();
    // arms
    ctx.strokeStyle = '#d8b48f'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    const swing = this.walking ? Math.sin(this.walkPhase) * 8 : 0;
    ctx.beginPath(); ctx.moveTo(-8, -46); ctx.lineTo(-16, -22 + swing); ctx.stroke();
    ctx.beginPath(); ctx.moveTo(8, -46); ctx.lineTo(16, -22 - swing); ctx.stroke();
    // head + hair bun
    ctx.fillStyle = '#e8c39a';
    ctx.beginPath(); ctx.arc(0, -62, 11, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#4a2f18';
    ctx.beginPath(); ctx.arc(0, -66, 11, Math.PI, 0); ctx.fill();
    ctx.beginPath(); ctx.arc(9, -72, 5, 0, Math.PI * 2); ctx.fill(); // bun
    // shawl
    ctx.fillStyle = '#8a2f2f';
    ctx.beginPath(); ctx.moveTo(-12, -52); ctx.quadraticCurveTo(0, -40, 12, -52); ctx.lineTo(9, -46); ctx.quadraticCurveTo(0, -36, -9, -46); ctx.closePath(); ctx.fill();
    ctx.restore();
  },
};
