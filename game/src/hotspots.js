// hotspots.js — the clickable things in the room: hit shapes, hover labels,
// and where Elin walks to before acting.
import { SCENE } from './scene.js';

export const HOTSPOTS = [
  {
    id: 'lantern', label: 'Brass Lantern', kind: 'circle',
    x: SCENE.LANTERN.x, y: SCENE.LANTERN.y - 6, r: 52, walkX: 600,
  },
  {
    id: 'chest', label: 'Locked Sea-Chest', kind: 'rect',
    x: SCENE.CHEST.x - 6, y: SCENE.CHEST.y - 30, w: SCENE.CHEST.w + 12, h: 100, walkX: 960,
  },
  {
    id: 'portrait', label: 'Portrait of Old Tomas', kind: 'rect',
    x: SCENE.PORTRAIT.x - 10, y: SCENE.PORTRAIT.y - 10, w: SCENE.PORTRAIT.w + 20, h: SCENE.PORTRAIT.h + 20, walkX: 305,
  },
  {
    id: 'window', label: 'Storm Window', kind: 'circle',
    x: SCENE.WINDOW.x, y: SCENE.WINDOW.y, r: SCENE.WINDOW.r + 6, walkX: 1010,
  },
  {
    id: 'fireplace', label: 'Cold Fireplace', kind: 'rect',
    x: SCENE.FIREPLACE.x - 6, y: SCENE.FIREPLACE.y - 6, w: SCENE.FIREPLACE.w + 12, h: SCENE.FIREPLACE.h + 12, walkX: 150,
  },
  {
    id: 'door', label: 'Lamp-Room Door', kind: 'rect',
    x: SCENE.DOOR.x - 6, y: SCENE.DOOR.y - 6, w: SCENE.DOOR.w + 12, h: SCENE.DOOR.h + 12, walkX: 1130,
  },
];

export function hotspotAt(mx, my) {
  for (const h of HOTSPOTS) {
    if (h.kind === 'circle') {
      const dx = mx - h.x, dy = my - h.y;
      if (dx * dx + dy * dy <= h.r * h.r) return h;
    } else if (mx >= h.x && mx <= h.x + h.w && my >= h.y && my <= h.y + h.h) {
      return h;
    }
  }
  return null;
}

export function drawHotspotHints(ctx, hovered, selectedItem) {
  if (!hovered) return;
  const label = selectedItem
    ? `Use ${selectedItem.name} on ${hovered.label}`
    : hovered.label;
  // glow ring on the hotspot
  ctx.save();
  ctx.strokeStyle = 'rgba(255,220,130,0.9)'; ctx.lineWidth = 2.5;
  ctx.setLineDash([8, 6]);
  if (hovered.kind === 'circle') {
    ctx.beginPath(); ctx.arc(hovered.x, hovered.y, hovered.r + 4, 0, Math.PI * 2); ctx.stroke();
  } else {
    ctx.strokeRect(hovered.x - 2, hovered.y - 2, hovered.w + 4, hovered.h + 4);
  }
  ctx.restore();
  // floating label near the hotspot
  ctx.font = 'bold 15px Georgia, serif';
  const w = ctx.measureText(label).width + 24;
  const lx = Math.max(8, Math.min(1280 - w - 8, hovered.x - w / 2));
  const ly = hovered.y - (hovered.kind === 'circle' ? hovered.r : 0) - 34;
  ctx.fillStyle = 'rgba(12,8,5,0.88)';
  ctx.beginPath(); ctx.roundRect(lx, ly, w, 26, 6); ctx.fill();
  ctx.fillStyle = '#ffe9a8'; ctx.textAlign = 'center';
  ctx.fillText(label, lx + w / 2, ly + 18);
}
