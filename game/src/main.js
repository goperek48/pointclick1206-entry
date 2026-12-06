// main.js — boot, game loop, mouse/keyboard input, click-to-walk,
// screenshot presets (?shot=1..3) and a headless self-test (?selftest=1).
import { SCENE, drawScene } from './scene.js';
import { Elin } from './character.js';
import { HOTSPOTS, hotspotAt, drawHotspotHints } from './hotspots.js';
import { Dialogue } from './dialogue.js';
import { Inventory } from './inventory.js';
import { Story } from './story.js';
import { AudioFX } from './audio.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

const state = {
  hovered: null,
  pending: null, // { hotspot, item } waiting for Elin to arrive
  mouse: { x: -1, y: -1 },
  over: false,
};

function toGameCoords(e) {
  const r = canvas.getBoundingClientRect();
  return {
    x: (e.clientX - r.left) * (canvas.width / r.width),
    y: (e.clientY - r.top) * (canvas.height / r.height),
  };
}

function onClick(e) {
  AudioFX.ensure();
  const { x, y } = toGameCoords(e);
  Story.clicks++;
  // dialogue box: advance text first
  if (Dialogue.busy && y >= 592 && y <= 664 && x >= 40 && x <= 1240) {
    Dialogue.advance();
    return;
  }
  // inventory strip: click to select; click the selected item again to read it
  const slot = Inventory.slotAt(x, y);
  if (slot) {
    if (Inventory.selected === slot) {
      Inventory.selected = null;
      Story.readItem(slot);
    } else {
      Inventory.select(slot);
    }
    AudioFX.click();
    return;
  }
  // end screen: play again
  if (Story.won && x >= 490 && x <= 790 && y >= 470 && y <= 520) {
    restart();
    return;
  }
  const h = hotspotAt(x, y);
  if (h) {
    state.pending = { hotspot: h, item: Inventory.selected };
    Elin.walkTo(h.walkX);
    AudioFX.click();
    return;
  }
  // empty floor: just walk there
  if (y >= 500 && y <= 590) {
    state.pending = null;
    Elin.walkTo(x);
  }
}

function onMove(e) {
  const { x, y } = toGameCoords(e);
  state.mouse = { x, y };
  state.hovered = hotspotAt(x, y);
  canvas.style.cursor = state.hovered ? 'pointer' : 'default';
}

function onKey(e) {
  if (e.key === 'Escape') { Inventory.selected = null; state.pending = null; }
  if (e.key === 'm' || e.key === 'M') { AudioFX.muted = !AudioFX.muted; }
  const n = parseInt(e.key, 10);
  if (n >= 1 && n <= Inventory.items.length) Inventory.select(Inventory.items[n - 1]);
  if (e.key === ' ' || e.key === 'Enter') { if (Dialogue.busy) Dialogue.advance(); }
}

canvas.addEventListener('click', onClick);
canvas.addEventListener('mousemove', onMove);
canvas.addEventListener('mouseleave', () => { state.hovered = null; state.over = false; });
canvas.addEventListener('mouseenter', () => { state.over = true; });
window.addEventListener('keydown', onKey);

function restart() {
  Story.reset();
  Inventory.reset();
  Elin.reset(640);
  Dialogue.queue = []; Dialogue.current = null; Dialogue.active = false;
  state.pending = null;
  Story.intro();
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  Elin.update(dt);
  Dialogue.update(dt);
  // arrived at a hotspot: run the pending action
  if (state.pending && Elin.arrived) {
    const p = state.pending; state.pending = null;
    Story.act(p.hotspot.id, p.item);
    Inventory.selected = null;
  }
  draw(now);
  requestAnimationFrame(frame);
}

function draw(t) {
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  const view = {
    lanternLit: Story.lanternLit,
    lanternFixed: Story.lanternFixed,
    chestOpen: Story.chestOpen,
  };
  drawScene(ctx, view, t);
  drawObjective(ctx);
  Elin.draw(ctx, t);
  drawHotspotHints(ctx, state.hovered, Inventory.selectedItem());
  Dialogue.draw(ctx);
  Inventory.draw(ctx);
  if (Story.won) drawEnding(ctx);
  drawMute(ctx);
}

function drawObjective(ctx) {
  const goal = Story.won ? 'The light is back — Marrow Bay is safe.'
    : !Story.lanternLit && Story.lanternFixed ? 'Light the lantern.'
    : !Story.lanternFixed && Story.chestOpen ? 'Fit the spare lens into the lantern.'
    : !Story.chestOpen ? 'Find Tomas’s spare lens.'
    : 'Find Tomas’s spare lens.';
  ctx.fillStyle = 'rgba(10,7,4,0.75)';
  ctx.beginPath(); ctx.roundRect(16, 12, 330, 30, 6); ctx.fill();
  ctx.fillStyle = '#e8c96a'; ctx.font = 'bold 14px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('✦ ' + goal, 28, 32);
  ctx.fillStyle = '#8a7a63'; ctx.font = '13px Georgia, serif';
  ctx.fillText(`clicks: ${Story.clicks}   time: ${Story.elapsedSec}s`, 16, 62);
}

function drawMute(ctx) {
  ctx.fillStyle = 'rgba(10,7,4,0.75)';
  ctx.beginPath(); ctx.roundRect(1236, 12, 32, 30, 6); ctx.fill();
  ctx.fillStyle = AudioFX.muted ? '#8a7a63' : '#e8c96a';
  ctx.font = '16px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText(AudioFX.muted ? '✕' : '♪', 1252, 33);
}

function drawEnding(ctx) {
  ctx.fillStyle = 'rgba(8,5,3,0.72)';
  ctx.fillRect(0, 0, 1280, 720);
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 54px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('THE LIGHT IS BACK', 640, 300);
  ctx.fillStyle = '#f2ead8'; ctx.font = '20px Georgia, serif';
  ctx.fillText('Elin climbs to the lamp room as the beam sweeps the storm —', 640, 350);
  ctx.fillText('and Marrow Bay can see again.', 640, 380);
  ctx.fillStyle = '#e8c96a'; ctx.font = '17px Georgia, serif';
  ctx.fillText(`Solved in ${Story.clicks} clicks and ${Story.elapsedSec} seconds.`, 640, 430);
  ctx.fillStyle = '#1f5f5a';
  ctx.beginPath(); ctx.roundRect(490, 470, 300, 50, 8); ctx.fill();
  ctx.strokeStyle = '#e8c96a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.roundRect(490, 470, 300, 50, 8); ctx.stroke();
  ctx.fillStyle = '#ffe9a8'; ctx.font = 'bold 19px Georgia, serif';
  ctx.fillText('↻  Play again', 640, 502);
}

// --- screenshot presets: ?shot=1 (start), ?shot=2 (mid-game), ?shot=3 (ending) ---
function applyShot(n) {
  if (n === '1') {
    // intro dialogue fully typed for the cover shot
    if (Dialogue.current) Dialogue.current.shown = Dialogue.current.text.length;
  } else if (n === '2') {
    Story.metTomas = true; Story.chestOpen = true;
    Inventory.add('lens');
    Elin.x = 950; Elin.facing = -1;
    Dialogue.queue = []; Dialogue.current = null; Dialogue.active = false;
    Dialogue.say('Elin, keeper of Marrow Bay', 'The spare lens — wrapped in oilcloth, still perfect. Now to fit it into the lantern.');
    if (Dialogue.current) Dialogue.current.shown = Dialogue.current.text.length;
  } else if (n === '3') {
    Story.metTomas = true; Story.chestOpen = true; Story.lanternFixed = true; Story.lanternLit = true;
    Story.won = true; Story.clicks = 14;
    Inventory.add('lens');
    Elin.x = 1130; Elin.facing = 1;
    Dialogue.queue = []; Dialogue.current = null; Dialogue.active = false; // clean ending shot
  }
}

// --- headless self-test: ?selftest=1 plays the whole puzzle via the real handlers ---
function selfTest() {
  const out = [];
  const ok = (name, cond) => out.push(`${cond ? 'PASS' : 'FAIL'} ${name}`);
  try {
    restart();
    ok('starts with letter+key', Inventory.items.join(',') === 'letter,key');
    Story.act('portrait', null); Dialogue.advance(); Dialogue.advance();
    ok('portrait sets metTomas', Story.metTomas === true);
    Story.act('chest', null);
    ok('chest stays locked without key', Story.chestOpen === false);
    Story.act('chest', 'key');
    ok('key opens chest', Story.chestOpen === true);
    ok('lens enters inventory', Inventory.has('lens'));
    Story.act('lantern', 'lens');
    ok('lens fixes lantern', Story.lanternFixed === true);
    Story.act('lantern', null);
    ok('lantern lights', Story.lanternLit === true);
    Story.act('door', null);
    ok('door ends game', Story.won === true);
    ok('hotspots all hit-test', HOTSPOTS.every((h) => hotspotAt(h.x + 2, h.y + 2) === h || hotspotAt(h.x, h.y) === h));
  } catch (err) {
    out.push(`FAIL exception: ${err.message}`);
  }
  const el = document.getElementById('selftest');
  el.textContent = out.join(' | ');
  el.style.display = 'block';
  document.title = out.every((l) => l.startsWith('PASS')) ? 'SELFTEST ALL PASS' : 'SELFTEST FAIL';
  window.__selftest = out.join('\n');
}

// --- boot ---
Inventory.reset();
restart();
const params = new URLSearchParams(location.search);
if (params.get('shot')) applyShot(params.get('shot'));
if (params.get('selftest')) { applyShot('1'); setTimeout(selfTest, 300); }
requestAnimationFrame(frame);
