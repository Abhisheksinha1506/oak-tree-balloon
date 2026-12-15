// Oak Tree Balloon — canvas renderer.
// A storybook point-and-click: each scene is painted with soft gradients
// and outlined props (a dusk street with Ned's house, a cosy living room,
// a kitchen, a bedroom, and the moonlit backyard with the old oak and the
// red balloon). Every prop sits inside its clickable area, which glows
// with a name tag under the mouse. The verb bar has drawn icons, the
// inventory shows item pictures, and the dialog box has a portrait of
// the speaker. Reads the state and draws it; it never changes the rules.
//
// Positions are fractions of the window, as before, because game.js finds
// hotspots, verb buttons and inventory rows from window fractions.
(function (root) {
'use strict';
const D = root.LM_DATA;
const { SCENES, ICONS } = D;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
const TAU = Math.PI * 2;
const FONT = "'Trebuchet MS',Verdana,sans-serif";
const INK = '#1e1626';
const MAX_RATIO = 2;
const BAR_H = 40;                                  // game.js: clicks above this pick a verb
const INV_ROW0 = BAR_H + 46, INV_ROW_H = 22;       // game.js: inventory rows
const calmQuery = typeof matchMedia === 'function' ? matchMedia('(prefers-reduced-motion: reduce)') : { matches: false };
const look = { last: 0 };
const NED_X = { street: 0.57, living: 0.42, kitchen: 0.32, bedroom: 0.44, backyard: 0.38 };   // clear of the props

/** Kept for game.js; the canvas is sized every frame in draw(). */
function resize() {}

function begin() {
  const ratio = Math.min(MAX_RATIO, root.devicePixelRatio || 1);
  const cw = canvas.clientWidth, ch = canvas.clientHeight;
  const pw = Math.max(1, Math.round(cw * ratio)), ph = Math.max(1, Math.round(ch * ratio));
  if (canvas.width !== pw || canvas.height !== ph) { canvas.width = pw; canvas.height = ph; }
  const v = FX.view, now = performance.now() / 1000;
  v.dt = Math.min(0.05, look.last ? now - look.last : 0); look.last = now;
  v.t += v.dt; v.calm = calmQuery.matches;
  v.k = ratio; v.x = 0; v.y = 0; v.w = cw; v.h = ch;
  ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
  ctx.globalAlpha = 1; ctx.globalCompositeOperation = 'source-over'; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  return { v, cw, ch };
}

// A hotspot rectangle in pixels.
function rect(sceneId, id, cw, ch) {
  const h = SCENES[sceneId].hotspots.find(o => o.id === id);
  return { x: h.x * cw, y: h.y * ch, w: h.w * cw, h: h.h * ch };
}
const fill = (c, lw) => FX.ink(ctx, c, lw == null ? 2.5 : lw, INK);

// ---------- props ----------
function door(r, col, knobRight) {
  FX.box(ctx, r.x - 6, r.y - 6, r.w + 12, r.h + 6, 4); fill('#e8dcc6');
  FX.box(ctx, r.x, r.y, r.w, r.h, 3); fill(FX.fade(ctx, r.x, 0, r.x + r.w, 0, [col, '#00000033']));
  ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 2;
  ctx.strokeRect(r.x + r.w * 0.15, r.y + r.h * 0.08, r.w * 0.7, r.h * 0.36);
  ctx.strokeRect(r.x + r.w * 0.15, r.y + r.h * 0.52, r.w * 0.7, r.h * 0.4);
  FX.disc(ctx, knobRight ? r.x + r.w * 0.82 : r.x + r.w * 0.18, r.y + r.h * 0.5, Math.max(3, r.w * 0.06)); fill('#ffca28', 1.5);
}
function cat(x, y, k, t, sit) {
  const tail = FX.view.calm ? 0 : Math.sin(t * 2.4) * 0.35;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  FX.shadow(ctx, 0, 4, 30, 6, 0.3);
  ctx.strokeStyle = INK; ctx.lineWidth = 9; ctx.beginPath(); ctx.moveTo(-22, -6); ctx.quadraticCurveTo(-44, -14, -40 + tail * 20, -38); ctx.stroke();
  ctx.strokeStyle = '#f0a040'; ctx.lineWidth = 5.5; ctx.stroke();
  FX.disc(ctx, -4, -14, 26, sit ? 18 : 15); fill(FX.fade(ctx, 0, -30, 0, 4, ['#f7b85a', '#e08a2a']));
  ctx.strokeStyle = 'rgba(160,80,10,.55)'; ctx.lineWidth = 2.5; for (let i = 0; i < 3; i++) { ctx.beginPath(); ctx.moveTo(-18 + i * 9, -28); ctx.lineTo(-14 + i * 9, -18); ctx.stroke(); }
  FX.poly(ctx, [12, -44, 14, -60, 24, -48]); fill('#f0a040', 2);
  FX.poly(ctx, [30, -46, 38, -60, 40, -42]); fill('#f0a040', 2);
  FX.disc(ctx, 24, -36, 16, 14); fill('#f7b85a');
  FX.disc(ctx, 26, -30, 6, 4); ctx.fillStyle = '#fff3e0'; ctx.fill();
  for (const s of [-1, 1]) { FX.disc(ctx, 24 + s * 7, -39, 3.2, 4); fill('#43a047', 1.2); FX.disc(ctx, 24 + s * 7, -39, 1, 3); ctx.fillStyle = INK; ctx.fill(); }
  FX.poly(ctx, [24, -33, 22, -31, 26, -31]); ctx.fillStyle = '#e57373'; ctx.fill();
  for (const s of [-1, 1]) { FX.box(ctx, s * 10 - 4, -6, 9, 10, 4); fill('#f7b85a', 1.8); }
  ctx.restore();
}
function boy(x, y, k, t) {
  const bob = FX.view.calm ? 0 : Math.sin(t * 2) * 1.2;
  ctx.save(); ctx.translate(x, y); ctx.scale(k, k);
  FX.shadow(ctx, 0, 0, 26, 6, 0.35);
  for (const s of [-1, 1]) { FX.box(ctx, s * 8 - 5, -34, 10, 32, 4); fill('#37474f', 2); FX.box(ctx, s * 8 - 8, -6, 16, 7, 3); fill('#d32f2f', 2); }
  FX.box(ctx, -17, -78 + bob, 34, 46, 12); fill(FX.fade(ctx, 0, -78, 0, -32, ['#5c8ee0', '#3a6ac8']));
  FX.box(ctx, -17, -60 + bob, 34, 6, 2); ctx.fillStyle = '#ffeb3b'; ctx.fill();                // shirt stripe
  for (const s of [-1, 1]) { FX.box(ctx, s * 19 - 5, -74 + bob, 10, 34, 5); fill('#5c8ee0', 2); FX.disc(ctx, s * 19, -38 + bob, 5.5); fill('#f1c27d', 1.8); }
  FX.disc(ctx, 0, -96 + bob, 18, 19); fill('#f1c27d');
  ctx.fillStyle = '#5d3a1a'; ctx.beginPath(); ctx.arc(0, -101 + bob, 19, Math.PI * 1.02, Math.PI * 1.98); ctx.lineTo(10, -106 + bob); ctx.lineTo(4, -100 + bob); ctx.lineTo(-2, -106 + bob); ctx.closePath(); ctx.fill(); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.stroke();
  for (const s of [-1, 1]) { FX.disc(ctx, s * 7, -94 + bob, 2.4, 3); ctx.fillStyle = INK; ctx.fill(); }
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(0, -88 + bob, 5, 0.3, Math.PI - 0.3); ctx.stroke();
  ctx.fillStyle = 'rgba(229,115,115,.5)'; FX.disc(ctx, -11, -88 + bob, 3.5, 2); ctx.fill(); FX.disc(ctx, 11, -88 + bob, 3.5, 2); ctx.fill();
  ctx.restore();
}
function balloon(x, y, r, t, stringTo) {
  const sway = FX.view.calm ? 0 : Math.sin(t * 1.6) * r * 0.15;
  const bx = x + sway;
  ctx.strokeStyle = '#eee'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(bx, y + r * 1.15);
  const [sx, sy] = stringTo || [x, y + r * 3.2];
  ctx.quadraticCurveTo(bx - r * 0.6, (y + sy) / 2 + r, sx, sy); ctx.stroke();
  FX.disc(ctx, bx, y, r, r * 1.18); fill(FX.fade(ctx, bx - r, y - r, bx + r, y + r, ['#ff6f6f', '#d32f2f', '#8e1414']));
  FX.poly(ctx, [bx - r * 0.18, y + r * 1.32, bx + r * 0.18, y + r * 1.32, bx, y + r * 1.1]); ctx.fillStyle = '#b71c1c'; ctx.fill();
  FX.disc(ctx, bx - r * 0.35, y - r * 0.45, r * 0.22, r * 0.32); ctx.fillStyle = 'rgba(255,255,255,.6)'; ctx.fill();
}
function floor(cw, ch, y, a, b) {
  ctx.fillStyle = FX.fade(ctx, 0, y, 0, ch, [a, b]); ctx.fillRect(0, y, cw, ch - y);
  ctx.strokeStyle = 'rgba(0,0,0,.18)'; ctx.lineWidth = 1.5;
  for (let i = 1; i < 8; i++) { const yy = y + (ch - y) * (i / 8) ** 1.4; ctx.beginPath(); ctx.moveTo(0, yy); ctx.lineTo(cw, yy); ctx.stroke(); }
  ctx.fillStyle = 'rgba(0,0,0,.25)'; ctx.fillRect(0, y, cw, 4);
}
function wallpaper(cw, h, a, b, step) {
  ctx.fillStyle = a; ctx.fillRect(0, 0, cw, h);
  ctx.fillStyle = b; for (let x = 0; x < cw; x += step * 2) ctx.fillRect(x, 0, step, h);
}
function windowPane(x, y, w, h, sky) {
  FX.box(ctx, x - 6, y - 6, w + 12, h + 12, 4); fill('#e8dcc6');
  FX.box(ctx, x, y, w, h, 2); fill(FX.fade(ctx, 0, y, 0, y + h, sky), 2);
  ctx.strokeStyle = '#e8dcc6'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(x + w / 2, y); ctx.lineTo(x + w / 2, y + h); ctx.moveTo(x, y + h / 2); ctx.lineTo(x + w, y + h / 2); ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,.18)'; FX.poly(ctx, [x + 6, y + h * 0.9, x + w * 0.3, y + 4, x + w * 0.42, y + 4, x + 14, y + h * 0.9]); ctx.fill();
}

// ---------- scenes ----------
function street(s, cw, ch, t) {
  ctx.fillStyle = FX.fade(ctx, 0, 0, 0, ch * 0.8, ['#5a3a6a', '#b0607a', '#f0a060']); ctx.fillRect(0, 0, cw, ch);
  FX.glow(ctx, cw * 0.85, ch * 0.15, 90, '#ffe0a0', 0.5); FX.disc(ctx, cw * 0.85, ch * 0.15, 26); ctx.fillStyle = '#ffe9b0'; ctx.fill();
  for (let i = 0; i < 9; i++) {                                               // houses across the street
    const x = cw * (0.2 + i * 0.11), w = cw * 0.09, h = ch * (0.14 + FX.rnd(i) * 0.08);
    ctx.fillStyle = 'rgba(70,40,80,.65)'; ctx.fillRect(x, ch * 0.58 - h, w, h);
    FX.poly(ctx, [x - 6, ch * 0.58 - h, x + w / 2, ch * 0.58 - h - ch * 0.06, x + w + 6, ch * 0.58 - h]); ctx.fill();
    ctx.fillStyle = 'rgba(255,214,120,.55)'; ctx.fillRect(x + w * 0.25, ch * 0.58 - h * 0.7, w * 0.18, h * 0.2); ctx.fillRect(x + w * 0.58, ch * 0.58 - h * 0.7, w * 0.18, h * 0.2);
  }
  ctx.fillStyle = '#3e5a3a'; ctx.fillRect(0, ch * 0.58, cw, ch * 0.22);                          // lawns
  ctx.fillStyle = '#9e958a'; ctx.fillRect(0, ch * 0.8, cw, ch * 0.06);                           // sidewalk
  for (let x = 0; x < cw; x += 80) { ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.fillRect(x, ch * 0.8, 2, ch * 0.06); }
  ctx.fillStyle = '#3a3438'; ctx.fillRect(0, ch * 0.86, cw, ch * 0.14);                          // road
  for (let x = 20; x < cw; x += 120) { ctx.fillStyle = '#e0c060'; ctx.fillRect(x, ch * 0.93, 60, 5); }
  // Ned's house with the front door
  const d = rect('street', 'door', cw, ch);
  ctx.fillStyle = '#c98a6a'; ctx.fillRect(0, ch * 0.22, cw * 0.27, ch * 0.58); ctx.strokeStyle = INK; ctx.lineWidth = 2.5; ctx.strokeRect(-2, ch * 0.22, cw * 0.27 + 2, ch * 0.58);
  for (let y = ch * 0.22 + 14; y < ch * 0.8; y += 14) { ctx.fillStyle = 'rgba(0,0,0,.08)'; ctx.fillRect(0, y, cw * 0.27, 2); }
  FX.poly(ctx, [-10, ch * 0.24, cw * 0.14, ch * 0.08, cw * 0.29, ch * 0.24]); fill('#7a3a3a');
  door({ x: d.x + d.w * 0.15, y: d.y + d.h * 0.12, w: d.w * 0.7, h: d.h * 0.88 }, '#2e7d5a', true);
  FX.glow(ctx, d.x + d.w * 0.5, d.y + d.h * 0.05, 26, '#ffe082', 0.6); FX.disc(ctx, d.x + d.w * 0.5, d.y + d.h * 0.05, 6); fill('#fff3c4', 1.5);
  // hydrant
  const h = rect('street', 'hydrant', cw, ch), hx = h.x + h.w / 2, hb = h.y + h.h, hw = Math.min(h.w * 0.6, 40);
  FX.shadow(ctx, hx, hb, hw * 0.7, 6, 0.35);
  FX.box(ctx, hx - hw / 2, h.y + h.h * 0.3, hw, h.h * 0.7, 6); fill(FX.fade(ctx, hx - hw / 2, 0, hx + hw / 2, 0, ['#ef5350', '#b71c1c']));
  FX.disc(ctx, hx, h.y + h.h * 0.3, hw * 0.5, hw * 0.35); fill('#e53935');
  FX.box(ctx, hx - hw * 0.8, h.y + h.h * 0.5, hw * 1.6, hw * 0.35, 4); fill('#c62828');
  // for sale sign
  const g = rect('street', 'sign', cw, ch);
  FX.box(ctx, g.x + g.w * 0.45, g.y + g.h * 0.2, g.w * 0.1, g.h * 0.8, 2); fill('#8d6e63', 2);
  FX.box(ctx, g.x + g.w * 0.02, g.y + g.h * 0.15, g.w * 0.96, g.h * 0.38, 6); fill('#fafafa');
  FX.text(ctx, 'FOR', g.x + g.w / 2, g.y + g.h * 0.28, { size: Math.min(18, g.w * 0.2), weight: 900, font: FONT, color: '#c62828' });
  FX.text(ctx, 'SALE', g.x + g.w / 2, g.y + g.h * 0.45, { size: Math.min(22, g.w * 0.25), weight: 900, font: FONT, color: '#c62828' });
  // street lamp
  ctx.fillStyle = '#2a2430'; ctx.fillRect(cw * 0.93, ch * 0.3, 6, ch * 0.52);
  FX.glow(ctx, cw * 0.933, ch * 0.3, 60, '#ffe082', 0.5); FX.disc(ctx, cw * 0.933, ch * 0.3, 10); fill('#fff3c4', 2);
  // Tabby
  const c = rect('street', 'tabby', cw, ch);
  cat(c.x + c.w * 0.45, c.y + c.h * 0.85, Math.min(c.w / 110, c.h / 90), t, true);
}
function living(s, cw, ch, t) {
  wallpaper(cw, ch * 0.78, '#6a4a5e', '#74536a', 22);
  ctx.fillStyle = '#4a2e3a'; ctx.fillRect(0, ch * 0.7, cw, ch * 0.08);
  floor(cw, ch, ch * 0.78, '#8a5a3a', '#5a3a22');
  const w = rect('living', 'window', cw, ch);
  windowPane(w.x + 6, w.y + 6, w.w - 12, Math.min(w.h * 0.62, ch * 0.4 - w.y), ['#1a2a50', '#3a4a7a']);
  FX.disc(ctx, w.x + w.w * 0.7, w.y + w.h * 0.18, 8); ctx.fillStyle = '#fff8e1'; ctx.fill();
  door(rect('living', 'door_kitchen', cw, ch), '#a1887f', false);
  door(rect('living', 'door_bed', cw, ch), '#8d6e63', true);
  const tv = rect('living', 'tv', cw, ch);
  FX.box(ctx, tv.x + tv.w * 0.1, tv.y + tv.h, tv.w * 0.8, ch * 0.2, 4); fill('#5d4037');               // cabinet
  FX.box(ctx, tv.x, tv.y, tv.w, tv.h, 10); fill('#3e2723');
  FX.box(ctx, tv.x + tv.w * 0.08, tv.y + tv.h * 0.1, tv.w * 0.7, tv.h * 0.8, 14); fill(FX.fade(ctx, 0, tv.y, 0, tv.y + tv.h, ['#90caf9', '#4a6a9a']), 2);
  if (!FX.view.calm) for (let i = 0; i < 6; i++) { ctx.fillStyle = `rgba(255,255,255,${0.05 + Math.random() * 0.08})`; ctx.fillRect(tv.x + tv.w * 0.1, tv.y + tv.h * (0.15 + i * 0.12), tv.w * 0.66, 2); }
  for (let i = 0; i < 2; i++) { FX.disc(ctx, tv.x + tv.w * 0.89, tv.y + tv.h * (0.35 + i * 0.3), 5); fill('#bcaaa4', 1.5); }
  const sf = rect('living', 'sofa', cw, ch);
  FX.shadow(ctx, sf.x + sf.w / 2, sf.y + sf.h, sf.w * 0.55, 10, 0.35);
  FX.box(ctx, sf.x, sf.y + sf.h * 0.05, sf.w, sf.h * 0.55, 18); fill('#7e57c2');                     // back
  FX.box(ctx, sf.x + sf.w * 0.1, sf.y + sf.h * 0.45, sf.w * 0.8, sf.h * 0.3, 10); fill('#9575cd');
  ctx.strokeStyle = 'rgba(0,0,0,.25)'; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(sf.x + sf.w / 2, sf.y + sf.h * 0.48); ctx.lineTo(sf.x + sf.w / 2, sf.y + sf.h * 0.72); ctx.stroke();
  for (const sd of [0, 1]) { FX.box(ctx, sf.x + sd * (sf.w - sf.w * 0.14), sf.y + sf.h * 0.3, sf.w * 0.14, sf.h * 0.5, 12); fill('#673ab7'); }
  for (const sd of [0.15, 0.85]) { ctx.fillStyle = INK; ctx.fillRect(sf.x + sf.w * sd - 3, sf.y + sf.h * 0.8, 6, sf.h * 0.12); }
  const gd = rect('living', 'door_garden', cw, ch);                                                  // glass garden door, set in the floor's front
  FX.box(ctx, gd.x, gd.y, gd.w, gd.h, 4); fill('#e8dcc6');
  FX.box(ctx, gd.x + 6, gd.y + 6, gd.w - 12, gd.h - 6, 2); fill(FX.fade(ctx, 0, gd.y, 0, gd.y + gd.h, ['#4a6a3a', '#2c3a24']), 2);
  FX.text(ctx, 'GARDEN', gd.x + gd.w / 2, gd.y + gd.h * 0.55, { size: Math.min(14, gd.w * 0.14), weight: 900, font: FONT, color: '#e8f5e9', line: INK, width: 3 });
  FX.disc(ctx, cw * 0.33, ch * 0.2, 26, 20); fill('#ffd54f'); FX.text(ctx, '☺', cw * 0.33, ch * 0.215, { size: 22, weight: 900, font: FONT, color: INK });   // framed picture
}
function kitchen(s, cw, ch, t) {
  ctx.fillStyle = '#e8dcc0'; ctx.fillRect(0, 0, cw, ch * 0.78);
  ctx.strokeStyle = 'rgba(0,0,0,.08)'; ctx.lineWidth = 1;
  for (let x = 0; x < cw; x += 30) { ctx.beginPath(); ctx.moveTo(x, ch * 0.3); ctx.lineTo(x, ch * 0.78); ctx.stroke(); }
  for (let y = ch * 0.3; y < ch * 0.78; y += 30) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(cw, y); ctx.stroke(); }
  ctx.fillStyle = '#a0806a'; ctx.fillRect(0, ch * 0.29, cw, 5);
  floor(cw, ch, ch * 0.78, '#b08a5a', '#7a5a3a');
  for (let x = 0; x < cw; x += 60) for (let y = ch * 0.78; y < ch; y += 30) { if (((x / 60) + Math.round((y - ch * 0.78) / 30)) % 2) { ctx.fillStyle = 'rgba(255,255,255,.08)'; ctx.fillRect(x, y, 60, 30); } }
  for (let i = 0; i < 3; i++) { FX.box(ctx, cw * (0.38 + i * 0.13), ch * 0.08, cw * 0.11, ch * 0.16, 6); fill('#c8a070'); FX.disc(ctx, cw * (0.38 + i * 0.13) + cw * 0.09, ch * 0.16, 3); fill('#5d4037', 1); }
  const f = rect('kitchen', 'fridge', cw, ch);
  FX.shadow(ctx, f.x + f.w / 2, f.y + f.h, f.w * 0.6, 8, 0.35);
  FX.box(ctx, f.x, f.y, f.w, f.h, 12); fill(FX.fade(ctx, f.x, 0, f.x + f.w, 0, ['#ffffff', '#cfd8dc']));
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(f.x, f.y + f.h * 0.35); ctx.lineTo(f.x + f.w, f.y + f.h * 0.35); ctx.stroke();
  for (const y of [0.2, 0.55]) { FX.box(ctx, f.x + f.w * 0.82, f.y + f.h * y, 6, f.h * 0.12, 3); fill('#90a4ae', 1.5); }
  if (s.flags.fridge_open) { FX.box(ctx, f.x + f.w * 0.08, f.y + f.h * 0.4, f.w * 0.84, f.h * 0.55, 6); fill('#fffde7', 2); FX.glow(ctx, f.x + f.w / 2, f.y + f.h * 0.6, f.w * 0.6, '#fffde7', 0.4); }
  ['#ff7043', '#ffd54f', '#66bb6a'].forEach((c, i) => { FX.disc(ctx, f.x + f.w * (0.25 + i * 0.2), f.y + f.h * 0.12, 5); fill(c, 1.5); });   // magnets
  const c = rect('kitchen', 'counter', cw, ch);
  FX.box(ctx, c.x, c.y + c.h * 0.15, c.w, c.h * 0.85, 4); fill('#8d6e4a');
  for (let i = 0; i < 3; i++) { ctx.strokeStyle = 'rgba(0,0,0,.3)'; ctx.lineWidth = 2; ctx.strokeRect(c.x + c.w * (0.04 + i * 0.32), c.y + c.h * 0.3, c.w * 0.28, c.h * 0.6); }
  FX.box(ctx, c.x - 6, c.y + c.h * 0.08, c.w + 12, c.h * 0.12, 3); fill('#eceff1');
  FX.disc(ctx, c.x + c.w * 0.2, c.y + c.h * 0.02, c.w * 0.07, c.h * 0.07); fill('#fff', 2);            // plate
  FX.box(ctx, c.x + c.w * 0.6, c.y - c.h * 0.1, c.w * 0.05, c.h * 0.18, 3); fill('#e53935', 2);         // ketchup
  const st = rect('kitchen', 'stove', cw, ch);
  FX.box(ctx, st.x, st.y + st.h * 0.2, Math.min(st.w, rect('kitchen', 'door_living', cw, ch).x - st.x - 4), st.h * 0.8, 6); fill('#eceff1');
  for (const dx of [0.25, 0.6]) { FX.disc(ctx, st.x + st.w * dx, st.y + st.h * 0.24, st.w * 0.12, 5); fill('#424242', 2); }
  FX.box(ctx, st.x + st.w * 0.1, st.y + st.h * 0.42, st.w * 0.6, st.h * 0.4, 4); fill('#37474f', 2);
  FX.glow(ctx, st.x + st.w * 0.4, st.y + st.h * 0.62, st.w * 0.3, '#ff7043', 0.25);
  door(rect('kitchen', 'door_living', cw, ch), '#a1887f', false);
}
function bedroom(s, cw, ch, t) {
  wallpaper(cw, ch * 0.78, '#3c3a5a', '#423f62', 30);
  for (let i = 0; i < 26; i++) { FX.text(ctx, '★', FX.rnd(i) * cw, FX.rnd(i * 3) * ch * 0.7, { size: 10, weight: 900, font: FONT, color: 'rgba(255,235,160,.25)' }); }
  floor(cw, ch, ch * 0.78, '#6a4a6a', '#3a2a3a');
  FX.disc(ctx, cw * 0.5, ch * 0.9, cw * 0.2, ch * 0.06); ctx.fillStyle = '#5c6bc0'; ctx.fill();          // round rug
  const p = rect('bedroom', 'poster', cw, ch);
  FX.box(ctx, p.x, p.y, p.w, p.h, 4); fill(FX.fade(ctx, 0, p.y, 0, p.y + p.h, ['#1a237e', '#3949ab']));
  const rx = p.x + p.w / 2, ry = p.y + p.h * 0.5, rk = Math.min(p.w, p.h) / 100;
  ctx.save(); ctx.translate(rx, ry); ctx.rotate(-0.5); ctx.scale(rk, rk);
  FX.poly(ctx, [0, -40, 12, -18, 12, 22, -12, 22, -12, -18]); fill('#eceff1', 2);
  FX.poly(ctx, [-12, 8, -22, 26, -12, 22]); fill('#e53935', 2); FX.poly(ctx, [12, 8, 22, 26, 12, 22]); fill('#e53935', 2);
  FX.disc(ctx, 0, -8, 6); fill('#4fc3f7', 2); FX.poly(ctx, [-8, 22, 0, 40, 8, 22]); fill('#ffb300', 1.5);
  ctx.restore();
  FX.text(ctx, 'TO THE MOON', rx, p.y + p.h - 10, { size: Math.min(12, p.w * 0.1), weight: 900, font: FONT, color: '#ffd54f' });
  const b = rect('bedroom', 'bed', cw, ch);
  FX.shadow(ctx, b.x + b.w / 2, b.y + b.h, b.w * 0.55, 10, 0.35);
  FX.box(ctx, b.x, b.y, b.w * 0.12, b.h, 8); fill('#8d6e63');                                         // headboard
  FX.box(ctx, b.x + b.w * 0.06, b.y + b.h * 0.42, b.w * 0.94, b.h * 0.42, 8); fill('#8d6e63');
  FX.box(ctx, b.x + b.w * 0.1, b.y + b.h * 0.3, b.w * 0.86, b.h * 0.32, 10); fill('#e3f2fd');
  FX.box(ctx, b.x + b.w * 0.32, b.y + b.h * 0.26, b.w * 0.66, b.h * 0.38, 12); fill(FX.fade(ctx, 0, b.y, 0, b.y + b.h * 0.6, ['#ef5350', '#c62828']));
  FX.box(ctx, b.x + b.w * 0.12, b.y + b.h * 0.18, b.w * 0.2, b.h * 0.18, 10); fill('#fff');
  const tb = rect('bedroom', 'toybox', cw, ch);
  FX.box(ctx, tb.x, tb.y + tb.h * 0.25, tb.w, tb.h * 0.75, 6); fill('#ffb74d');
  FX.box(ctx, tb.x - 4, tb.y + tb.h * 0.15, tb.w + 8, tb.h * 0.16, 5); fill('#fb8c00');
  FX.text(ctx, 'TOYS', tb.x + tb.w / 2, tb.y + tb.h * 0.7, { size: Math.min(16, tb.w * 0.16), weight: 900, font: FONT, color: '#fff', line: INK, width: 3 });
  FX.disc(ctx, tb.x + tb.w * 0.8, tb.y + tb.h * 0.05, tb.w * 0.09); fill('#42a5f5', 2);                // a ball on top
  door(rect('bedroom', 'door_living2', cw, ch), '#8d6e63', false);
}
function backyard(s, cw, ch, t) {
  ctx.fillStyle = FX.fade(ctx, 0, 0, 0, ch * 0.7, ['#0f1a30', '#2a3a5a', '#4a5a4a']); ctx.fillRect(0, 0, cw, ch);
  for (let i = 0; i < 40; i++) { ctx.fillStyle = `rgba(255,255,255,${0.3 + FX.rnd(i) * 0.5})`; ctx.fillRect(FX.rnd(i * 3) * cw, FX.rnd(i * 7) * ch * 0.4, 2, 2); }
  FX.glow(ctx, cw * 0.18, ch * 0.13, 80, '#e3f2fd', 0.35); FX.disc(ctx, cw * 0.18, ch * 0.13, 24); ctx.fillStyle = '#fffde7'; ctx.fill();
  ctx.fillStyle = '#26361f'; ctx.fillRect(0, ch * 0.62, cw, ch);                                           // lawn
  ctx.fillStyle = FX.fade(ctx, 0, ch * 0.62, 0, ch, ['#3a5a2a', '#22361a']); ctx.fillRect(0, ch * 0.66, cw, ch);
  ctx.fillStyle = '#5d4a3a';                                                                                // fence
  for (let x = 0; x < cw; x += 26) { FX.poly(ctx, [x, ch * 0.66, x, ch * 0.5, x + 10, ch * 0.47, x + 20, ch * 0.5, x + 20, ch * 0.66]); ctx.fill(); }
  ctx.fillRect(0, ch * 0.53, cw, 6); ctx.fillRect(0, ch * 0.61, cw, 6);
  const sh = rect('backyard', 'shed', cw, ch);
  FX.box(ctx, sh.x, sh.y + sh.h * 0.25, sh.w, sh.h * 0.75, 3); fill('#8d6e63');
  for (let x = sh.x + 12; x < sh.x + sh.w; x += 14) { ctx.fillStyle = 'rgba(0,0,0,.15)'; ctx.fillRect(x, sh.y + sh.h * 0.27, 2, sh.h * 0.72); }
  FX.poly(ctx, [sh.x - 10, sh.y + sh.h * 0.28, sh.x + sh.w / 2, sh.y, sh.x + sh.w + 10, sh.y + sh.h * 0.28]); fill('#5d4037');
  door({ x: sh.x + sh.w * 0.35, y: sh.y + sh.h * 0.45, w: sh.w * 0.3, h: sh.h * 0.55 }, '#6d4c41', true);
  const g = rect('backyard', 'gate', cw, ch);
  ctx.fillStyle = '#4e342e'; ctx.fillRect(g.x, g.y + g.h * 0.2, g.w * 0.12, g.h * 0.8); ctx.fillRect(g.x + g.w * 0.88, g.y + g.h * 0.2, g.w * 0.12, g.h * 0.8);
  ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.strokeRect(g.x, g.y + g.h * 0.2, g.w * 0.12, g.h * 0.8); ctx.strokeRect(g.x + g.w * 0.88, g.y + g.h * 0.2, g.w * 0.12, g.h * 0.8);
  for (let i = 0; i < 5; i++) { FX.box(ctx, g.x + g.w * (0.14 + i * 0.145), g.y + g.h * 0.32, g.w * 0.11, g.h * 0.66, 3); fill('#a1887f', 1.8); }
  ctx.strokeStyle = '#6d4c41'; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(g.x + g.w * 0.12, g.y + g.h * 0.5); ctx.lineTo(g.x + g.w * 0.88, g.y + g.h * 0.5); ctx.stroke();
  const tr = rect('backyard', 'tree', cw, ch);
  FX.shadow(ctx, tr.x + tr.w / 2, tr.y + tr.h + ch * 0.04, tr.w * 0.6, 12, 0.4);
  FX.poly(ctx, [tr.x + tr.w * 0.4, tr.y + tr.h + ch * 0.04, tr.x + tr.w * 0.44, tr.y + tr.h * 0.3, tr.x + tr.w * 0.56, tr.y + tr.h * 0.3, tr.x + tr.w * 0.62, tr.y + tr.h + ch * 0.04]);
  fill(FX.fade(ctx, tr.x + tr.w * 0.4, 0, tr.x + tr.w * 0.62, 0, ['#6d4c41', '#3e2723']));
  ctx.strokeStyle = '#4e342e'; ctx.lineWidth = Math.max(6, tr.w * 0.05);                                   // branch toward the balloon
  ctx.beginPath(); ctx.moveTo(tr.x + tr.w * 0.55, tr.y + tr.h * 0.45); ctx.quadraticCurveTo(tr.x + tr.w * 0.9, tr.y + tr.h * 0.4, tr.x + tr.w * 1.08, tr.y + tr.h * 0.5); ctx.stroke();
  for (let i = 0; i < 7; i++) {
    const a = i / 7 * TAU, x = tr.x + tr.w / 2 + Math.cos(a) * tr.w * 0.32, y = tr.y + tr.h * 0.25 + Math.sin(a) * tr.h * 0.16;
    FX.disc(ctx, x, y, tr.w * 0.26, tr.h * 0.2); fill(i % 2 ? '#2e5a26' : '#386a2e');
  }
  FX.disc(ctx, tr.x + tr.w / 2, tr.y + tr.h * 0.22, tr.w * 0.32, tr.h * 0.22); fill('#447a36');
  for (let i = 0; i < 14; i++) { FX.disc(ctx, tr.x + tr.w * (0.2 + FX.rnd(i) * 0.6), tr.y + tr.h * (0.08 + FX.rnd(i * 5) * 0.3), 3); ctx.fillStyle = '#8bc34a'; ctx.fill(); }
  if (!s.flags.got_balloon && !s.inventory.includes('balloon')) {
    const bl = rect('backyard', 'balloon', cw, ch);
    balloon(bl.x + bl.w / 2, bl.y + bl.h * 0.35, Math.min(bl.w * 0.32, bl.h * 0.3), t, [tr.x + tr.w * 1.05, tr.y + tr.h * 0.49]);
  }
  door(rect('backyard', 'door_house', cw, ch), '#a1887f', false);
}
const SCENE_ART = { street, living, kitchen, bedroom, backyard };

// ---------- hotspots and UI ----------
function hotspots(s, cw, ch, hover, t) {
  for (const h of SCENES[s.sceneId].hotspots) {
    const x = h.x * cw, y = h.y * ch, w = h.w * cw, hh = h.h * ch, on = hover && hover.id === h.id;
    if (!on && s.icon === 'walk') continue;
    ctx.save();
    if (on) { ctx.shadowColor = '#ffe9a0'; ctx.shadowBlur = 14; }
    ctx.strokeStyle = on ? '#ffe9a0' : s.icon === 'look' ? 'rgba(255,233,160,.35)' : 'rgba(255,255,255,.2)';
    ctx.lineWidth = on ? 2.5 : 1.2; ctx.setLineDash(on ? [] : [6, 5]);
    FX.box(ctx, x, y, w, hh, 10); ctx.stroke(); ctx.restore();
    if (on) {
      ctx.font = `900 14px ${FONT}`; const tw = ctx.measureText(h.label).width + 22, tx = Math.max(6, Math.min(cw - tw - 6, x + w / 2 - tw / 2)), ty = Math.max(BAR_H + 6, y - 32);
      FX.box(ctx, tx, ty, tw, 26, 13); FX.ink(ctx, 'rgba(30,22,38,.9)', 2, '#ffe9a0');
      FX.text(ctx, h.label, tx + tw / 2, ty + 18, { size: 14, weight: 900, font: FONT, color: '#ffe9a0' });
    }
  }
}
function verbIcon(ic, x, y, c) {
  ctx.strokeStyle = c; ctx.fillStyle = c; ctx.lineWidth = 2.2;
  if (ic === 'walk') { FX.box(ctx, x - 9, y - 2, 18, 8, 4); ctx.fill(); FX.box(ctx, x - 9, y - 8, 9, 10, 4); ctx.fill(); }
  else if (ic === 'look') { ctx.beginPath(); ctx.moveTo(x - 11, y); ctx.quadraticCurveTo(x, y - 10, x + 11, y); ctx.quadraticCurveTo(x, y + 10, x - 11, y); ctx.stroke(); FX.disc(ctx, x, y, 3.5); ctx.fill(); }
  else if (ic === 'talk') { FX.box(ctx, x - 11, y - 8, 22, 13, 6); ctx.stroke(); FX.poly(ctx, [x - 5, y + 4, x - 8, y + 10, x + 1, y + 4]); ctx.fill(); }
  else { FX.box(ctx, x - 7, y - 3, 14, 11, 4); ctx.fill(); for (let i = 0; i < 4; i++) { FX.box(ctx, x - 7 + i * 3.8, y - 10 + (i === 0 ? 5 : 0), 3, 9, 1.5); ctx.fill(); } }
}
function itemIcon(id, x, y) {
  const c = { hotdog: '#e57373', fish: '#90a4ae', deluxe: '#ff8a65', book: '#8d6e63', key: '#ffca28', balloon: '#e53935', sandwich: '#ffe082' }[id] || '#fff';
  if (id === 'key') { ctx.strokeStyle = c; ctx.lineWidth = 2.5; ctx.beginPath(); ctx.arc(x - 4, y, 3.5, 0, TAU); ctx.moveTo(x, y); ctx.lineTo(x + 8, y); ctx.lineTo(x + 8, y + 3); ctx.stroke(); return; }
  if (id === 'balloon') { FX.disc(ctx, x, y - 1, 6, 7); FX.ink(ctx, c, 1.2, INK); return; }
  if (id === 'book') { FX.box(ctx, x - 7, y - 6, 14, 12, 2); FX.ink(ctx, c, 1.2, INK); return; }
  if (id === 'fish') { FX.disc(ctx, x - 1, y, 7, 4); FX.ink(ctx, c, 1.2, INK); FX.poly(ctx, [x + 5, y, x + 9, y - 4, x + 9, y + 4]); ctx.fill(); return; }
  FX.box(ctx, x - 8, y - 4, 16, 8, 4); FX.ink(ctx, '#ffcc80', 1.2, INK); FX.box(ctx, x - 6, y - 2, 12, 4, 2); ctx.fillStyle = c; ctx.fill();
}
function ui(s, cw, ch, t) {
  ctx.fillStyle = FX.fade(ctx, 0, 0, 0, BAR_H, ['rgba(30,22,38,.92)', 'rgba(20,14,26,.92)']); ctx.fillRect(0, 0, cw, BAR_H);
  ctx.fillStyle = '#c89050'; ctx.fillRect(0, BAR_H - 2, cw, 2);
  const slot = cw * 0.09;
  ICONS.forEach((ic, i) => {
    const cx = cw * 0.12 + (i + 0.5) * slot, active = s.icon === ic && !s.invItem;
    FX.box(ctx, cx - slot / 2 + 3, 4, slot - 6, BAR_H - 10, 8); FX.ink(ctx, active ? '#ffe9a0' : 'rgba(255,255,255,.06)', 1.5, active ? '#c89050' : 'rgba(255,255,255,.15)');
    const col = active ? INK : '#d8cfa0';
    if (slot > 70) { verbIcon(ic, cx - 18, 19, col); FX.text(ctx, ic.toUpperCase(), cx + 4, 23.5, { size: 11, weight: 900, font: FONT, align: 'left', color: col }); }
    else verbIcon(ic, cx, 19, col);
  });
  FX.text(ctx, SCENES[s.sceneId].name, cw - 16, 26, { size: 15, weight: 900, font: FONT, align: 'right', color: '#e8d8a0' });
  FX.text(ctx, 'Oak Tree Balloon', 16, 26, { size: 13, weight: 900, font: FONT, align: 'left', color: '#c89050', fit: cw * 0.12 - 24 });
  // inventory rows sit exactly where game.js reads them
  const invX = cw - 190, n = s.inventory.length, ph = 34 + Math.max(1, n) * INV_ROW_H + 12;
  FX.box(ctx, invX - 10, BAR_H + 8, 180, ph, 12); FX.ink(ctx, 'rgba(30,22,38,.85)', 1.5, '#c89050');
  FX.text(ctx, 'POCKETS', invX, BAR_H + 28, { size: 12, weight: 900, font: FONT, align: 'left', color: '#c89050' });
  s.inventory.forEach((id, i) => {
    const y = INV_ROW0 + i * INV_ROW_H, sel = s.invItem === id;
    if (sel) { FX.box(ctx, invX - 6, y + 1, 172, INV_ROW_H - 2, 8); FX.ink(ctx, '#ffe9a0', 1.2, '#c89050'); }
    itemIcon(id, invX + 10, y + INV_ROW_H / 2);
    FX.text(ctx, D.ITEMS[id].name, invX + 26, y + 15.5, { size: 12, weight: 700, font: FONT, align: 'left', color: sel ? INK : '#e0d8c0' });
  });
  if (!n) FX.text(ctx, 'empty', invX + 4, INV_ROW0 + 15, { size: 12, weight: 700, font: FONT, align: 'left', color: '#7a6a8a' });
  if (s.invItem) FX.text(ctx, `Use ${D.ITEMS[s.invItem].name} on…`, cw / 2, BAR_H + 26, { size: 15, weight: 900, font: FONT, color: '#ffe9a0', line: INK, width: 4 });
  if (s.msgT > 0 && s.msg && !s.dialog) {
    ctx.globalAlpha = Math.min(1, s.msgT * 2);
    ctx.font = `700 15px ${FONT}`; const w = Math.min(cw - 30, ctx.measureText(s.msg).width + 40);
    FX.box(ctx, cw / 2 - w / 2, ch - 78, w, 36, 18); FX.ink(ctx, 'rgba(30,22,38,.9)', 2, '#c89050');
    FX.text(ctx, s.msg, cw / 2, ch - 54.5, { size: 15, weight: 700, font: FONT, color: '#fff3d6', fit: w - 24 });
    ctx.globalAlpha = 1;
  }
  if (s.dialog) dialog(s, cw, ch, t);
}
function dialog(s, cw, ch, t) {
  const bh = 150, x = cw * 0.1, y = ch - bh - 10, w = cw * 0.8;
  FX.box(ctx, x, y, w, bh, 14); FX.ink(ctx, 'rgba(26,18,32,.95)', 2.5, '#c89050');
  const tabby = s.dialog.who === 'tabby', pw = Math.min(110, w * 0.18);
  FX.box(ctx, x + 12, y + 12, pw, bh - 24, 10); FX.ink(ctx, tabby ? '#3e5a3a' : '#4a3a5a', 2, '#c89050');
  ctx.save(); FX.box(ctx, x + 12, y + 12, pw, bh - 24, 10); ctx.clip();
  if (tabby) cat(x + 12 + pw * 0.4, y + bh - 16, pw / 80, t, true);
  else {                                                                              // the talking sofa
    const sx = x + 12 + pw / 2, sy = y + bh - 30, k = pw / 100;
    FX.box(ctx, sx - 42 * k, sy - 46 * k, 84 * k, 40 * k, 12 * k); fill('#7e57c2');
    FX.box(ctx, sx - 34 * k, sy - 16 * k, 68 * k, 22 * k, 8 * k); fill('#9575cd');
    for (const d of [-1, 1]) { FX.disc(ctx, sx + d * 14 * k, sy - 30 * k, 5 * k); ctx.fillStyle = '#fff'; ctx.fill(); FX.disc(ctx, sx + d * 14 * k, sy - 29 * k, 2.4 * k); ctx.fillStyle = INK; ctx.fill(); }
    ctx.strokeStyle = INK; ctx.lineWidth = 2; ctx.beginPath(); ctx.arc(sx, sy - 22 * k, 7 * k, 0.2, Math.PI - 0.2); ctx.stroke();
  }
  ctx.restore();
  const tx = x + 24 + pw, tw = w - pw - 40;
  FX.text(ctx, tabby ? 'Tabby' : 'The Sofa', tx, y + 30, { size: 16, weight: 900, font: FONT, align: 'left', color: '#ffe9a0' });
  FX.text(ctx, 'click / Enter — next', x + w - 16, y + 28, { size: 11, weight: 700, font: FONT, align: 'right', color: '#9e8fb8' });
  ctx.fillStyle = '#f3ecdc'; ctx.font = `700 15px ${FONT}`; ctx.textAlign = 'left'; ctx.textBaseline = 'alphabetic';
  const end = wrap(s.dialog.text, tx, y + 56, tw, 20);
  s.dialog.options.forEach((o, i) => {
    const cur = i === s.dialog.idx;
    FX.text(ctx, (cur ? '▸ ' : '   ') + o.q, tx, Math.max(end + 8, y + 104) + i * 17, { size: 12, weight: cur ? 900 : 700, font: FONT, align: 'left', color: cur ? '#ffe9a0' : '#8a7a9a', fit: tw });
  });
}
function wrap(text, x, y, maxW, lh) {
  let line = '', yy = y;
  for (const w of text.split(' ')) {
    const test = line ? line + ' ' + w : w;
    if (ctx.measureText(test).width > maxW && line) { ctx.fillText(line, x, yy); yy += lh; line = w; } else line = test;
  }
  if (line) ctx.fillText(line, x, yy);
  return yy;
}

function cover(cw, ch, t, ending) {
  backyard({ flags: { got_balloon: ending }, inventory: [] }, cw, ch, t);   // the backyard as a book cover
  ctx.fillStyle = ending ? 'rgba(255,183,77,.25)' : 'rgba(10,8,20,.35)'; ctx.fillRect(0, 0, cw, ch);
  const k = Math.min(cw / 1000, ch / 650);
  boy(cw * 0.3, ch * 0.9, k * 1.5, t);
  cat(cw * 0.42, ch * 0.9, k * 0.9, t, true);
  if (ending) balloon(cw * 0.3 + 40 * k, ch * 0.9 - 260 * k, 34 * k, t, [cw * 0.3 + 28 * k, ch * 0.9 - 60 * k * 1.5]);
  return k;
}
function draw(s, hover, now) {
  const { v, cw, ch } = begin(), t = v.t;
  if (s.scene === 'title') {
    cover(cw, ch, t, false);
    const w = Math.min(620, cw - 30), y = Math.max(BAR_H, ch * 0.05);      // top left, clear of the oak and its balloon
    const px = Math.max(15, Math.min(cw - w - 15, cw * 0.05));
    FX.box(ctx, px, y, w, 270, 18); FX.ink(ctx, 'rgba(30,22,38,.88)', 3, '#c89050');
    FX.text(ctx, 'NED & BISCUIT IN', px + w / 2, y + 52, { size: 22, weight: 900, font: FONT, color: '#e8d8a0' });
    FX.text(ctx, 'OAK TREE BALLOON', px + w / 2, y + 108, { size: Math.min(54, w / 10), weight: 900, font: FONT, color: '#ff7043', line: INK, width: 8, fit: w - 30 });
    FX.text(ctx, 'One boy, one cat, one lost balloon', px + w / 2, y + 146, { size: 16, weight: 700, font: FONT, color: '#d8cfa0' });
    FX.text(ctx, 'Point and click: Walk / Look / Talk / Use, pockets on the right,', px + w / 2, y + 180, { size: 13, weight: 700, font: FONT, color: '#b0a6c8', fit: w - 30 });
    FX.text(ctx, 'dialog choices and item combining.', px + w / 2, y + 199, { size: 13, weight: 700, font: FONT, color: '#b0a6c8', fit: w - 30 });
    ctx.globalAlpha = v.calm ? 1 : 0.65 + Math.sin(t * 3) * 0.35;
    FX.text(ctx, 'Click anywhere or press Enter to begin', px + w / 2, y + 240, { size: 16, weight: 900, font: FONT, color: '#ffe9a0' });
    ctx.globalAlpha = 1;
    return;
  }
  if (s.scene === 'ending') {
    cover(cw, ch, t, true);
    const w = Math.min(600, cw - 30), px = Math.max(15, Math.min(cw - w - 15, cw * 0.62 - w / 2)), y = ch * 0.18;
    FX.box(ctx, px, y, w, 240, 18); FX.ink(ctx, 'rgba(30,22,38,.88)', 3, '#8bc34a');
    FX.text(ctx, 'CHAPTER 1 COMPLETE', px + w / 2, y + 62, { size: Math.min(40, w / 14), weight: 900, font: FONT, color: '#aed581', line: INK, width: 6 });
    ['Biscuit has her balloon back. Ned has proven', 'he can be useful for something other than', 'losing keys.'].forEach((l, i) =>
      FX.text(ctx, l, px + w / 2, y + 108 + i * 24, { size: 16, weight: 700, font: FONT, color: '#efe6d0', fit: w - 30 }));
    ctx.globalAlpha = v.calm ? 1 : 0.65 + Math.sin(t * 3) * 0.35;
    FX.text(ctx, 'Press Enter or click to play again', px + w / 2, y + 208, { size: 15, weight: 900, font: FONT, color: '#ffe9a0' });
    ctx.globalAlpha = 1;
    return;
  }
  (SCENE_ART[s.sceneId] || street)(s, cw, ch, t);
  const k = Math.min(cw / 1000, ch / 650);
  boy(cw * (NED_X[s.sceneId] || 0.5), ch * 0.92, k * 1.3, t);                 // Ned stands in a free spot
  FX.vignette(ctx, 0.35);
  hotspots(s, cw, ch, hover, t);
  ui(s, cw, ch, t);
}

root.LM_RENDER = { draw, resize, SCENES };
})(typeof window !== 'undefined' ? window : globalThis);
