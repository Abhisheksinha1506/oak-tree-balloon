// Oak Tree Balloon — canvas renderer.
// Storybook point-and-click: layered painted scenes per location,
// animated Tabby, expressive Ned, hotspot highlights, icon bar,
// inventory panel and dialog trees. Same draw(s, hover, now) API.
(function (root) {
'use strict';
const D = root.LM_DATA;
const { SCENES, ICONS, ITEMS } = D;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

let TT = 0;

function resize() {
  canvas.width = canvas.clientWidth * devicePixelRatio;
  canvas.height = canvas.clientHeight * devicePixelRatio;
}

const ICON_GLYPHS = { walk: 'W', look: 'E', talk: 'T', use: 'U' };
const ICON_TINT = { walk: '#8fd0ff', look: '#ffe9a0', talk: '#9fe8a0', use: '#ffb0a0' };

function hash(x, y) {
  let h = (x * 374761393 + y * 668265263) | 0;
  h = (h ^ (h >> 13)) * 1274126177;
  return ((h ^ (h >> 16)) >>> 0) / 4294967296;
}

function wood(c, x, y, w, h, base, dark) {
  c.fillStyle = base; c.fillRect(x, y, w, h);
  c.strokeStyle = dark; c.lineWidth = 1;
  for (let i = 1; i < 4; i++) { c.beginPath(); c.moveTo(x, y + h * i / 4); c.lineTo(x + w, y + h * i / 4); c.stroke(); }
}

function houseBody(c, x, y, w, h, wall, roof) {
  // wall
  c.fillStyle = wall; c.fillRect(x, y + h * 0.25, w, h * 0.75);
  // roof
  c.fillStyle = roof;
  c.beginPath(); c.moveTo(x - w * 0.06, y + h * 0.28); c.lineTo(x + w / 2, y); c.lineTo(x + w * 1.06, y + h * 0.28); c.closePath(); c.fill();
  c.fillStyle = 'rgba(0,0,0,0.25)';
  c.beginPath(); c.moveTo(x + w / 2, y); c.lineTo(x + w * 1.06, y + h * 0.28); c.lineTo(x + w / 2, y + h * 0.28); c.closePath(); c.fill();
  // door + windows
  c.fillStyle = '#3a2c22'; c.fillRect(x + w * 0.42, y + h * 0.62, w * 0.16, h * 0.38);
  c.fillStyle = '#ffd880';
  c.fillRect(x + w * 0.12, y + h * 0.42, w * 0.18, h * 0.2);
  c.fillRect(x + w * 0.7, y + h * 0.42, w * 0.18, h * 0.2);
  c.strokeStyle = 'rgba(0,0,0,0.5)'; c.strokeRect(x + w * 0.12, y + h * 0.42, w * 0.18, h * 0.2);
  c.strokeRect(x + w * 0.7, y + h * 0.42, w * 0.18, h * 0.2);
  c.beginPath(); c.moveTo(x + w * 0.21, y + h * 0.42); c.lineTo(x + w * 0.21, y + h * 0.62); c.stroke();
}

// ---------- scenes ----------
function drawStreet(c, cw, ch, t) {
  // dusk sky with sun low
  const g = c.createLinearGradient(0, 0, 0, ch);
  g.addColorStop(0, '#4a2c50'); g.addColorStop(0.5, '#a8553a'); g.addColorStop(0.8, '#e8a05a'); g.addColorStop(1, '#3a2c22');
  c.fillStyle = g; c.fillRect(0, 0, cw, ch);
  // sun
  const sx = cw * 0.85, sy = ch * 0.4;
  const sg = c.createRadialGradient(sx, sy, 4, sx, sy, 90);
  sg.addColorStop(0, 'rgba(255,220,150,0.95)'); sg.addColorStop(0.3, 'rgba(255,180,100,0.5)'); sg.addColorStop(1, 'rgba(255,150,80,0)');
  c.fillStyle = sg; c.beginPath(); c.arc(sx, sy, 90, 0, 7); c.fill();
  c.fillStyle = '#ffe0a0'; c.beginPath(); c.arc(sx, sy, 22, 0, 7); c.fill();
  // clouds
  c.fillStyle = 'rgba(60,30,40,0.55)';
  for (let i = 0; i < 4; i++) {
    const cx = ((i * 0.3 + 0.1) * cw + t * 4) % (cw + 200) - 100, cy = ch * (0.12 + i * 0.07);
    c.beginPath(); c.ellipse(cx, cy, 60, 12, 0, 0, 7); c.fill();
    c.beginPath(); c.ellipse(cx + 30, cy + 6, 40, 9, 0, 0, 7); c.fill();
  }
  // distant houses row
  c.fillStyle = 'rgba(20,14,20,0.6)';
  for (let i = 0; i < 6; i++) {
    const hx = i * cw / 5 - cw * 0.05, hw = cw * 0.16, hh = ch * 0.3;
    c.fillRect(hx, ch * 0.55 - hh * 0.4, hw, hh * 0.4);
    c.beginPath(); c.moveTo(hx - 4, ch * 0.55 - hh * 0.4); c.lineTo(hx + hw / 2, ch * 0.55 - hh * 0.75); c.lineTo(hx + hw + 4, ch * 0.55 - hh * 0.4); c.closePath(); c.fill();
  }
  // street + sidewalk
  c.fillStyle = '#4a3c30'; c.fillRect(0, ch * 0.62, cw, ch * 0.38);
  c.fillStyle = '#5a4c3c'; c.fillRect(0, ch * 0.58, cw, ch * 0.05);
  // curb lines
  c.strokeStyle = 'rgba(0,0,0,0.3)'; c.lineWidth = 2;
  for (let i = 0; i < 8; i++) { c.beginPath(); c.moveTo(i * cw / 7, ch * 0.7); c.lineTo(i * cw / 7 - 20, ch); c.stroke(); }
  // hero house (left, hotspot 'door')
  houseBody(c, cw * 0.08, ch * 0.3, cw * 0.14, ch * 0.5, '#8a5a4a', '#5a3a30');
  // bushes
  c.fillStyle = '#2c4a24';
  c.beginPath(); c.arc(cw * 0.23, ch * 0.78, 20, 0, 7); c.fill();
  c.beginPath(); c.arc(cw * 0.27, ch * 0.8, 14, 0, 7); c.fill();
  // hydrant
  c.fillStyle = '#c03828';
  c.fillRect(cw * 0.305, ch * 0.7, 16, 26);
  c.beginPath(); c.arc(cw * 0.313, ch * 0.7, 8, Math.PI, 0); c.fill();
  c.fillRect(cw * 0.3, ch * 0.72, 22, 5);
  c.fillStyle = '#e8e8e8'; c.fillRect(cw * 0.309, ch * 0.715, 8, 5);
  // for-sale sign
  c.strokeStyle = '#6a5a40'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(cw * 0.475, ch * 0.78); c.lineTo(cw * 0.475, ch * 0.42); c.stroke();
  c.fillStyle = '#e8e0c8'; c.fillRect(cw * 0.44, ch * 0.42, cw * 0.07, ch * 0.14);
  c.strokeStyle = '#8a7a5a'; c.strokeRect(cw * 0.44, ch * 0.42, cw * 0.07, ch * 0.14);
  c.fillStyle = '#a03028'; c.font = 'bold 11px monospace'; c.textAlign = 'center';
  c.fillText('SOLD', cw * 0.475, ch * 0.485);
  // small trees along street
  for (let i = 0; i < 3; i++) {
    const tx = cw * (0.35 + i * 0.22), ty = ch * 0.62;
    c.fillStyle = '#4a3826'; c.fillRect(tx - 3, ty - 30, 6, 30);
    c.fillStyle = '#2c4a22';
    c.beginPath(); c.arc(tx, ty - 42, 22, 0, 7); c.fill();
    c.fillStyle = '#38602c';
    c.beginPath(); c.arc(tx - 8, ty - 48, 14, 0, 7); c.fill();
  }
  // drifting leaves
  c.fillStyle = 'rgba(230,160,80,0.6)';
  for (let i = 0; i < 10; i++) {
    const lx = (hash(i, 1) * cw + Math.sin(t * 0.8 + i) * 30) % cw;
    const ly = (hash(i, 2) * ch * 0.5 + t * 12 * (0.5 + hash(i, 3))) % (ch * 0.6);
    c.beginPath(); c.ellipse(lx, ly, 3, 1.6, t + i, 0, 7); c.fill();
  }
}

function drawLiving(c, cw, ch, t) {
  // warm interior
  const g = c.createLinearGradient(0, 0, 0, ch);
  g.addColorStop(0, '#2a1e2e'); g.addColorStop(0.6, '#4a3440'); g.addColorStop(1, '#33261c');
  c.fillStyle = g; c.fillRect(0, 0, cw, ch);
  // wallpaper stripes
  c.fillStyle = 'rgba(255,255,255,0.03)';
  for (let x = 0; x < cw; x += 34) c.fillRect(x, ch * 0.08, 14, ch * 0.6);
  // floorboards
  c.fillStyle = '#3a2a1c'; c.fillRect(0, ch * 0.68, cw, ch * 0.32);
  c.strokeStyle = 'rgba(0,0,0,0.3)';
  for (let i = 0; i < 9; i++) { c.beginPath(); c.moveTo(0, ch * (0.68 + i * 0.036)); c.lineTo(cw, ch * (0.68 + i * 0.036)); c.stroke(); }
  // rug
  c.fillStyle = '#5a2c3a'; c.beginPath(); c.ellipse(cw * 0.5, ch * 0.85, cw * 0.28, ch * 0.07, 0, 0, 7); c.fill();
  c.strokeStyle = '#8a5a4a'; c.lineWidth = 2; c.stroke();
  // window (hotspot) — night view + curtains
  const wx = cw * 0.75, wy = ch * 0.15, ww = cw * 0.16, wh = ch * 0.35;
  c.fillStyle = '#1a2438'; c.fillRect(wx, wy, ww, wh);
  c.fillStyle = '#22304e'; c.fillRect(wx + 2, wy + 2, ww - 4, wh * 0.4);
  c.fillStyle = '#e8e0c0'; for (let i = 0; i < 6; i++) c.fillRect(wx + 4 + i * (ww / 6), wy + wh * 0.15 + (i % 2) * 8, 3, 3);
  c.fillStyle = '#2a3550'; c.fillRect(wx + ww / 2 - 2, wy, 4, wh); c.fillRect(wx, wy + wh / 2 - 2, ww, 4);
  c.fillStyle = '#6a3a4a'; // curtains
  c.fillRect(wx - 8, wy - 6, 16, wh + 14); c.fillRect(wx + ww - 8, wy - 6, 16, wh + 14);
  c.fillStyle = '#7a4a5a'; c.fillRect(wx - 6, wy - 4, 10, wh + 10); c.fillRect(wx + ww - 4, wy - 4, 10, wh + 10);
  // TV (hotspot) — glowing screen
  const tx = cw * 0.45, ty = ch * 0.25, tw = cw * 0.2, th = ch * 0.22;
  c.fillStyle = '#1c1a20'; c.fillRect(tx - 6, ty - 6, tw + 12, th + 12);
  const tg = c.createLinearGradient(tx, ty, tx + tw, ty + th);
  tg.addColorStop(0, '#3a6ac8'); tg.addColorStop(0.5, '#7ab0ff'); tg.addColorStop(1, '#3a6ac8');
  c.fillStyle = tg; c.fillRect(tx, ty, tw, th);
  // screen static shimmer
  c.fillStyle = `rgba(255,255,255,${0.06 + 0.04 * Math.sin(t * 7)})`;
  for (let i = 0; i < 5; i++) c.fillRect(tx + hash(i, 9) * tw, ty + hash(i, 8) * th, 8, 3);
  c.fillStyle = '#14100e'; c.fillRect(tx + tw / 2 - 8, ty + th + 6, 16, 10); // stand neck
  c.fillStyle = '#1c1a20'; c.fillRect(tx - 14, ty + th + 14, tw + 28, 8); // stand base
  c.fillStyle = '#3a8a5a'; c.fillRect(tx + tw * 0.2, ty + th * 0.3, 8, 8); c.fillRect(tx + tw * 0.65, ty + th * 0.5, 8, 8); // channel logos-ish
  // sofa (hotspot)
  const sx = cw * 0.15, sy = ch * 0.5, sw = cw * 0.22, sh = ch * 0.32;
  c.fillStyle = '#5a3040'; c.fillRect(sx, sy + sh * 0.3, sw, sh * 0.7);
  c.fillStyle = '#6a3a4a'; c.fillRect(sx - 6, sy + sh * 0.2, sw + 12, sh * 0.4); // back
  c.fillStyle = '#7a4a5a'; c.fillRect(sx - 6, sy + sh * 0.15, sw + 12, sh * 0.18); // top cushion
  c.fillStyle = '#8a5a6a'; c.fillRect(sx + 4, sy + sh * 0.35, sw * 0.42, sh * 0.35); // seat L
  c.fillRect(sx + sw * 0.5, sy + sh * 0.35, sw * 0.42, sh * 0.35); // seat R
  c.fillStyle = '#3a2a30'; c.fillRect(sx - 4, sy + sh * 0.75, 10, sh * 0.3); // legs
  c.fillRect(sx + sw - 6, sy + sh * 0.75, 10, sh * 0.3);
  c.fillStyle = '#e8d8a0'; c.fillRect(sx + sw * 0.15, sy + sh * 0.42, sw * 0.3, sh * 0.22); // pillow
  c.fillStyle = '#7ab0ff'; c.fillRect(sx + sw * 0.55, sy + sh * 0.45, sw * 0.28, sh * 0.2);
  // doors
  const dk = (x, label) => {
    c.fillStyle = '#2e1c16'; c.fillRect(x - 4, ch * 0.4, cw * 0.1 + 8, ch * 0.45);
    c.fillStyle = '#6a4a34'; c.fillRect(x, ch * 0.42, cw * 0.1, ch * 0.43);
    c.fillStyle = '#8a6a48'; c.fillRect(x + 3, ch * 0.45, cw * 0.1 - 6, ch * 0.37);
    c.fillStyle = '#d8b060'; c.beginPath(); c.arc(x + cw * 0.085, ch * 0.63, 3, 0, 7); c.fill();
    c.fillStyle = '#2a1e16'; c.fillRect(x - 6, ch * 0.38, cw * 0.1 + 12, 8); // lintel
  };
  dk(cw * 0.05, 'bed'); dk(cw * 0.85, 'kitchen'); dk(cw * 0.5, 'garden');
  // wall lamp glow
  const lg = c.createRadialGradient(cw * 0.3, ch * 0.2, 4, cw * 0.3, ch * 0.2, 120);
  lg.addColorStop(0, 'rgba(255,200,120,0.18)'); lg.addColorStop(1, 'rgba(255,200,120,0)');
  c.fillStyle = lg; c.beginPath(); c.arc(cw * 0.3, ch * 0.2, 120, 0, 7); c.fill();
  c.fillStyle = '#d8b060'; c.beginPath(); c.arc(cw * 0.3, ch * 0.2, 8, 0, 7); c.fill();
  c.fillStyle = 'rgba(255,220,160,0.9)'; c.beginPath(); c.arc(cw * 0.3, ch * 0.2, 4, 0, 7); c.fill();
  // pictures on wall
  c.fillStyle = '#3a2a20'; c.fillRect(cw * 0.35, ch * 0.15, 30, 24); c.fillStyle = '#7ab0ff'; c.fillRect(cw * 0.36, ch * 0.16, 28, 20);
  c.fillStyle = '#3a2a20'; c.fillRect(cw * 0.62, ch * 0.18, 24, 30); c.fillStyle = '#e8a05a'; c.fillRect(cw * 0.63, ch * 0.19, 22, 26);
}

function drawKitchen(c, cw, ch, t) {
  const g = c.createLinearGradient(0, 0, 0, ch);
  g.addColorStop(0, '#3a3226'); g.addColorStop(0.6, '#5a4a34'); g.addColorStop(1, '#3c3226');
  c.fillStyle = g; c.fillRect(0, 0, cw, ch);
  // tile backsplash
  c.fillStyle = '#6a5a44'; c.fillRect(0, ch * 0.35, cw, ch * 0.1);
  c.strokeStyle = 'rgba(0,0,0,0.25)';
  for (let x = 0; x < cw; x += 26) { c.beginPath(); c.moveTo(x, ch * 0.35); c.lineTo(x, ch * 0.45); c.stroke(); }
  for (let y = ch * 0.35; y < ch * 0.45; y += 13) { c.beginPath(); c.moveTo(0, y); c.lineTo(cw, y); c.stroke(); }
  // cabinets
  c.fillStyle = '#5a4630'; c.fillRect(0, 0, cw, ch * 0.22);
  c.fillStyle = '#6a543a';
  for (let x = 20; x < cw; x += cw / 6) c.fillRect(x, ch * 0.04, cw / 6 - 12, ch * 0.16);
  c.fillStyle = '#3a2c1c';
  for (let x = 20; x < cw; x += cw / 6) c.beginPath(), c.arc(x + cw / 12 - 8, ch * 0.12, 2.5, 0, 7), c.fill();
  // fridge (hotspot)
  const fx = cw * 0.1, fy = ch * 0.25, fw = cw * 0.16, fh = ch * 0.55;
  c.fillStyle = '#c8ccd4'; c.fillRect(fx, fy, fw, fh);
  const fg = c.createLinearGradient(fx, 0, fx + fw, 0);
  fg.addColorStop(0, 'rgba(255,255,255,0.35)'); fg.addColorStop(0.4, 'rgba(255,255,255,0.05)'); fg.addColorStop(1, 'rgba(0,0,0,0.15)');
  c.fillStyle = fg; c.fillRect(fx, fy, fw, fh);
  c.fillStyle = '#9aa0ac'; c.fillRect(fx + fw - 6, fy + fh * 0.55, 6, fh * 0.45); // freezer split
  c.fillStyle = '#888'; c.fillRect(fx + fw - 8, fy + fh * 0.52, 10, 3);
  c.fillStyle = '#666'; c.fillRect(fx + fw * 0.2, fy + fh * 0.45, 4, 16); // handle
  c.fillStyle = '#666'; c.fillRect(fx + fw * 0.2, fy + fh * 0.72, 4, 16);
  // counter (hotspot)
  const kx = cw * 0.4, ky = ch * 0.55, kw = cw * 0.35, kh = ch * 0.25;
  c.fillStyle = '#6a543a'; c.fillRect(kx, ky, kw, kh);
  c.fillStyle = '#8a6a44'; c.fillRect(kx, ky, kw, kh * 0.18); // countertop
  c.fillStyle = 'rgba(255,255,255,0.08)'; c.fillRect(kx, ky, kw, 3);
  c.fillStyle = '#4a3a26';
  c.fillRect(kx + kw * 0.05, ky + kh * 0.35, kw * 0.2, kh * 0.65);
  c.fillRect(kx + kw * 0.75, ky + kh * 0.35, kw * 0.2, kh * 0.65);
  c.fillStyle = '#d8b060'; c.beginPath(); c.arc(kx + kw * 0.15, ky + kh * 0.6, 3, 0, 7); c.fill();
  // items on counter — cutting board, mug
  c.fillStyle = '#c8a86a'; c.fillRect(kx + kw * 0.4, ky - 8, 26, 10);
  c.fillStyle = '#e8a05a'; c.beginPath(); c.arc(kx + kw * 0.42, ky - 10, 6, 0, 7); c.fill();
  c.fillStyle = '#b04030'; c.fillRect(kx + kw * 0.62, ky - 14, 10, 14);
  c.fillStyle = '#fff'; c.fillRect(kx + kw * 0.62 + 10, ky - 12, 4, 8);
  // stove (hotspot)
  const vx = cw * 0.78, vy = ch * 0.4, vw = cw * 0.15, vh = ch * 0.4;
  c.fillStyle = '#2a2a30'; c.fillRect(vx, vy, vw, vh);
  c.fillStyle = '#3a3a44'; c.fillRect(vx + 4, vy + 4, vw - 8, vh * 0.45);
  // burners
  c.fillStyle = '#14141a';
  c.beginPath(); c.arc(vx + vw * 0.28, vy + vh * 0.27, 12, 0, 7); c.fill();
  c.beginPath(); c.arc(vx + vw * 0.72, vy + vh * 0.27, 12, 0, 7); c.fill();
  // pot with steam
  c.fillStyle = '#c8ccd4'; c.fillRect(vx + vw * 0.2, vy + vh * 0.18, vw * 0.55, vh * 0.12);
  c.fillStyle = '#888'; c.fillRect(vx + vw * 0.18, vy + vh * 0.16, vw * 0.6, 5);
  c.strokeStyle = 'rgba(220,220,230,0.5)'; c.lineWidth = 2;
  for (let i = 0; i < 2; i++) {
    const st = (t * 30 + i * 20) % 30;
    c.beginPath(); c.moveTo(vx + vw * (0.35 + i * 0.25), vy + vh * 0.14 - st * 0.3);
    c.quadraticCurveTo(vx + vw * (0.35 + i * 0.25) + 4, vy + vh * 0.14 - st * 0.3 - 6, vx + vw * (0.35 + i * 0.25), vy + vh * 0.14 - st * 0.3 - 12);
    c.stroke();
  }
  // oven door
  c.fillStyle = '#1c1c22'; c.fillRect(vx + 6, vy + vh * 0.55, vw - 12, vh * 0.4);
  c.fillStyle = '#3a3a44'; c.fillRect(vx + 10, vy + vh * 0.6, vw - 20, vh * 0.3);
  // hanging pans
  c.strokeStyle = '#888'; c.lineWidth = 2;
  for (let i = 0; i < 3; i++) {
    const px = cw * (0.55 + i * 0.08);
    c.beginPath(); c.moveTo(px, ch * 0.1); c.lineTo(px, ch * 0.18); c.stroke();
    c.fillStyle = '#4a4a52'; c.beginPath(); c.arc(px, ch * 0.2, 8, 0, 7); c.fill();
  }
  // floor
  c.fillStyle = '#3c3226'; c.fillRect(0, ch * 0.8, cw, ch * 0.2);
  c.fillStyle = '#4a3c2c'; c.fillRect(cw * 0.88, ch * 0.45, cw * 0.08, ch * 0.45); // door to living
  c.fillStyle = '#6a5238'; c.fillRect(cw * 0.885, ch * 0.47, cw * 0.07, ch * 0.42);
}

function drawBedroom(c, cw, ch, t) {
  const g = c.createLinearGradient(0, 0, 0, ch);
  g.addColorStop(0, '#1c1830'); g.addColorStop(0.6, '#3c3450'); g.addColorStop(1, '#2c2430');
  c.fillStyle = g; c.fillRect(0, 0, cw, ch);
  // star decals on wall
  c.fillStyle = 'rgba(255,240,200,0.5)';
  for (let i = 0; i < 14; i++) {
    const sx = hash(i, 4) * cw, sy = hash(i, 5) * ch * 0.5;
    c.beginPath();
    for (let k = 0; k < 5; k++) {
      const a = k * 1.256 + t * 0.1, r = k % 2 ? 1.5 : 3.5;
      c.lineTo(sx + Math.cos(a) * r, sy + Math.sin(a) * r);
    }
    c.closePath(); c.fill();
  }
  // floor
  c.fillStyle = '#2c2430'; c.fillRect(0, ch * 0.72, cw, ch * 0.28);
  c.strokeStyle = 'rgba(0,0,0,0.3)';
  for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(0, ch * (0.72 + i * 0.05)); c.lineTo(cw, ch * (0.72 + i * 0.05)); c.stroke(); }
  // bed (hotspot)
  const bx = cw * 0.15, by = ch * 0.5, bw = cw * 0.24, bh = ch * 0.34;
  c.fillStyle = '#4a3a2a'; c.fillRect(bx - 6, by + bh * 0.4, bw + 12, bh * 0.6); // frame
  c.fillStyle = '#5a4a8a'; c.fillRect(bx, by + bh * 0.45, bw, bh * 0.5); // mattress
  c.fillStyle = '#7a9ae8'; c.fillRect(bx + 4, by + bh * 0.38, bw * 0.45, bh * 0.2); // pillow
  c.fillStyle = '#e8e0d0'; c.fillRect(bx + bw * 0.55, by + bh * 0.35, bw * 0.4, bh * 0.25); // blanket
  c.fillStyle = '#8a7ad8'; c.fillRect(bx + bw * 0.55, by + bh * 0.55, bw * 0.4, 6);
  c.fillStyle = '#3a2c22'; c.fillRect(bx - 8, by + bh * 0.35, 10, bh * 0.65); // headboard post
  c.fillRect(bx + bw - 2, by + bh * 0.35, 10, bh * 0.65);
  // toy box (hotspot)
  const tx = cw * 0.5, ty = ch * 0.6, tw = cw * 0.16, th = ch * 0.22;
  c.fillStyle = '#3a6ac8'; c.fillRect(tx, ty, tw, th);
  c.fillStyle = '#5a8ae8'; c.fillRect(tx, ty, tw, th * 0.3);
  c.fillStyle = '#ffd76a'; c.fillRect(tx + tw / 2 - 8, ty - 4, 16, 6); // lid
  c.fillStyle = '#fff'; c.font = 'bold 10px monospace'; c.textAlign = 'center';
  c.fillText('TOYS', tx + tw / 2, ty + th * 0.65);
  // toys spilling
  c.fillStyle = '#e06060'; c.beginPath(); c.arc(tx + tw + 8, ty + th - 6, 6, 0, 7); c.fill();
  c.fillStyle = '#60c060'; c.fillRect(tx - 10, ty + th - 4, 10, 8);
  // rocket poster (hotspot)
  const px = cw * 0.78, py = ch * 0.18, pw = cw * 0.14, ph = ch * 0.3;
  c.fillStyle = '#2a2438'; c.fillRect(px - 4, py - 4, pw + 8, ph + 8);
  c.fillStyle = '#1a2038'; c.fillRect(px, py, pw, ph);
  c.fillStyle = '#e8e8f0';
  c.beginPath(); c.moveTo(px + pw / 2, py + 6); c.lineTo(px + pw * 0.7, py + ph * 0.7); c.lineTo(px + pw * 0.3, py + ph * 0.7); c.closePath(); c.fill();
  c.fillStyle = '#e06060'; c.beginPath(); c.moveTo(px + pw * 0.42, py + ph * 0.7); c.lineTo(px + pw * 0.58, py + ph * 0.7); c.lineTo(px + pw / 2, py + ph * 0.85); c.closePath(); c.fill();
  c.fillStyle = '#889'; c.beginPath(); c.arc(px + pw * 0.44, py + ph * 0.5, 4, 0, 7); c.fill();
  // dresser + lamp
  c.fillStyle = '#5a4630'; c.fillRect(cw * 0.3, ch * 0.62, cw * 0.14, ch * 0.2);
  c.fillStyle = '#6a543a'; c.fillRect(cw * 0.3, ch * 0.62, cw * 0.14, ch * 0.06);
  c.fillStyle = '#d8b060'; c.fillRect(cw * 0.365, ch * 0.6, 4, 10);
  c.fillStyle = '#e8d8a0'; c.beginPath(); c.moveTo(cw * 0.36, ch * 0.6); c.lineTo(cw * 0.375, ch * 0.55); c.lineTo(cw * 0.39, ch * 0.6); c.closePath(); c.fill();
  // door downstairs
  c.fillStyle = '#2e1c16'; c.fillRect(cw * 0.92 - 4, ch * 0.45, cw * 0.07 + 8, ch * 0.4);
  c.fillStyle = '#6a4a34'; c.fillRect(cw * 0.92, ch * 0.47, cw * 0.07, ch * 0.38);
  c.fillStyle = '#d8b060'; c.beginPath(); c.arc(cw * 0.985, ch * 0.66, 3, 0, 7); c.fill();
}

function drawBackyard(c, cw, ch, t) {
  const g = c.createLinearGradient(0, 0, 0, ch);
  g.addColorStop(0, '#16242e'); g.addColorStop(0.55, '#2c3a30'); g.addColorStop(1, '#2c3a24');
  c.fillStyle = g; c.fillRect(0, 0, cw, ch);
  // moon + stars
  c.fillStyle = '#e8e8d0'; c.beginPath(); c.arc(cw * 0.85, ch * 0.12, 18, 0, 7); c.fill();
  c.fillStyle = 'rgba(200,200,180,0.3)'; c.beginPath(); c.arc(cw * 0.85 - 6, ch * 0.12 - 4, 4, 0, 7); c.fill();
  c.fillStyle = 'rgba(255,255,230,0.7)';
  for (let i = 0; i < 24; i++) { const sx = hash(i, 7) * cw, sy = hash(i, 6) * ch * 0.4; c.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 1.5 + i)); c.fillRect(sx, sy, 2, 2); }
  c.globalAlpha = 1;
  // fence
  c.fillStyle = '#4a3c2c';
  for (let x = 0; x < cw; x += 18) c.fillRect(x, ch * 0.52, 8, ch * 0.2);
  c.fillRect(0, ch * 0.55, cw, 5); c.fillRect(0, ch * 0.62, cw, 5);
  // grass texture
  c.fillStyle = '#24341e'; c.fillRect(0, ch * 0.72, cw, ch * 0.28);
  c.strokeStyle = 'rgba(120,160,90,0.4)'; c.lineWidth = 1;
  for (let i = 0; i < 60; i++) {
    const gx = hash(i, 11) * cw, gy = ch * (0.73 + hash(i, 12) * 0.25);
    c.beginPath(); c.moveTo(gx, gy); c.lineTo(gx + 3, gy - 6 - hash(i, 13) * 5); c.stroke();
  }
  // shed (hotspot)
  const shx = cw * 0.1, shy = ch * 0.4, shw = cw * 0.2, shh = ch * 0.4;
  c.fillStyle = '#5a4630'; c.fillRect(shx, shy + shh * 0.25, shw, shh * 0.75);
  c.fillStyle = '#6a543a'; c.fillRect(shx - 4, shy + shh * 0.2, shw + 8, shh * 0.12);
  c.fillStyle = '#4a3826'; c.fillRect(shx + shw * 0.4, shy + shh * 0.5, shw * 0.2, shh * 0.5);
  c.fillStyle = '#3a2c1e'; c.fillRect(shx + shw * 0.45, shy + shh * 0.55, shw * 0.1, shh * 0.4);
  c.fillStyle = '#d8b060'; c.beginPath(); c.arc(shx + shw * 0.58, shy + shh * 0.72, 3, 0, 7); c.fill();
  // garden gate (hotspot)
  c.strokeStyle = '#6a5a40'; c.lineWidth = 3;
  c.beginPath(); c.moveTo(cw * 0.47, ch * 0.8); c.lineTo(cw * 0.47, ch * 0.35); c.stroke();
  c.beginPath(); c.moveTo(cw * 0.53, ch * 0.8); c.lineTo(cw * 0.53, ch * 0.35); c.stroke();
  c.strokeStyle = '#7a6a4a'; c.lineWidth = 2;
  for (let i = 0; i < 4; i++) { c.beginPath(); c.moveTo(cw * 0.475, ch * (0.42 + i * 0.09)); c.lineTo(cw * 0.525, ch * (0.42 + i * 0.09)); c.stroke(); }
  // old oak (hotspot) — big gnarled tree
  const ox = cw * 0.6, oy = ch * 0.75;
  c.fillStyle = '#3a2c1e';
  c.beginPath(); c.moveTo(ox - 14, oy); c.quadraticCurveTo(ox - 8, oy - ch * 0.25, ox - 4, oy - ch * 0.42);
  c.lineTo(ox + 6, oy - ch * 0.42); c.quadraticCurveTo(ox + 10, oy - ch * 0.25, ox + 16, oy); c.closePath(); c.fill();
  c.fillStyle = '#2c2418'; c.fillRect(ox - 8, oy - ch * 0.3, 5, ch * 0.3); c.fillRect(ox + 4, oy - ch * 0.28, 5, ch * 0.28); // bark grooves
  // foliage blobs
  const leaf = (lx, ly, r, col) => { c.fillStyle = col; c.beginPath(); c.arc(lx, ly, r, 0, 7); c.fill(); };
  leaf(ox, oy - ch * 0.5, ch * 0.14, '#1e3a1a');
  leaf(ox - cw * 0.08, oy - ch * 0.42, ch * 0.11, '#24401e');
  leaf(ox + cw * 0.08, oy - ch * 0.44, ch * 0.12, '#1e3a1a');
  leaf(ox - cw * 0.04, oy - ch * 0.6, ch * 0.1, '#2a4a24');
  leaf(ox + cw * 0.05, oy - ch * 0.62, ch * 0.09, '#24401e');
  // fireflies in canopy
  c.fillStyle = 'rgba(200,255,140,0.8)';
  for (let i = 0; i < 8; i++) {
    const fx2 = ox + Math.sin(t * 0.9 + i * 2) * cw * 0.1, fy2 = oy - ch * 0.5 + Math.cos(t * 0.7 + i) * 20;
    c.globalAlpha = 0.4 + 0.6 * Math.abs(Math.sin(t * 2 + i));
    c.beginPath(); c.arc(fx2, fy2, 2, 0, 7); c.fill();
  }
  c.globalAlpha = 1;
  // balloon snagged in branches (hotspot)
  const bx = cw * 0.8, by = ch * 0.42 + Math.sin(t * 1.2) * 3;
  c.strokeStyle = 'rgba(200,200,200,0.6)'; c.lineWidth = 1;
  c.beginPath(); c.moveTo(bx, by + 18); c.quadraticCurveTo(bx - 6, by + 40, bx - 2, oy - ch * 0.42); c.stroke();
  const bg = c.createRadialGradient(bx - 4, by - 6, 2, bx, by, 18);
  bg.addColorStop(0, '#ff7a6a'); bg.addColorStop(1, '#c02020');
  c.fillStyle = bg; c.beginPath(); c.ellipse(bx, by, 13, 16, 0.15, 0, 7); c.fill();
  c.fillStyle = 'rgba(255,255,255,0.4)'; c.beginPath(); c.ellipse(bx - 4, by - 6, 4, 6, 0.15, 0, 7); c.fill();
  c.fillStyle = '#8a6a4a'; c.fillRect(bx - 3, by + 16, 6, 5);
  // back door of house
  c.fillStyle = '#2e1c16'; c.fillRect(cw * 0.88 - 4, ch * 0.5, cw * 0.1 + 8, ch * 0.4);
  c.fillStyle = '#5a4630'; c.fillRect(cw * 0.88, ch * 0.52, cw * 0.1, ch * 0.38);
  c.fillStyle = '#d8b060'; c.beginPath(); c.arc(cw * 0.975, ch * 0.7, 3, 0, 7); c.fill();
}

const SCENE_DRAW = { street: drawStreet, living: drawLiving, kitchen: drawKitchen, bedroom: drawBedroom, backyard: drawBackyard };

function drawLou(s, cw, ch, t) {
  const x = (s.playerX || 0.5) * cw;
  const y = (s.playerY || 0.7) * ch;
  c_save();
  ctx.translate(x, y);
  const bob = Math.sin(t * 0.003) * 1.5;
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.3)';
  ctx.beginPath(); ctx.ellipse(0, 2, 14, 4, 0, 0, 7); ctx.fill();
  // legs
  ctx.fillStyle = '#2a4a8a'; ctx.fillRect(-8, -14 + bob, 7, 16); ctx.fillRect(1, -14 - bob, 7, 16);
  ctx.fillStyle = '#3a2c22'; ctx.fillRect(-9, 0, 9, 4); ctx.fillRect(0, 0, 9, 4); // shoes
  // body — blue jacket
  ctx.fillStyle = '#3a6ac8';
  ctx.beginPath(); ctx.roundRect ? ctx.roundRect(-11, -40 + bob, 22, 28, 6) : ctx.rect(-11, -40 + bob, 22, 28); ctx.fill();
  ctx.fillStyle = '#2a4a9a'; ctx.fillRect(-11, -18 + bob, 22, 6);
  // arms
  ctx.fillStyle = '#3a6ac8';
  ctx.fillRect(-14, -38 + bob, 5, 18); ctx.fillRect(9, -38 + bob, 5, 18);
  ctx.fillStyle = '#e8c090'; ctx.fillRect(-14, -24 + bob, 5, 5); ctx.fillRect(9, -24 + bob, 5, 5); // hands
  // head
  ctx.fillStyle = '#e8c090'; ctx.beginPath(); ctx.arc(0, -48 + bob, 11, 0, 7); ctx.fill();
  // hair — brown swoop
  ctx.fillStyle = '#4a3020';
  ctx.beginPath(); ctx.arc(0, -51 + bob, 10.5, Math.PI * 0.95, Math.PI * 2.05); ctx.fill();
  ctx.beginPath(); ctx.ellipse(-3, -52 + bob, 6, 4, -0.3, 0, 7); ctx.fill();
  // eyes + smile
  ctx.fillStyle = '#2a2a3a';
  ctx.beginPath(); ctx.arc(-4, -48 + bob, 1.4, 0, 7); ctx.arc(4, -48 + bob, 1.4, 0, 7); ctx.fill();
  ctx.strokeStyle = '#2a2a3a'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.arc(0, -45 + bob, 4, 0.15, Math.PI - 0.15); ctx.stroke();
  c_restore();
}
function c_save(){ctx.save();} function c_restore(){ctx.restore();}

function drawTabby(s, cw, ch, t) {
  if (s.sceneId !== 'street') return;
  const x = cw * 0.68, y = ch * 0.78 + Math.sin(t * 0.002) * 1.5;
  ctx.save(); ctx.translate(x, y);
  const breathe = 1 + Math.sin(t * 0.004) * 0.03;
  // shadow
  ctx.fillStyle = 'rgba(0,0,0,0.3)'; ctx.beginPath(); ctx.ellipse(0, 8, 18, 5, 0, 0, 7); ctx.fill();
  // tail — animated curl
  ctx.strokeStyle = '#d88428'; ctx.lineWidth = 3.5; ctx.lineCap = 'round';
  const tw = Math.sin(t * 0.005) * 5;
  ctx.beginPath(); ctx.moveTo(-15, -2);
  ctx.quadraticCurveTo(-26, -10 + tw, -22, -18 + tw); ctx.stroke();
  // body
  ctx.fillStyle = '#e89838';
  ctx.beginPath(); ctx.ellipse(0, 0, 16 * breathe, 9 * breathe, 0, 0, 7); ctx.fill();
  // stripes
  ctx.strokeStyle = '#b86420'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-8, -7); ctx.lineTo(-6, 7); ctx.moveTo(-2, -8); ctx.lineTo(-1, 8); ctx.stroke();
  // head
  ctx.fillStyle = '#e89838'; ctx.beginPath(); ctx.arc(14, -6, 7.5, 0, 7); ctx.fill();
  // ears
  ctx.fillStyle = '#e89838';
  ctx.beginPath(); ctx.moveTo(9, -11); ctx.lineTo(11, -19); ctx.lineTo(16, -12); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.moveTo(16, -11); ctx.lineTo(20, -18); ctx.lineTo(22, -10); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#f0b8a0';
  ctx.beginPath(); ctx.moveTo(11, -12); ctx.lineTo(12.5, -16.5); ctx.lineTo(15, -12.5); ctx.closePath(); ctx.fill();
  // eyes — blink occasionally
  const blink = (t % 4) < 0.15 ? 0.3 : 1;
  ctx.fillStyle = '#2a8a2a';
  ctx.beginPath(); ctx.ellipse(16, -7, 1.8, 1.8 * blink, 0, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.ellipse(20.5, -7, 1.8, 1.8 * blink, 0, 0, 7); ctx.fill();
  ctx.fillStyle = '#111';
  ctx.beginPath(); ctx.arc(16, -7, 0.8, 0, 7); ctx.arc(20.5, -7, 0.8, 0, 7); ctx.fill();
  // nose + whiskers
  ctx.fillStyle = '#d86878'; ctx.beginPath(); ctx.moveTo(18.5, -4); ctx.lineTo(21, -4); ctx.lineTo(19.8, -2.5); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.7)'; ctx.lineWidth = 0.8;
  ctx.beginPath(); ctx.moveTo(21, -5); ctx.lineTo(27, -7); ctx.moveTo(21, -3.5); ctx.lineTo(27, -2); ctx.stroke();
  // collar
  ctx.strokeStyle = '#c03030'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.arc(13, -2, 6, 0.3, Math.PI - 0.3); ctx.stroke();
  ctx.fillStyle = '#ffd76a'; ctx.beginPath(); ctx.arc(14, 3, 2, 0, 7); ctx.fill();
  ctx.restore();
}

function drawHotspots(s, cw, ch, hover) {
  const sc = SCENES[s.sceneId];
  for (const h of sc.hotspots) {
    const x = h.x * cw, y = h.y * ch, w = h.w * cw, hh = h.h * ch;
    const isHover = hover && hover.id === h.id;
    if (s.icon !== 'walk' || isHover) {
      const a = isHover ? 0.9 : (s.icon === 'look' ? 0.35 : 0.18);
      ctx.strokeStyle = isHover ? '#ffe9a0' : (s.icon === 'look' ? `rgba(255,233,160,${a})` : `rgba(255,255,255,${a})`);
      ctx.lineWidth = isHover ? 2.5 : 1;
      ctx.setLineDash([5, 4]);
      ctx.strokeRect(x, y, w, hh);
      ctx.setLineDash([]);
      if (isHover) {
        // glow fill
        ctx.fillStyle = 'rgba(255,233,160,0.08)'; ctx.fillRect(x, y, w, hh);
      }
    }
    if (isHover) {
      ctx.fillStyle = '#ffe9a0'; ctx.font = 'bold 13px monospace'; ctx.textAlign = 'center';
      ctx.fillText(h.label, x + w / 2, y - 6);
    }
  }
}

function drawUI(s, cw, ch, t) {
  // top icon bar — pill buttons
  const barH = 44;
  ctx.fillStyle = 'rgba(8,6,12,0.75)'; ctx.fillRect(0, 0, cw, barH);
  ctx.fillStyle = 'rgba(216,175,96,0.25)'; ctx.fillRect(0, barH - 1, cw, 1);
  const label = SCENES[s.sceneId] ? SCENES[s.sceneId].name : '';
  ctx.fillStyle = '#8a7a5a'; ctx.font = '11px monospace'; ctx.textAlign = 'left';
  ctx.fillText(label.toUpperCase(), 14, 16);
  ICONS.forEach((ic, i) => {
    const bw = 74, bx = cw * 0.12 + i * (bw + 10), by = 7, bh = 30;
    const active = s.icon === ic && !s.invItem;
    ctx.fillStyle = active ? 'rgba(255,233,160,0.18)' : 'rgba(255,255,255,0.05)';
    ctx.beginPath(); ctx.roundRect ? ctx.roundRect(bx, by, bw, bh, 6) : ctx.rect(bx, by, bw, bh); ctx.fill();
    ctx.strokeStyle = active ? '#ffe9a0' : 'rgba(255,255,255,0.15)';
    ctx.lineWidth = active ? 1.5 : 1; ctx.stroke();
    ctx.fillStyle = ICON_TINT[ic]; ctx.font = 'bold 13px monospace'; ctx.textAlign = 'center';
    ctx.fillText(ICON_GLYPHS[ic], bx + bw / 2 - 16, by + 20);
    ctx.fillStyle = active ? '#ffe9a0' : '#889'; ctx.font = '10px monospace';
    ctx.fillText(ic.toUpperCase(), bx + bw / 2 + 14, by + 20);
  });
  // scene nav hint
  ctx.fillStyle = '#667'; ctx.font = '10px monospace'; ctx.textAlign = 'right';
  ctx.fillText('ARROWS / click edges to move · ESC menu', cw - 14, 16);

  // inventory panel (right)
  const invX = cw - 200;
  const invH = 40 + Math.max(1, s.inventory.length) * 24 + 26;
  ctx.fillStyle = 'rgba(10,8,14,0.8)'; ctx.fillRect(invX - 12, barH + 10, 192, invH);
  ctx.strokeStyle = 'rgba(216,175,96,0.4)'; ctx.lineWidth = 1.5;
  ctx.strokeRect(invX - 11.5, barH + 10.5, 191, invH - 1);
  ctx.fillStyle = '#d8cfa0'; ctx.font = 'bold 12px monospace'; ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', invX, barH + 28);
  if (s.invItem) {
    ctx.fillStyle = '#ffe9a0'; ctx.font = '11px monospace';
    ctx.fillText('using: ' + ITEMS[s.invItem].name, invX, barH + invH - 10);
  } else {
    ctx.fillStyle = '#667'; ctx.font = '10px monospace';
    ctx.fillText('click item to use', invX, barH + invH - 10);
  }
  s.inventory.forEach((id, i) => {
    const y = barH + 46 + i * 24;
    const sel = s.invItem === id;
    if (sel) { ctx.fillStyle = 'rgba(255,233,160,0.15)'; ctx.fillRect(invX - 6, y - 13, 184, 20); }
    ctx.fillStyle = sel ? '#ffe9a0' : '#bbb'; ctx.font = '12px monospace';
    ctx.fillText((sel ? '>> ' : '   ') + ITEMS[id].name, invX, y);
    // tiny item icon dot
    ctx.fillStyle = sel ? '#ffe9a0' : '#8a7a5a';
    ctx.beginPath(); ctx.arc(invX + 178, y - 4, 3, 0, 7); ctx.fill();
  });
  if (!s.inventory.length) {
    ctx.fillStyle = '#555'; ctx.font = '11px monospace';
    ctx.fillText('(empty)', invX + 4, barH + 48);
  }

  // message line — typewriter feel
  if (s.msgT > 0 && s.msg) {
    const a = Math.min(1, s.msgT * 2);
    ctx.globalAlpha = a;
    ctx.fillStyle = '#e8d8a0'; ctx.font = 'bold 15px monospace'; ctx.textAlign = 'center';
    const maxW = cw * 0.7;
    if (ctx.measureText(s.msg).width > maxW) {
      ctx.font = '13px monospace';
    }
    ctx.fillText(s.msg, cw / 2, ch - 66);
    ctx.globalAlpha = 1;
  }

  // dialog box
  if (s.dialog) {
    const bh = 160;
    const dx = cw * 0.1, dy = ch - bh - 10, dw = cw * 0.8;
    ctx.fillStyle = 'rgba(8,6,12,0.94)'; ctx.fillRect(dx, dy, dw, bh);
    ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 2; ctx.strokeRect(dx, dy, dw, bh);
    ctx.strokeStyle = 'rgba(216,175,96,0.3)'; ctx.lineWidth = 1; ctx.strokeRect(dx + 4, dy + 4, dw - 8, bh - 8);
    const who = s.dialog.who === 'tabby' ? 'Tabby' : 'The Sofa';
    ctx.fillStyle = '#e8d8a0'; ctx.font = 'bold 15px monospace'; ctx.textAlign = 'left';
    ctx.fillText(who + ':', dx + 20, dy + 24);
    ctx.fillStyle = '#ddd'; ctx.font = '14px monospace';
    wrapText(ctx, s.dialog.text, dx + 20, dy + 48, dw - 40, 20);
    ctx.fillStyle = '#999'; ctx.font = '11px monospace'; ctx.textAlign = 'right';
    ctx.fillText('click / ENTER — next', dx + dw - 16, dy + 24);
    // options
    const startY = dy + bh - 16 - (s.dialog.options.length - 1) * 20;
    s.dialog.options.forEach((o, i) => {
      const oy = startY + i * 20;
      const sel = i === s.dialog.idx;
      if (sel) { ctx.fillStyle = 'rgba(255,233,160,0.12)'; ctx.fillRect(dx + 10, oy - 13, dw - 20, 18); }
      ctx.fillStyle = sel ? '#ffe9a0' : '#7a6a4a'; ctx.font = '12px monospace'; ctx.textAlign = 'left';
      ctx.fillText((sel ? '> ' : '  ') + o.q, dx + 20, oy);
    });
    ctx.textAlign = 'left';
  }
}

function wrapText(c, text, x, y, maxW, lh) {
  const words = text.split(' ');
  let line = '', yy = y;
  for (const w of words) {
    const test = line ? line + ' ' + w : w;
    if (c.measureText(test).width > maxW && line) {
      c.fillText(line, x, yy); yy += lh; line = w;
    } else line = test;
  }
  if (line) c.fillText(line, x, yy);
}

function draw(s, hover, now) {
  TT = (now || 0) / 1000;
  const cw = canvas.clientWidth, ch = canvas.clientHeight;
  ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  ctx.imageSmoothingEnabled = true;
  const t = now || 0;

  if (s.scene === 'title') { drawTitle(cw, ch); return; }
  if (s.scene === 'ending') { drawEnding(cw, ch); return; }

  const fn = SCENE_DRAW[s.sceneId];
  if (fn) fn(ctx, cw, ch, t); else { ctx.fillStyle = '#222'; ctx.fillRect(0, 0, cw, ch); }
  drawTabby(s, cw, ch, t);
  drawLou(s, cw, ch, t);
  drawHotspots(s, cw, ch, hover);
  drawUI(s, cw, ch, t);
}

function drawTitle(cw, ch) {
  // night sky + big oak silhouette + balloon
  const g = ctx.createLinearGradient(0, 0, 0, ch);
  g.addColorStop(0, '#0e1420'); g.addColorStop(0.6, '#1c2438'); g.addColorStop(1, '#2c3a24');
  ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
  ctx.fillStyle = 'rgba(255,255,230,0.8)';
  for (let i = 0; i < 60; i++) { const sx = hash(i, 21) * cw, sy = hash(i, 22) * ch * 0.6; ctx.globalAlpha = 0.3 + 0.7 * Math.abs(Math.sin(TT * 1.5 + i)); ctx.fillRect(sx, sy, 2, 2); }
  ctx.globalAlpha = 1;
  // moon
  ctx.fillStyle = '#e8e0c0'; ctx.beginPath(); ctx.arc(cw * 0.82, ch * 0.16, 30, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(160,150,120,0.4)'; ctx.beginPath(); ctx.arc(cw * 0.82 - 8, ch * 0.16 - 6, 6, 0, 7); ctx.fill(); ctx.beginPath(); ctx.arc(cw * 0.82 + 6, ch * 0.16 + 8, 4, 0, 7); ctx.fill();
  // ground + oak silhouette
  ctx.fillStyle = '#141c12'; ctx.fillRect(0, ch * 0.75, cw, ch * 0.25);
  const ox = cw * 0.5, oy = ch * 0.78;
  ctx.fillStyle = '#0e140c';
  ctx.beginPath(); ctx.moveTo(ox - 16, oy); ctx.quadraticCurveTo(ox - 10, oy - ch * 0.3, ox - 5, oy - ch * 0.45);
  ctx.lineTo(ox + 7, oy - ch * 0.45); ctx.quadraticCurveTo(ox + 12, oy - ch * 0.3, ox + 18, oy); ctx.closePath(); ctx.fill();
  ctx.beginPath(); ctx.arc(ox, oy - ch * 0.55, ch * 0.16, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(ox - cw * 0.09, oy - ch * 0.45, ch * 0.12, 0, 7); ctx.fill();
  ctx.beginPath(); ctx.arc(ox + cw * 0.09, oy - ch * 0.47, ch * 0.13, 0, 7); ctx.fill();
  // balloon on string from branch
  const bx = cw * 0.62, by = ch * 0.3 + Math.sin(TT * 1.2) * 5;
  ctx.strokeStyle = 'rgba(200,200,200,0.5)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(bx, by + 20); ctx.quadraticCurveTo(bx - 8, by + ch * 0.2, ox + cw * 0.04, oy - ch * 0.45); ctx.stroke();
  const bg = ctx.createRadialGradient(bx - 5, by - 7, 3, bx, by, 22);
  bg.addColorStop(0, '#ff8a7a'); bg.addColorStop(1, '#b01818');
  ctx.fillStyle = bg; ctx.beginPath(); ctx.ellipse(bx, by, 16, 20, 0.1, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.45)'; ctx.beginPath(); ctx.ellipse(bx - 5, by - 8, 5, 8, 0.1, 0, 7); ctx.fill();
  // title
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e8d8a0'; ctx.font = 'bold 30px Georgia';
  ctx.fillText("Ned & Biscuit in", cw / 2, ch * 0.2);
  ctx.fillStyle = '#c89050'; ctx.font = 'bold 52px Georgia';
  ctx.fillText('OAK TREE BALLOON', cw / 2, ch * 0.2 + 56);
  ctx.fillStyle = '#8a9ab0'; ctx.font = 'italic 15px Georgia';
  ctx.fillText('One boy, one cat, one lost balloon.', cw / 2, ch * 0.2 + 88);
  // instructions panel
  const pw = Math.min(cw * 0.7, 560), px = cw / 2 - pw / 2, py = ch * 0.62;
  ctx.fillStyle = 'rgba(10,8,14,0.7)'; ctx.fillRect(px, py, pw, 90);
  ctx.strokeStyle = 'rgba(216,175,96,0.4)'; ctx.strokeRect(px, py, pw, 90);
  ctx.fillStyle = '#c8b890'; ctx.font = '13px monospace';
  ctx.fillText('Point & click — WALK / LOOK / TALK / USE icons above', cw / 2, py + 26);
  ctx.fillText('Combine items in the inventory · dialog trees to explore', cw / 2, py + 48);
  ctx.fillStyle = '#ffe9a0'; ctx.font = 'bold 15px monospace';
  const pulse = 0.6 + 0.4 * Math.sin(TT * 3);
  ctx.globalAlpha = pulse;
  ctx.fillText('Click anywhere or press ENTER to begin', cw / 2, py + 76);
  ctx.globalAlpha = 1;
}

function drawEnding(cw, ch) {
  const g = ctx.createLinearGradient(0, 0, 0, ch);
  g.addColorStop(0, '#0e1c10'); g.addColorStop(1, '#2c3a24');
  ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);
  // rising balloon
  const by = ch * 0.35 + Math.sin(TT * 0.8) * 8;
  ctx.strokeStyle = 'rgba(200,200,200,0.4)'; ctx.lineWidth = 1;
  ctx.beginPath(); ctx.moveTo(cw * 0.5, by + 24); ctx.lineTo(cw * 0.5, by + 90); ctx.stroke();
  const bg = ctx.createRadialGradient(cw * 0.47, by - 8, 4, cw * 0.5, by, 30);
  bg.addColorStop(0, '#ff8a7a'); bg.addColorStop(1, '#b01818');
  ctx.fillStyle = bg; ctx.beginPath(); ctx.ellipse(cw * 0.5, by, 22, 28, 0, 0, 7); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,0.4)'; ctx.beginPath(); ctx.ellipse(cw * 0.47, by - 10, 6, 10, 0, 0, 7); ctx.fill();
  ctx.textAlign = 'center';
  ctx.fillStyle = '#a0d080'; ctx.font = 'bold 46px Georgia';
  ctx.fillText('CHAPTER 1 COMPLETE', cw / 2, ch * 0.62);
  ctx.fillStyle = '#ccc'; ctx.font = '16px Georgia';
  ctx.fillText('Biscuit has her balloon back. Ned has proven', cw / 2, ch * 0.62 + 40);
  ctx.fillText('he can be useful for something other than', cw / 2, ch * 0.62 + 64);
  ctx.fillText('losing keys.', cw / 2, ch * 0.62 + 88);
  ctx.fillStyle = '#e8d8a0'; ctx.font = '15px monospace';
  const pulse = 0.6 + 0.4 * Math.sin(TT * 3);
  ctx.globalAlpha = pulse;
  ctx.fillText('Press ENTER to play again', cw / 2, ch * 0.85);
  ctx.globalAlpha = 1;
}

root.LM_RENDER = { draw, resize, SCENES };
})(typeof window !== 'undefined' ? window : globalThis);
