// inventory.js — the inventory strip: items the player carries, click to
// select one, then click a hotspot to use it on that thing.
export const ITEMS = {
  letter: { id: 'letter', name: 'Torn Letter', color: '#e8ddc0', glyph: '✉' },
  key: { id: 'key', name: 'Brass Key', color: '#c9a86a', glyph: '⚿' },
  lens: { id: 'lens', name: 'Glass Lens', color: '#cfe4ef', glyph: '◉' },
};

export const Inventory = {
  items: [],
  selected: null,
  add(id) {
    if (!this.items.includes(id)) this.items.push(id);
  },
  has(id) { return this.items.includes(id); },
  remove(id) { this.items = this.items.filter((i) => i !== id); if (this.selected === id) this.selected = null; },
  select(id) { this.selected = this.selected === id ? null : id; },
  selectedItem() { return this.selected ? ITEMS[this.selected] : null; },
  reset() { this.items = ['letter', 'key']; this.selected = null; },
  slotAt(mx, my) {
    const y = 672, h = 44;
    if (my < y || my > y + h) return null;
    const x0 = 150;
    for (let i = 0; i < this.items.length; i++) {
      const sx = x0 + i * 62;
      if (mx >= sx && mx <= sx + 54) return this.items[i];
    }
    return null;
  },
  draw(ctx) {
    const y = 672, h = 44;
    ctx.fillStyle = 'rgba(10,7,4,0.92)';
    ctx.fillRect(0, y, 1280, h);
    ctx.strokeStyle = '#8a6a2f'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(1280, y); ctx.stroke();
    ctx.fillStyle = '#8a7a63'; ctx.font = 'bold 13px Georgia, serif'; ctx.textAlign = 'left';
    ctx.fillText('INVENTORY', 24, y + 28);
    this.items.forEach((id, i) => {
      const item = ITEMS[id];
      const sx = 150 + i * 62;
      const sel = this.selected === id;
      ctx.fillStyle = sel ? '#3a2f1a' : '#241a10';
      ctx.beginPath(); ctx.roundRect(sx, y + 5, 54, 34, 5); ctx.fill();
      ctx.strokeStyle = sel ? '#ffe9a8' : '#6a5a3a'; ctx.lineWidth = sel ? 2.5 : 1.5;
      ctx.beginPath(); ctx.roundRect(sx, y + 5, 54, 34, 5); ctx.stroke();
      ctx.fillStyle = item.color; ctx.font = '20px Georgia, serif'; ctx.textAlign = 'center';
      ctx.fillText(item.glyph, sx + 27, y + 29);
    });
    if (this.selected) {
      ctx.fillStyle = '#ffe9a8'; ctx.font = '13px Georgia, serif'; ctx.textAlign = 'right';
      ctx.fillText(`${ITEMS[this.selected].name} selected — click a hotspot to use it`, 1256, y + 28);
    } else if (this.items.length > 0) {
      ctx.fillStyle = '#8a7a63'; ctx.font = '13px Georgia, serif'; ctx.textAlign = 'right';
      ctx.fillText('click an item to select it', 1256, y + 28);
    }
  },
};
