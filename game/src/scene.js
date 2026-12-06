// scene.js — paints the keeper's cottage: walls, storm window, fireplace,
// desk, sea-chest, portrait and the lamp-room door. All art is drawn code.
export const SCENE = {
  W: 1280, H: 720,
  FLOOR_Y: 560,
  WINDOW: { x: 1010, y: 205, r: 128 },
  FIREPLACE: { x: 60, y: 380, w: 170, h: 180 },
  DESK: { x: 420, y: 470, w: 340, h: 90 },
  LANTERN: { x: 600, y: 428 },
  CHEST: { x: 800, y: 500, w: 150, h: 62 },
  PORTRAIT: { x: 250, y: 120, w: 110, h: 140 },
  DOOR: { x: 1130, y: 300, w: 110, h: 260 },
};

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

export function drawScene(ctx, state, t) {
  const { W, H } = SCENE;
  // --- wall ---
  const wall = ctx.createLinearGradient(0, 0, 0, SCENE.FLOOR_Y);
  wall.addColorStop(0, '#3a2a1c'); wall.addColorStop(1, '#241811');
  ctx.fillStyle = wall; ctx.fillRect(0, 0, W, SCENE.FLOOR_Y);
  // wooden planks
  ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 2;
  for (let y = 48; y < SCENE.FLOOR_Y; y += 64) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(W, y); ctx.stroke();
  }
  // --- floor ---
  const floor = ctx.createLinearGradient(0, SCENE.FLOOR_Y, 0, H);
  floor.addColorStop(0, '#4a3220'); floor.addColorStop(1, '#2c1c11');
  ctx.fillStyle = floor; ctx.fillRect(0, SCENE.FLOOR_Y, W, H - SCENE.FLOOR_Y);
  ctx.strokeStyle = 'rgba(0,0,0,0.3)';
  for (let x = 40; x < W; x += 90) {
    ctx.beginPath(); ctx.moveTo(x, SCENE.FLOOR_Y); ctx.lineTo(x - 24, H); ctx.stroke();
  }
  drawWindow(ctx, state, t);
  drawFireplace(ctx, state, t);
  drawPortrait(ctx, state);
  drawDesk(ctx, state, t);
  drawChest(ctx, state);
  drawDoor(ctx, state, t);
  drawBeam(ctx, state, t);
}

function drawWindow(ctx, state, t) {
  const { x, y, r } = SCENE.WINDOW;
  // brass ring
  ctx.fillStyle = '#8a6a2f';
  ctx.beginPath(); ctx.arc(x, y, r + 10, 0, Math.PI * 2); ctx.fill();
  // stormy sea + sky
  const sky = ctx.createLinearGradient(x, y - r, x, y + r);
  if (state.lanternLit) { sky.addColorStop(0, '#2c3e55'); sky.addColorStop(0.55, '#7d94a8'); sky.addColorStop(1, '#1d2f42'); }
  else { sky.addColorStop(0, '#131c28'); sky.addColorStop(0.55, '#31435a'); sky.addColorStop(1, '#0e1620'); }
  ctx.fillStyle = sky;
  ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  // rain streaks
  ctx.strokeStyle = 'rgba(200,220,240,0.35)'; ctx.lineWidth = 1.5;
  for (let i = 0; i < 26; i++) {
    const rx = x - r + ((i * 37 + t * 0.05) % (r * 2));
    const ry = y - r + ((i * 53 + t * 0.35) % (r * 2));
    ctx.beginPath(); ctx.moveTo(rx, ry); ctx.lineTo(rx - 4, ry + 14); ctx.stroke();
  }
  // waves
  ctx.strokeStyle = state.lanternLit ? 'rgba(220,235,250,0.55)' : 'rgba(140,170,200,0.35)';
  ctx.lineWidth = 3;
  for (let k = 0; k < 3; k++) {
    const wy = y + 52 + k * 22;
    ctx.beginPath();
    for (let px = x - r; px <= x + r; px += 8) {
      const py = wy + Math.sin(px * 0.05 + t * 0.002 + k * 2) * 6;
      px === x - r ? ctx.moveTo(px, py) : ctx.lineTo(px, py);
    }
    ctx.stroke();
  }
  // lighthouse silhouette on the rocks
  ctx.fillStyle = '#0a0f16';
  ctx.fillRect(x - 78, y + 18, 16, 62);
  ctx.beginPath(); ctx.moveTo(x - 82, y + 18); ctx.lineTo(x - 58, y + 18); ctx.lineTo(x - 70, y + 2); ctx.closePath(); ctx.fill();
  // window cross bars
  ctx.strokeStyle = '#8a6a2f'; ctx.lineWidth = 6;
  ctx.beginPath(); ctx.moveTo(x - r, y); ctx.lineTo(x + r, y); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(x, y - r); ctx.lineTo(x, y + r); ctx.stroke();
  // lightning flash, rare
  if (!state.lanternLit && (t % 5200) < 120) {
    ctx.fillStyle = 'rgba(220,230,255,0.18)';
    ctx.beginPath(); ctx.arc(x, y, r, 0, Math.PI * 2); ctx.fill();
  }
}

function drawFireplace(ctx, state, t) {
  const { x, y, w, h } = SCENE.FIREPLACE;
  ctx.fillStyle = '#5d5648';
  roundRect(ctx, x, y, w, h, 8); ctx.fill();
  ctx.fillStyle = '#191008';
  roundRect(ctx, x + 22, y + 55, w - 44, h - 70, 6); ctx.fill();
  // logs
  ctx.fillStyle = '#3a2415';
  ctx.fillRect(x + 42, y + h - 32, w - 84, 10);
  ctx.fillRect(x + 48, y + h - 44, w - 96, 10);
  // cold ash, or a small fire once the lantern is lit (Elin warms the room)
  if (state.lanternLit) {
    const fl = 12 + Math.sin(t * 0.012) * 4;
    ctx.fillStyle = '#ff9a2e';
    ctx.beginPath(); ctx.moveTo(x + 60, y + h - 40);
    ctx.quadraticCurveTo(x + 85, y + h - 40 - fl * 2.2, x + 110, y + h - 40);
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,170,60,0.25)';
    ctx.beginPath(); ctx.arc(x + 85, y + h - 50, 46, 0, Math.PI * 2); ctx.fill();
  } else {
    ctx.fillStyle = '#6f6a60';
    ctx.font = 'italic 13px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText('cold ash', x + w / 2, y + h - 22);
  }
  ctx.fillStyle = '#7a6a4a';
  ctx.fillRect(x - 8, y - 8, w + 16, 14); // mantel
  ctx.fillStyle = '#c9a86a';
  ctx.font = '13px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('~ Marrow Bay ~', x + w / 2, y + 34);
}

function drawPortrait(ctx, state) {
  const { x, y, w, h } = SCENE.PORTRAIT;
  ctx.fillStyle = '#a8823c';
  ctx.fillRect(x - 6, y - 6, w + 12, h + 12);
  const g = ctx.createLinearGradient(x, y, x, y + h);
  g.addColorStop(0, '#27435e'); g.addColorStop(1, '#12222f');
  ctx.fillStyle = g; ctx.fillRect(x, y, w, h);
  // Old Tomas: white beard, cap, silhouette
  ctx.fillStyle = '#d8c49a';
  ctx.beginPath(); ctx.arc(x + w / 2, y + 52, 22, 0, Math.PI * 2); ctx.fill(); // face
  ctx.fillStyle = '#f2ead8';
  ctx.beginPath(); ctx.moveTo(x + w / 2 - 20, y + 58);
  ctx.quadraticCurveTo(x + w / 2, y + 118, x + w / 2 + 20, y + 58);
  ctx.closePath(); ctx.fill(); // beard
  ctx.fillStyle = '#1c2f42';
  ctx.beginPath(); ctx.arc(x + w / 2, y + 44, 23, Math.PI, 0); ctx.fill(); // cap
  ctx.fillRect(x + w / 2 - 24, y + 40, 48, 7);
  ctx.fillStyle = '#c9a86a';
  ctx.font = 'italic 12px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('Old Tomas, 1898', x + w / 2, y + h + 22);
}

function drawDesk(ctx, state, t) {
  const { x, y, w, h } = SCENE.DESK;
  ctx.fillStyle = '#5a3a20';
  ctx.fillRect(x, y, w, 16);
  ctx.fillStyle = '#4a2f18';
  ctx.fillRect(x + 8, y + 16, 14, h - 16);
  ctx.fillRect(x + w - 22, y + 16, 14, h - 16);
  // papers + inkwell
  ctx.fillStyle = '#e8ddc0';
  ctx.save(); ctx.translate(x + 60, y - 8); ctx.rotate(-0.06); ctx.fillRect(0, 0, 74, 52); ctx.restore();
  ctx.fillStyle = '#2c2c2c';
  ctx.beginPath(); ctx.arc(x + 160, y - 2, 9, 0, Math.PI * 2); ctx.fill();
  // brass lantern
  const lx = SCENE.LANTERN.x, ly = SCENE.LANTERN.y;
  const lit = state.lanternLit;
  const fixed = state.lanternFixed;
  if (lit) {
    const glow = ctx.createRadialGradient(lx, ly, 8, lx, ly, 150);
    glow.addColorStop(0, 'rgba(255,210,110,0.5)'); glow.addColorStop(1, 'rgba(255,210,110,0)');
    ctx.fillStyle = glow;
    ctx.beginPath(); ctx.arc(lx, ly, 150, 0, Math.PI * 2); ctx.fill();
  }
  ctx.strokeStyle = '#c9a86a'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(lx - 16, ly - 34); ctx.lineTo(lx, ly - 46); ctx.lineTo(lx + 16, ly - 34); ctx.stroke();
  ctx.fillStyle = lit ? '#ffe9a8' : (fixed ? '#cfe4ef' : '#8a97a3');
  roundRect(ctx, lx - 18, ly - 32, 36, 44, 6); ctx.fill();
  ctx.strokeStyle = '#7a5c22'; ctx.lineWidth = 3;
  roundRect(ctx, lx - 18, ly - 32, 36, 44, 6); ctx.stroke();
  ctx.fillStyle = '#8a6a2f';
  ctx.fillRect(lx - 22, ly + 12, 44, 6);
  if (!fixed) {
    // cracked lens: jagged line across the glass
    ctx.strokeStyle = '#3a3a3a'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(lx - 14, ly - 26); ctx.lineTo(lx - 2, ly - 10); ctx.lineTo(lx + 10, ly - 22); ctx.stroke();
  }
}

function drawChest(ctx, state) {
  const { x, y, w, h } = SCENE.CHEST;
  ctx.fillStyle = '#6a4423';
  roundRect(ctx, x, y, w, h, 8); ctx.fill();
  ctx.fillStyle = '#54341a';
  ctx.fillRect(x, y + 18, w, 8);
  ctx.fillStyle = '#c9a86a';
  ctx.fillRect(x + w / 2 - 8, y + 8, 16, 26); // lock plate
  if (state.chestOpen) {
    ctx.fillStyle = '#2c1a0c';
    ctx.fillRect(x + 6, y - 26, w - 12, 26); // open lid
    ctx.fillStyle = '#ffe9a8';
    ctx.beginPath(); ctx.arc(x + w / 2, y - 8, 10, 0, Math.PI * 2); ctx.fill(); // glint inside
  } else {
    ctx.fillStyle = '#2c2c2c';
    ctx.beginPath(); ctx.arc(x + w / 2, y + 21, 6, 0, Math.PI * 2); ctx.fill(); // keyhole
  }
}

function drawDoor(ctx, state, t) {
  const { x, y, w, h } = SCENE.DOOR;
  ctx.fillStyle = '#4a2f18';
  roundRect(ctx, x, y, w, h, 6); ctx.fill();
  ctx.strokeStyle = '#2c1a0c'; ctx.lineWidth = 3;
  ctx.strokeRect(x + 12, y + 14, w - 24, h / 2 - 22);
  ctx.strokeRect(x + 12, y + h / 2 + 8, w - 24, h / 2 - 22);
  ctx.fillStyle = '#c9a86a';
  ctx.beginPath(); ctx.arc(x + w - 22, y + h / 2, 7, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#e8ddc0';
  ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('LAMP ROOM', x + w / 2, y - 12);
  if (state.lanternLit && !state.won) {
    // light spills under the door once the lamp burns
    ctx.fillStyle = `rgba(255,210,110,${0.25 + Math.sin(t * 0.006) * 0.1})`;
    ctx.fillRect(x + 6, y + h - 2, w - 12, 6);
  }
}

function drawBeam(ctx, state, t) {
  if (!state.lanternLit) return;
  // the restored beam sweeps out of the window
  const { x, y, r } = SCENE.WINDOW;
  const ang = -0.5 + Math.sin(t * 0.0004) * 0.35;
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(ang);
  const beam = ctx.createLinearGradient(0, 0, -420, 0);
  beam.addColorStop(0, 'rgba(255,230,150,0.55)');
  beam.addColorStop(1, 'rgba(255,230,150,0)');
  ctx.fillStyle = beam;
  ctx.beginPath(); ctx.moveTo(0, -14); ctx.lineTo(-420, -90); ctx.lineTo(-420, 90); ctx.lineTo(0, 14); ctx.closePath(); ctx.fill();
  ctx.restore();
  void r;
}
