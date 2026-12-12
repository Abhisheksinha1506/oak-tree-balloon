// Oak Tree Balloon — shell: input, icon bar, inventory,
// dialog, scene clicks, loop
(function () {
'use strict';
const SIM = window.LM_SIM;
const R = window.LM_RENDER;
const D = window.LM_DATA;
const s = SIM.newGame();
const canvas = document.getElementById('game');
const mouse = { x: 0, y: 0, hover: null };

function hotspotAt(cx, cy) {
  const sc = R.SCENES[s.sceneId];
  if (!sc) return null;
  const fx = cx / canvas.clientWidth, fy = cy / canvas.clientHeight;
  for (const h of sc.hotspots) {
    if (fx >= h.x && fx <= h.x + h.w && fy >= h.y && fy <= h.y + h.h) return h;
  }
  return null;
}

function iconAt(cx) {
  const cw = canvas.clientWidth;
  const barY = 20;
  const idx = Math.floor((cx - cw * 0.12) / (cw * 0.09));
  if (idx >= 0 && idx < 4 && cy_in_bar()) return D.ICONS[idx];
  function cy_in_bar() { return true; }
  return null;
}

function inventoryAt(cx, cy) {
  const cw = canvas.clientWidth, ch = canvas.clientHeight;
  const invX = cw - 190;
  const barH = 40;
  const startY = barH + 46;
  const idx = Math.floor((cy - startY) / 22);
  if (cx > invX - 10 && idx >= 0 && idx < s.inventory.length) return s.inventory[idx];
  return null;
}

canvas.addEventListener('mousemove', e => {
  const r = canvas.getBoundingClientRect();
  mouse.x = e.clientX - r.left; mouse.y = e.clientY - r.top;
  if (s.scene === 'play') mouse.hover = hotspotAt(mouse.x, mouse.y);
});

canvas.addEventListener('click', e => {
  const r = canvas.getBoundingClientRect();
  const cx = e.clientX - r.left, cy = e.clientY - r.top;
  if (s.scene === 'title') { SIM.start(s); return; }
  if (s.scene === 'ending') { const n = SIM.newGame(); Object.assign(s, n); return; }
  if (s.scene !== 'play') return;

  // dialog open -> click advances
  if (s.dialog) { SIM.dialogAdvance(s); return; }

  // icon bar (top strip)
  if (cy < 40) {
    const cw = canvas.clientWidth;
    const idx = Math.floor((cx - cw * 0.12) / (cw * 0.09));
    if (idx >= 0 && idx < 4) { SIM.setIcon(s, D.ICONS[idx]); s.invItem = null; return; }
    return;
  }
  // inventory click
  const invId = inventoryAt(cx, cy);
  if (invId) { SIM.selectInv(s, invId); return; }
  // inventory empty-area click clears selection
  if (cx > canvas.clientWidth - 200) { s.invItem = null; return; }

  // hotspot click
  const h = hotspotAt(cx, cy);
  if (h) SIM.clickHotspot(s, h.id);
});

window.addEventListener('keydown', e => {
  const k = e.key.toLowerCase();
  if (s.scene === 'title' && (e.key === 'Enter' || k === ' ')) { SIM.start(s); return; }
  if (s.scene === 'ending' && e.key === 'Enter') { const n = SIM.newGame(); Object.assign(s, n); return; }
  if (s.scene !== 'play') return;
  if (s.dialog) {
    if (e.key === 'Enter' || e.key === ' ') { SIM.dialogAdvance(s); }
    if (k === 'escape') { s.dialog = null; }
    return;
  }
  // icon shortcuts 1-4
  if (k === '1') { SIM.setIcon(s, 'walk'); s.invItem = null; }
  if (k === '2') { SIM.setIcon(s, 'look'); s.invItem = null; }
  if (k === '3') { SIM.setIcon(s, 'talk'); s.invItem = null; }
  if (k === '4') { SIM.setIcon(s, 'use'); s.invItem = null; }
  if (k === 'escape') { s.invItem = null; SIM.setIcon(s, 'walk'); }
});

function loop() {
  const now = performance.now();
  const dt = Math.min(0.05, (loop.last ? now - loop.last : 16) / 1000);
  loop.last = now;
  SIM.update(s, dt);
  R.draw(s, mouse.hover, now);
  requestAnimationFrame(loop);
}
R.resize();
loop();

window.__LM__ = { state: s, sim: SIM };
})();
