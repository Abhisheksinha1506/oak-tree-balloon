// Oak Tree Balloon — canvas renderer:
// scene backdrops, hotspots, Ned/Tabby figures, icon bar,
// inventory bar, dialog box. Flat-color storybook style.
(function (root) {
'use strict';
const D = root.LM_DATA;
const { SCENES, ICONS } = D;
const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');

function resize() {
  canvas.width = canvas.clientWidth * devicePixelRatio;
  canvas.height = canvas.clientHeight * devicePixelRatio;
}

const ICON_GLYPHS = { walk: 'W', look: 'E', talk: 'T', use: 'U' };

function drawSceneArt(s, cw, ch) {
  const sc = SCENES[s.sceneId];
  const [c1, c2] = sc.sky;
  const g = ctx.createLinearGradient(0, 0, 0, ch);
  g.addColorStop(0, c1); g.addColorStop(0.55, c2); g.addColorStop(1, sc.ground);
  ctx.fillStyle = g; ctx.fillRect(0, 0, cw, ch);

  // simple per-scene props
  ctx.save();
  if (s.sceneId === 'street') {
    // houses silhouettes
    ctx.fillStyle = 'rgba(0,0,0,0.35)';
    ctx.fillRect(cw * 0.05, ch * 0.42, cw * 0.2, ch * 0.4);
    ctx.fillRect(cw * 0.8, ch * 0.4, cw * 0.18, ch * 0.42);
    // sun/moon
    ctx.fillStyle = '#ffd890';
    ctx.beginPath(); ctx.arc(cw * 0.85, ch * 0.15, 26, 0, Math.PI * 2); ctx.fill();
  } else if (s.sceneId === 'living') {
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.fillRect(cw * 0.1, ch * 0.5, cw * 0.24, ch * 0.3); // sofa
    ctx.fillStyle = '#5a4a3a'; ctx.fillRect(cw * 0.44, ch * 0.26, cw * 0.22, ch * 0.2); // tv
  } else if (s.sceneId === 'kitchen') {
    ctx.fillStyle = '#d8d0c0'; ctx.fillRect(cw * 0.08, ch * 0.26, cw * 0.18, ch * 0.5); // fridge
    ctx.fillStyle = '#6a5a40'; ctx.fillRect(cw * 0.38, ch * 0.55, cw * 0.38, ch * 0.22); // counter
  } else if (s.sceneId === 'bedroom') {
    ctx.fillStyle = '#4a3a5a'; ctx.fillRect(cw * 0.13, ch * 0.52, cw * 0.26, ch * 0.3); // bed
    ctx.fillStyle = '#3a4a6a'; ctx.fillRect(cw * 0.48, ch * 0.6, cw * 0.18, ch * 0.2); // toybox
  } else if (s.sceneId === 'backyard') {
    ctx.fillStyle = '#1a2a18';
    ctx.fillRect(cw * 0.58, ch * 0.2, cw * 0.04, ch * 0.5); // trunk
    ctx.fillStyle = '#2a4a20';
    ctx.beginPath(); ctx.arc(cw * 0.6, ch * 0.22, cw * 0.12, 0, Math.PI * 2); ctx.fill();
    ctx.fillStyle = '#c03030'; // balloon
    ctx.beginPath(); ctx.ellipse(cw * 0.8, ch * 0.42, 12, 15, 0, 0, Math.PI * 2); ctx.fill();
  }
  ctx.restore();
}

function drawLou(s, cw, ch) {
  // Ned stands near clicked hotspot or center
  const x = (s.playerX || 0.5) * cw;
  const y = (s.playerY || 0.7) * ch;
  ctx.save();
  ctx.translate(x, y);
  // body
  ctx.fillStyle = '#3a6ac8';
  ctx.fillRect(-10, -34, 20, 30);
  // head
  ctx.fillStyle = '#e8c090';
  ctx.beginPath(); ctx.arc(0, -44, 11, 0, Math.PI * 2); ctx.fill();
  // hair
  ctx.fillStyle = '#4a3020';
  ctx.beginPath(); ctx.arc(0, -48, 10, Math.PI, 0); ctx.fill();
  ctx.restore();
}

function drawTabby(s, cw, ch, t) {
  if (s.sceneId !== 'street') return;
  const x = cw * 0.68, y = ch * 0.78 + Math.sin(t * 0.002) * 1.5;
  ctx.save(); ctx.translate(x, y);
  ctx.fillStyle = '#e89838';
  ctx.beginPath(); ctx.ellipse(0, 0, 16, 9, 0, 0, Math.PI * 2); ctx.fill();
  ctx.beginPath(); ctx.arc(14, -6, 7, 0, Math.PI * 2); ctx.fill();
  // ears
  ctx.beginPath(); ctx.moveTo(10, -11); ctx.lineTo(12, -18); ctx.lineTo(16, -12); ctx.fill();
  ctx.beginPath(); ctx.moveTo(16, -11); ctx.lineTo(19, -17); ctx.lineTo(21, -10); ctx.fill();
  // eyes
  ctx.fillStyle = '#2a8a2a';
  ctx.beginPath(); ctx.arc(16, -7, 1.6, 0, Math.PI * 2); ctx.arc(20, -7, 1.6, 0, Math.PI * 2); ctx.fill();
  // tail
  ctx.strokeStyle = '#e89838'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(-15, -2); ctx.quadraticCurveTo(-26, -8 + Math.sin(t * 0.004) * 4, -24, -16); ctx.stroke();
  ctx.restore();
}

function drawHotspots(s, cw, ch, hover) {
  const sc = SCENES[s.sceneId];
  for (const h of sc.hotspots) {
    const x = h.x * cw, y = h.y * ch, w = h.w * cw, hh = h.h * ch;
    const isHover = hover && hover.id === h.id;
    // subtle hotspot shimmer when icon is look/talk/use
    if (s.icon !== 'walk' || isHover) {
      ctx.strokeStyle = isHover ? '#ffe9a0' : (s.icon === 'look' ? 'rgba(255,233,160,0.35)' : 'rgba(255,255,255,0.18)');
      ctx.lineWidth = isHover ? 2.5 : 1;
      ctx.setLineDash([5, 4]);
      ctx.strokeRect(x, y, w, hh);
      ctx.setLineDash([]);
    }
    if (isHover) {
      ctx.fillStyle = '#ffe9a0'; ctx.font = '13px monospace'; ctx.textAlign = 'center';
      ctx.fillText(h.label, x + w / 2, y - 6);
    }
  }
}

function drawUI(s, cw, ch) {
  // top icon bar
  const barH = 40;
  ctx.fillStyle = 'rgba(0,0,0,0.6)'; ctx.fillRect(0, 0, cw, barH);
  ctx.font = 'bold 13px monospace'; ctx.textAlign = 'center';
  ICONS.forEach((ic, i) => {
    const x = cw * 0.12 + i * cw * 0.09;
    const active = s.icon === ic && !s.invItem;
    ctx.fillStyle = active ? '#ffe9a0' : '#888';
    ctx.fillText(ICON_GLYPHS[ic], x, 26);
    ctx.fillStyle = active ? '#ffe9a0' : '#555';
    ctx.font = '10px monospace';
    ctx.fillText(ic.toUpperCase(), x, 38);
    ctx.font = 'bold 13px monospace';
  });

  // inventory bar (right side)
  const invX = cw - 190;
  ctx.fillStyle = 'rgba(0,0,0,0.55)'; ctx.fillRect(invX - 10, barH + 8, 180, 30 + s.inventory.length * 22 + 30);
  ctx.fillStyle = '#d8cfa0'; ctx.font = 'bold 12px monospace'; ctx.textAlign = 'left';
  ctx.fillText('INVENTORY', invX, barH + 26);
  s.inventory.forEach((id, i) => {
    const y = barH + 46 + i * 22;
    const sel = s.invItem === id;
    ctx.fillStyle = sel ? '#ffe9a0' : '#bbb';
    ctx.font = '12px monospace';
    ctx.fillText((sel ? '>> ' : '   ') + D.ITEMS[id].name, invX, y);
  });
  if (!s.inventory.length) {
    ctx.fillStyle = '#666'; ctx.font = '11px monospace';
    ctx.fillText('(empty)', invX + 4, barH + 48);
  }

  // message line
  if (s.msgT > 0 && s.msg) {
    ctx.fillStyle = '#e8d8a0'; ctx.font = '15px monospace'; ctx.textAlign = 'center';
    ctx.fillText(s.msg, cw / 2, ch - 60);
  }

  // dialog box
  if (s.dialog) {
    const bh = 150;
    ctx.fillStyle = 'rgba(10,8,14,0.92)';
    ctx.fillRect(cw * 0.1, ch - bh - 10, cw * 0.8, bh);
    ctx.strokeStyle = '#8a6a3a'; ctx.lineWidth = 2;
    ctx.strokeRect(cw * 0.1, ch - bh - 10, cw * 0.8, bh);
    ctx.fillStyle = '#e8d8a0'; ctx.font = 'bold 15px monospace'; ctx.textAlign = 'left';
    const who = s.dialog.who === 'tabby' ? 'Tabby' : 'The Sofa';
    ctx.fillText(who + ':', cw * 0.1 + 20, ch - bh + 14);
    ctx.fillStyle = '#ddd'; ctx.font = '14px monospace';
    wrapText(ctx, s.dialog.text, cw * 0.1 + 20, ch - bh + 40, cw * 0.8 - 40, 20);
    ctx.fillStyle = '#999'; ctx.font = '11px monospace'; ctx.textAlign = 'right';
    ctx.fillText('click / ENTER — next', cw * 0.9 - 16, ch - bh + 14);
    // options list
    ctx.textAlign = 'left'; ctx.font = '12px monospace'; ctx.fillStyle = '#8a7a5a';
    const startY = ch - bh + 100;
    s.dialog.options.forEach((o, i) => {
      ctx.fillStyle = i === s.dialog.idx ? '#ffe9a0' : '#7a6a4a';
      ctx.fillText((i === s.dialog.idx ? '> ' : '  ') + o.q, cw * 0.1 + 20, startY + i * 18);
    });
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
  const cw = canvas.clientWidth, ch = canvas.clientHeight;
  ctx.setTransform(devicePixelRatio, 0, 0, devicePixelRatio, 0, 0);
  ctx.imageSmoothingEnabled = false;

  if (s.scene === 'title') {
    ctx.fillStyle = '#14101c'; ctx.fillRect(0, 0, cw, ch);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#e8d8a0'; ctx.font = 'bold 44px monospace';
    ctx.fillText("NED & BISCUIT IN", cw / 2, ch * 0.35);
    ctx.fillStyle = '#c89050'; ctx.font = 'bold 56px monospace';
    ctx.fillText('OAK TREE BALLOON', cw / 2, ch * 0.35 + 60);
    ctx.fillStyle = '#999'; ctx.font = '15px monospace';
    ctx.fillText('One boy, one cat, one lost balloon', cw / 2, ch * 0.55);
    ctx.fillStyle = '#e8d8a0'; ctx.font = '16px monospace';
    ctx.fillText('Point & click: WALK / LOOK / TALK / USE icons,', cw / 2, ch * 0.62);
    ctx.fillText('inventory on the right, dialog trees, item combine.', cw / 2, ch * 0.62 + 24);
    ctx.fillStyle = '#ffe9a0';
    ctx.fillText('Click anywhere or press ENTER to begin', cw / 2, ch * 0.78);
    return;
  }

  if (s.scene === 'ending') {
    ctx.fillStyle = '#1c2c14'; ctx.fillRect(0, 0, cw, ch);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#a0d080'; ctx.font = 'bold 48px monospace';
    ctx.fillText('CHAPTER 1 COMPLETE', cw / 2, ch * 0.4);
    ctx.fillStyle = '#ccc'; ctx.font = '17px monospace';
    ctx.fillText('Biscuit has her balloon back. Ned has proven', cw / 2, ch * 0.5);
    ctx.fillText('he can be useful for something other than', cw / 2, ch * 0.5 + 26);
    ctx.fillText('losing keys.', cw / 2, ch * 0.5 + 52);
    ctx.fillStyle = '#e8d8a0'; ctx.font = '15px monospace';
    ctx.fillText('Press ENTER to play again', cw / 2, ch * 0.75);
    return;
  }

  drawSceneArt(s, cw, ch);
  drawTabby(s, cw, ch, now || 0);
  drawLou(s, cw, ch);
  drawHotspots(s, cw, ch, hover);
  drawUI(s, cw, ch);
}

root.LM_RENDER = { draw, resize, SCENES };
})(typeof window !== 'undefined' ? window : globalThis);
