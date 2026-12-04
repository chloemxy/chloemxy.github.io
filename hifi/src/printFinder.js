// The print finder: the open space in the middle of the shelf wall
// (shelfWall.js `opening`). The case studies hang in it as vintage posters,
// each in a slim frame of the shelving's own wood on its own runner of a
// steel track under the long shelf. At rest they overlap along the track, a
// strip of each showing; pointing at one slides the ones in front aside.
// Picking one slides it forward to the left and the rest away into a stack
// at the right end; its summary (the same height as the poster, never more)
// shows in the space between, with a button into the case study's box
// (caseSheet.js, the same box the drawers used to open).
//
// The drawers along the foot hold the illustrations, a kind each: one
// opened, its pieces float up into a stack in the air over the greyed
// wall, to sift through and pick up (Fan, below).
//
// Above, on the long shelf: old leather books either side of a light panel,
// CLIENT | OPEN SOURCE, the half the poster belongs to lit. Along the foot: a
// row of card-catalog drawers, labelled.
//
// PrintReader is BinReader (binReader.js) with the posters as its "bins":
// it keeps the box, the history and the All work list, and adds the picking.

import * as THREE from 'three';
import { Kit } from './cabinet.js?v=20261204043214';
import { BinReader } from './binReader.js?v=20261204043214';
import { tween } from './anim.js?v=20261204043214';
import { sound } from './sound.js?v=20261204043214';
import { CONFIG } from './config.js?v=20261204043214';
import { breathe } from './loader.js?v=20261204043214';
import { labelHandle, loadLabelFont } from './drawerLabel.js?v=20261204043214';

const V = (x, y, z) => new THREE.Vector3(x, y, z);
const PH = 1.22, PW = PH * 0.696, F = 0.026;   // a poster, and its frame's width
// (no Comic drawer: Waipo?, the comic, has its own poster)
const LABELS = ['Banner', 'Card'];
// what each drawer opens: the illustrations page (artwork.html), filtered by
// its `?tag=`; Comic opens Waipo?, the graphic memoir
const DRAWER_TAG = { Banner: 'banner', Card: 'card', Merch: 'merch' };
const DRAWER_PAGE = { Comic: 'waipo' };
const DRAWER_NAME = { Banner: 'Banners', Card: 'Cards', Comic: 'Comics', Merch: 'T-shirts & merch' };
const SERIF = '"Libre Caslon Text", Georgia, serif';
const FELL = '"IM Fell English", "Libre Caslon Text", Georgia, serif', FELL_SC = '"IM Fell English SC", "Libre Caslon Text", Georgia, serif';
// printers' inks, one a poster
const INK = ['#8a2c20', '#24513e', '#223a63', '#9a6a22', '#55355c', '#6a3a1f'];
const LEATHER = ['#2a0b09', '#0f1d15', '#0e1522', '#2b1d0c', '#1a0f1b', '#21140c', '#3a1a10', '#16201a'];
const GILT = '#d2b36a';


// where each poster's picture is cut, across (0 left, 1 right; the middle otherwise)
const FOCUS_X = { prism: 0.9 };
// a poster whose picture isn't the homepage card's: its own, in assets/cases
const POSTER_PICTURE = { 'heart-study': 'assets/cases/heart-study-poster.jpg' };
// a poster's title in capitals, on one line or, when long, two balanced ones
// ('|' in a book title still breaks where it says)
function boardLines(d) {
  const t = (d.board || d.book?.title || d.name || '').toUpperCase();
  if (t.includes('|')) return t.split('|');
  const w = t.split(' ');
  if (t.length <= 11 || w.length < 2) return [t];
  let best = [t], gap = Infinity;
  for (let k = 1; k < w.length; k++) {
    const a = w.slice(0, k).join(' '), b = w.slice(k).join(' ');
    if (Math.abs(a.length - b.length) < gap) { gap = Math.abs(a.length - b.length); best = [a, b]; }
  }
  return best;
}
function seeded(s) { return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296); }
const loadImage = (src) => new Promise((res) => { const i = new Image(); i.onload = () => res(i); i.onerror = () => res(null); i.src = src; });

// ---- The posters' patterns: made up, in the manner of old prints. Each
// draws into (x, y, w, h) in ink `a` and ink `b`, multiplied over the paper.
// ?poster=deco | block | modern picks a family; 'hero' prints the case
// study's hero picture, aged; the default, 'clean', is a plain modern print.
const PAPER2 = ['#e8d6ad', '#e3cfa2', '#eadbb6'];
const INK2 = ['#c9962f', '#c46a3c', '#b8a15a', '#d19a52', '#a8743a', '#c58b4a'];
const POSTER_STYLE = new URLSearchParams(location.search).get('poster') || 'clean';
const P = {
  rays(g, x, y, w, h, a, n = 28, cx = x + w / 2, cy = y + h) {
    const R = Math.hypot(w, h) * 1.2;
    g.fillStyle = a;
    for (let k = 0; k < n; k++) {
      const t0 = Math.PI + (k / n) * Math.PI, t1 = Math.PI + ((k + 0.5) / n) * Math.PI;
      g.beginPath(); g.moveTo(cx, cy); g.arc(cx, cy, R, t0, t1); g.closePath(); g.fill();
    }
  },
  disc(g, cx, cy, r, c) { g.fillStyle = c; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.fill(); },
  ring(g, cx, cy, r, c, lw) { g.strokeStyle = c; g.lineWidth = lw; g.beginPath(); g.arc(cx, cy, r, 0, Math.PI * 2); g.stroke(); },
};
const PATTERNS = {
  // Art Deco: a sunburst, nested arches, fans, steps, a sun on the sea, chevrons
  deco: [
    (g, x, y, w, h, a, b) => { P.rays(g, x, y, w, h, b, 32); P.disc(g, x + w / 2, y + h, w * 0.26, a); for (let k = 1; k < 4; k++) P.ring(g, x + w / 2, y + h, w * 0.26 + k * 26, a, 6); },
    (g, x, y, w, h, a, b) => { for (let k = 9; k > 0; k--) { g.fillStyle = k % 2 ? a : b; g.beginPath(); g.moveTo(x + w / 2 - k * w / 16, y + h); g.arc(x + w / 2, y + h, k * w / 16, Math.PI, 0); g.closePath(); g.fill(); } for (let k = 0; k < 3; k++) { g.fillStyle = a; g.fillRect(x, y + 40 + k * 34, w, 12); } },
    (g, x, y, w, h, a, b) => { const R = 92; for (let row = 0, yy = y + h; yy > y - R; row++, yy -= R * 0.62) for (let xx = x - R + (row % 2) * R; xx < x + w + R; xx += R * 2) { g.fillStyle = row % 2 ? a : b; g.beginPath(); g.moveTo(xx - R, yy); g.arc(xx, yy, R, Math.PI, 0); g.closePath(); g.fill(); g.strokeStyle = '#e8d6ad'; g.lineWidth = 3; for (let k = 1; k < 6; k++) { const t = Math.PI + k * Math.PI / 6; g.beginPath(); g.moveTo(xx, yy); g.lineTo(xx + Math.cos(t) * R, yy + Math.sin(t) * R); g.stroke(); } } },
    (g, x, y, w, h, a, b) => { g.fillStyle = b; g.fillRect(x, y, w, h * 0.45); for (let k = 0; k < 7; k++) { const sw = w * (0.9 - k * 0.12), sh = 46; g.fillStyle = k % 2 ? b : a; g.fillRect(x + (w - sw) / 2, y + h - (k + 1) * sh, sw, sh); } P.disc(g, x + w / 2, y + h * 0.26, 70, a); },
    (g, x, y, w, h, a, b) => { P.disc(g, x + w / 2, y + h * 0.42, w * 0.3, b); g.strokeStyle = a; g.lineWidth = 9; for (let k = 0; k < 9; k++) { const yy = y + h * 0.58 + k * 34; g.beginPath(); for (let xx = x; xx <= x + w; xx += 8) g.lineTo(xx, yy + Math.sin((xx - x) / 38 + k) * 9); g.stroke(); } g.fillStyle = a; g.fillRect(x, y + h * 0.55 - 6, w, 8); },
    (g, x, y, w, h, a, b) => { for (let k = -2; k < 14; k++) { g.fillStyle = k % 2 ? a : b; const yy = y + k * 62; g.beginPath(); g.moveTo(x, yy); g.lineTo(x + w / 2, yy + 120); g.lineTo(x + w, yy); g.lineTo(x + w, yy + 62); g.lineTo(x + w / 2, yy + 182); g.lineTo(x, yy + 62); g.closePath(); g.fill(); } },
  ],
  // block-printed repeats: a lattice, fish scales, quatrefoils, waves, spots on stripes, rosettes
  block: [
    (g, x, y, w, h, a, b) => { const s = 92; g.strokeStyle = a; g.lineWidth = 7; for (let k = -12; k < 20; k++) { g.beginPath(); g.moveTo(x + k * s, y); g.lineTo(x + k * s + h, y + h); g.stroke(); g.beginPath(); g.moveTo(x + k * s, y); g.lineTo(x + k * s - h, y + h); g.stroke(); } for (let yy = y; yy < y + h + s; yy += s / 2) for (let xx = x + (Math.round((yy - y) / (s / 2)) % 2) * s / 2; xx < x + w + s; xx += s) P.disc(g, xx, yy, 11, b); },
    (g, x, y, w, h, a, b) => { const R = 52; for (let row = 0, yy = y - R; yy < y + h + R; row++, yy += R * 0.7) for (let xx = x + (row % 2) * R - R; xx < x + w + R; xx += R * 2) { P.disc(g, xx, yy, R, row % 3 ? b : a); P.ring(g, xx, yy, R - 8, a, 3); } },
    (g, x, y, w, h, a, b) => { const s = 120; for (let yy = y; yy < y + h + s; yy += s) for (let xx = x; xx < x + w + s; xx += s) { for (const [dx, dy] of [[0, -1], [1, 0], [0, 1], [-1, 0]]) P.disc(g, xx + dx * 24, yy + dy * 24, 28, a); P.disc(g, xx, yy, 13, b); P.disc(g, xx + s / 2, yy + s / 2, 10, a); } },
    (g, x, y, w, h, a, b) => { for (let k = 0; k * 46 < h + 46; k++) { g.strokeStyle = k % 3 ? a : b; g.lineWidth = 14; g.beginPath(); for (let xx = x - 20; xx <= x + w + 20; xx += 6) g.lineTo(xx, y + k * 46 + Math.sin((xx - x) / 30 + k * 1.3) * 12); g.stroke(); } },
    (g, x, y, w, h, a, b) => { for (let k = 0; k * 76 < w; k++) if (k % 2) { g.fillStyle = b; g.fillRect(x + k * 76, y, 76, h); } for (let yy = y + 38; yy < y + h; yy += 76) for (let xx = x + 38; xx < x + w; xx += 76) P.disc(g, xx, yy, 20, a); },
    (g, x, y, w, h, a, b) => { const s = 150; for (let yy = y, row = 0; yy < y + h + s; yy += s, row++) for (let xx = x + (row % 2) * s / 2; xx < x + w + s; xx += s) { g.fillStyle = a; for (let k = 0; k < 8; k++) { g.save(); g.translate(xx, yy); g.rotate(k * Math.PI / 4); g.beginPath(); g.ellipse(0, -34, 13, 32, 0, 0, Math.PI * 2); g.fill(); g.restore(); } P.disc(g, xx, yy, 16, b); } },
  ],
  // mid-century: overlapping circles, half-moons, stripes and a sun, rings, stacked arcs, turned quarters
  modern: [
    (g, x, y, w, h, a, b) => { P.disc(g, x + w * 0.38, y + h * 0.42, w * 0.3, b); P.disc(g, x + w * 0.62, y + h * 0.55, w * 0.3, a); P.disc(g, x + w * 0.45, y + h * 0.72, w * 0.16, b); },
    (g, x, y, w, h, a, b) => { const s = w / 4; for (let r0 = 0; r0 * s < h; r0++) for (let c0 = 0; c0 < 4; c0++) { const up = (r0 + c0) % 2; g.fillStyle = (r0 + c0) % 3 ? a : b; g.beginPath(); g.arc(x + c0 * s + s / 2, y + r0 * s + (up ? s / 2 : s / 2), s / 2 - 6, up ? 0 : Math.PI, up ? Math.PI : 0); g.closePath(); g.fill(); } },
    (g, x, y, w, h, a, b) => { g.fillStyle = a; g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(-0.5); for (let k = -8; k < 8; k++) if (k % 2) g.fillRect(-w, k * 70, w * 2, 35); g.restore(); P.disc(g, x + w * 0.7, y + h * 0.3, w * 0.2, b); },
    (g, x, y, w, h, a, b) => { for (let k = 14; k > 0; k--) P.disc(g, x + w * 0.3, y + h * 0.65, k * 42, k % 2 ? a : b); },
    (g, x, y, w, h, a, b) => { for (let k = 4; k >= 0; k--) { g.fillStyle = k % 2 ? b : a; g.beginPath(); g.moveTo(x + w * 0.08, y + h - k * 120); g.arc(x + w / 2, y + h - k * 120, w * 0.42, Math.PI, 0); g.closePath(); g.fill(); } },
    (g, x, y, w, h, a, b) => { const s = w / 5; for (let r0 = 0; r0 * s < h; r0++) for (let c0 = 0; c0 < 5; c0++) { const rot = ((r0 * 3 + c0 * 7) % 4) * Math.PI / 2; g.save(); g.translate(x + c0 * s + s / 2, y + r0 * s + s / 2); g.rotate(rot); g.fillStyle = (r0 + c0) % 2 ? a : b; g.beginPath(); g.moveTo(-s / 2, -s / 2); g.arc(-s / 2, -s / 2, s, 0, Math.PI / 2); g.closePath(); g.fill(); g.restore(); } },
  ],
};

// ---- A clean, modern poster: plain warm-white stock, the hero picture in
// full colour edge to edge across the top, the title set big in the site's
// sans, a quiet line under it, and a thin rule over its number and years
const SANS = '"Archivo Site", "Archivo", Helvetica, Arial, sans-serif';
function paintClean(d, i, hero) {
  const W = 1044, H = 1500, M = 64;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.fillStyle = '#f6f3ee'; g.fillRect(0, 0, W, H);
  const ih = 820;
  if (hero) {
    const k = Math.max(W / hero.width, ih / hero.height), w = hero.width * k, h = hero.height * k;
    g.save(); g.beginPath(); g.rect(0, 0, W, ih); g.clip();
    g.drawImage(hero, (W - w) * (FOCUS_X[d.id] ?? 0.5), (ih - h) / 2, w, h);
    g.restore();
  } else { g.fillStyle = '#e4ded3'; g.fillRect(0, 0, W, ih); }
  g.textAlign = 'left'; g.textBaseline = 'alphabetic';
  g.fillStyle = '#8a8073'; g.font = `600 28px ${SANS}`; g.letterSpacing = '4px';
  g.fillText((d.meta || '').toUpperCase(), M, ih + 84);
  const words = boardLines(d);
  g.fillStyle = '#16120e';
  let px = 150; const font = () => `800 ${px}px ${SANS}`;
  g.font = font(); g.letterSpacing = '-2px';
  while (Math.max(...words.map((w) => g.measureText(w).width)) > W - 2 * M && px > 60) { px -= 4; g.font = font(); }
  if (words.length > 1) { px = Math.min(px, 118); g.font = font(); }
  let y = ih + 110 + px * 0.82;
  for (const w of words) { g.fillText(w, M - 4, y); y += px * 0.95; }
  g.fillStyle = '#5c544a'; g.letterSpacing = '0px';
  let lpx = 36; g.font = `400 ${lpx}px ${SANS}`;
  const lede = d.lede || '';
  while (g.measureText(lede).width > W - 2 * M && lpx > 24) { lpx -= 2; g.font = `400 ${lpx}px ${SANS}`; }
  g.fillText(lede, M, Math.min(y + 20, H - 150));
  g.strokeStyle = '#16120e'; g.lineWidth = 2; g.beginPath(); g.moveTo(M, H - 104); g.lineTo(W - M, H - 104); g.stroke();
  g.fillStyle = '#16120e'; g.font = `600 30px ${SANS}`; g.letterSpacing = '2px';
  g.fillText(String(i + 1).padStart(2, '0'), M, H - 58);
  const years = (d.meta || '').match(/\d{4}(\s*[–-]\s*\d{4})?/)?.[0] ?? '';
  g.textAlign = 'right'; g.fillText(years, W - M, H - 58);
  g.letterSpacing = '0px';
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return tex;
}

// ---- A vintage poster, painted: aged, foxed paper, a double rule, the
// hero printed in a few muted inks, the title set big in Caslon caps

async function paintPoster(d, i, style = POSTER_STYLE, hero = null) {
  if (style === 'clean') return paintClean(d, i, hero);
  const W = 1044, H = 1500, ink = INK[i % INK.length], r = seeded(97 + i * 13);
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  // the paper: warm, mottled, darker toward the edges
  g.fillStyle = '#dfcfa8'; g.fillRect(0, 0, W, H);
  for (let k = 0; k < 90; k++) {
    const x = r() * W, y = r() * H, rad = 40 + r() * 220;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    const dark = r() < 0.55;
    gr.addColorStop(0, dark ? 'rgba(150,110,60,0.07)' : 'rgba(255,248,230,0.09)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  const fibres = new Path2D();
  for (let k = 0; k < 2600; k++) { const x = r() * W, y = r() * H, a = r() * Math.PI; fibres.moveTo(x, y); fibres.lineTo(x + Math.cos(a) * (2 + r() * 6), y + Math.sin(a) * (2 + r() * 6)); }
  g.strokeStyle = 'rgba(120,90,50,0.10)'; g.lineWidth = 1; g.stroke(fibres);
  // the picture: a made-up pattern, printed in two inks (`style`: deco,
  // block or modern; each poster its own motif)
  const M = 78, iw = W - 2 * M - 40, ih = Math.round(iw * 0.86), ix = M + 20, iy = 250;
  g.save(); g.beginPath(); g.rect(ix, iy, iw, ih); g.clip();
  g.fillStyle = PAPER2[i % PAPER2.length]; g.fillRect(ix, iy, iw, ih);
  g.globalCompositeOperation = 'multiply';
  if (style === 'hero' || !PATTERNS[style]) {
    // the case study's hero, printed: muted and warmed, the paper showing
    // through, under a fine halftone screen
    if (hero) {
      const k = Math.max(iw / hero.width, ih / hero.height), w = hero.width * k, h = hero.height * k;
      g.globalCompositeOperation = 'source-over';
      g.filter = 'sepia(0.45) saturate(0.8) contrast(1.06)';
      g.drawImage(hero, ix + (iw - w) * (FOCUS_X[d.id] ?? 0.5), iy + (ih - h) / 2, w, h);
      g.filter = 'none';
      g.globalCompositeOperation = 'multiply'; g.fillStyle = '#e4d2aa'; g.fillRect(ix, iy, iw, ih);
      g.globalCompositeOperation = 'soft-light'; g.fillStyle = 'rgba(60,40,20,0.35)';
      const dots = new Path2D();
      for (let y = iy; y < iy + ih; y += 6) for (let x = ix + ((y / 6) % 2) * 3; x < ix + iw; x += 6) dots.rect(x, y, 1.6, 1.6);
      g.fill(dots);
    }
  } else PATTERNS[style][i % 6](g, ix, iy, iw, ih, ink, INK2[i % INK2.length], r);
  // the ink not quite solid: rubbed in specks, as a block leaves it
  g.globalCompositeOperation = 'source-over';
  const rub = new Path2D();
  for (let k = 0; k < 2400; k++) rub.rect(ix + r() * iw, iy + r() * ih, 1 + r() * 2, 1 + r() * 2);
  g.fillStyle = 'rgba(232,214,176,0.45)'; g.fill(rub);
  g.restore();
  g.strokeStyle = ink; g.lineWidth = 3; g.strokeRect(ix, iy, iw, ih);
  // the double rule round it all
  g.strokeStyle = ink; g.lineWidth = 6; g.strokeRect(M - 24, M - 24, W - 2 * M + 48, H - 2 * M + 48);
  g.lineWidth = 2; g.strokeRect(M - 8, M - 8, W - 2 * M + 16, H - 2 * M + 16);
  // above the picture: what it is, spaced capitals, between short rules
  g.fillStyle = ink; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
  g.font = `400 36px ${FELL_SC}`; g.letterSpacing = '7px';
  const meta = (d.meta || '').toUpperCase().replace(/\s*·\s*/g, '  ·  ');
  let mpx = 36; while (g.measureText(meta).width > W - 2 * M - 80 && mpx > 22) { mpx -= 1; g.font = `400 ${mpx}px ${FELL_SC}`; }
  g.fillText(meta, W / 2, 178);
  g.lineWidth = 2; g.beginPath(); g.moveTo(W / 2 - 60, 206); g.lineTo(W / 2 + 60, 206); g.stroke();
  // the title, big
  const words = boardLines(d);
  g.fillStyle = '#1e140d';
  let px = 150; const titleW = W - 2 * M - 30;
  const font = () => `700 ${px}px ${SERIF}`;
  g.font = font(); g.letterSpacing = '6px';
  while (Math.max(...words.map((w) => g.measureText(w).width)) > titleW && px > 60) { px -= 4; g.font = font(); }
  if (words.length > 1) px = Math.min(px, 120), g.font = font();
  let y = iy + ih + 40 + px * 0.9;
  for (const w of words) { g.fillText(w, W / 2, y); y += px * 1.02; }
  // the line under it
  g.font = `italic 400 48px ${FELL}`; g.letterSpacing = '0px'; g.fillStyle = ink;
  const lede = d.lede || d.summary || '';
  let lpx = 48; while (g.measureText(lede).width > W - 2 * M - 60 && lpx > 28) { lpx -= 2; g.font = `italic 400 ${lpx}px ${FELL}`; }
  g.fillText(lede, W / 2, Math.min(y + 18, H - M - 120));
  // the foot: its number and year
  g.strokeStyle = ink; g.lineWidth = 2; g.beginPath(); g.moveTo(M + 10, H - M - 70); g.lineTo(W - M - 10, H - M - 70); g.stroke();
  g.font = `400 40px ${FELL_SC}`; g.letterSpacing = '5px'; g.fillStyle = ink;
  g.textAlign = 'left'; g.fillText(`Nº ${String(i + 1).padStart(2, '0')}`, M + 10, H - M - 20);
  g.textAlign = 'right'; g.fillText(d.book?.year || '', W - M - 10, H - M - 20);
  // wear: the ink rubbed in specks, foxing, two old folds, the edges browned
  g.letterSpacing = '0px';
  const specks = new Path2D();
  for (let k = 0; k < 1800; k++) specks.rect(r() * W, r() * H, 1 + r() * 2.5, 1 + r() * 2.5);
  g.fillStyle = 'rgba(223,207,168,0.35)'; g.fill(specks);
  for (let k = 0; k < 26; k++) {
    const x = r() * W, y = r() * H, rad = 3 + r() * 14;
    const gr = g.createRadialGradient(x, y, 0, x, y, rad);
    gr.addColorStop(0, 'rgba(140,90,40,0.28)'); gr.addColorStop(1, 'rgba(140,90,40,0)');
    g.fillStyle = gr; g.fillRect(x - rad, y - rad, rad * 2, rad * 2);
  }
  for (const [x0, y0, x1, y1] of [[W / 2, 0, W / 2, H], [0, H / 2, W, H / 2]]) {
    g.strokeStyle = 'rgba(255,250,235,0.35)'; g.lineWidth = 3; g.beginPath(); g.moveTo(x0 + 2, y0 + 2); g.lineTo(x1 + 2, y1 + 2); g.stroke();
    g.strokeStyle = 'rgba(110,80,45,0.16)'; g.lineWidth = 2; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
  }
  g.globalCompositeOperation = 'multiply';
  for (const [x0, y0, x1, y1] of [[0, 0, 70, 0], [W, 0, W - 70, 0], [0, 0, 0, 70], [0, H, 0, H - 70]]) {
    const gr = g.createLinearGradient(x0, y0, x1, y1);
    gr.addColorStop(0, 'rgba(170,125,70,0.55)'); gr.addColorStop(1, 'rgba(170,125,70,0)');
    g.fillStyle = gr; g.fillRect(0, 0, W, H);
  }
  g.globalCompositeOperation = 'source-over';
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 8;
  return tex;
}

// ---- An old leather book's spine: grain, raised bands, gilt rules, a title
// label and small tools; and a mask of where the gilt is, for its shine

function paintSpine(w, h, r, leather, label) {
  const S = 512 / h, W = Math.max(48, Math.round(w * S)), H = 512;
  const col = document.createElement('canvas'); col.width = W; col.height = H;
  const met = document.createElement('canvas'); met.width = W; met.height = H;
  const g = col.getContext('2d'), m = met.getContext('2d');
  g.fillStyle = leather; g.fillRect(0, 0, W, H);
  m.fillStyle = '#000'; m.fillRect(0, 0, W, H);
  const grain = new Path2D();
  for (let k = 0; k < 900; k++) grain.rect(r() * W, r() * H, 1 + r() * 2, 1 + r() * 2);
  g.fillStyle = 'rgba(0,0,0,0.25)'; g.fill(grain);
  // the spine's round: lighter down the middle, dark at the joints
  const gr = g.createLinearGradient(0, 0, W, 0);
  gr.addColorStop(0, 'rgba(0,0,0,0.55)'); gr.addColorStop(0.5, 'rgba(255,230,190,0.10)'); gr.addColorStop(1, 'rgba(0,0,0,0.55)');
  g.fillStyle = gr; g.fillRect(0, 0, W, H);
  // rubbed at head and tail
  for (const y of [0, H - 14]) { g.fillStyle = 'rgba(190,150,100,0.18)'; g.fillRect(0, y, W, 14); }
  const gild = (fn) => { g.fillStyle = g.strokeStyle = GILT; m.fillStyle = m.strokeStyle = '#fff'; fn(g); fn(m); };
  const bands = [0.13, 0.3, 0.47, 0.64, 0.81].map((f) => f * H);
  for (const y of bands) {
    g.fillStyle = 'rgba(0,0,0,0.45)'; g.fillRect(0, y - 9, W, 4); g.fillStyle = 'rgba(255,220,170,0.16)'; g.fillRect(0, y - 4, W, 6);
    gild((c) => { c.fillRect(3, y - 13, W - 6, 2); c.fillRect(3, y + 5, W - 6, 2); });
  }
  // a dark title label between the first two bands
  const [a, b] = [bands[0] + 12, bands[1] - 16];
  g.fillStyle = label; g.fillRect(4, a, W - 8, b - a);
  gild((c) => { c.lineWidth = 1.5; c.strokeRect(6, a + 2, W - 12, b - a - 4); for (let k = 0; k < 3; k++) c.fillRect(W * 0.2, a + (b - a) * (0.35 + k * 0.15), W * 0.6, 2); });
  // a small tool in each panel below
  for (let k = 1; k < bands.length - 1; k++) {
    const y = (bands[k] + bands[k + 1]) / 2, s = Math.min(W * 0.18, 10);
    gild((c) => { c.beginPath(); c.moveTo(W / 2, y - s); c.lineTo(W / 2 + s, y); c.lineTo(W / 2, y + s); c.lineTo(W / 2 - s, y); c.closePath(); c.fill(); });
  }
  const map = new THREE.CanvasTexture(col); map.colorSpace = THREE.SRGBColorSpace; map.anisotropy = 4;
  const metal = new THREE.CanvasTexture(met);
  return { map, metal };
}

// ---- The whole print finder, built into the opening

export { paintPoster };

export async function printFinder(scene, mats, open, projects, drawerCells = []) {
  const wood = mats.wall;
  const { x0: XA, x1: XB, y1: Y1, row: ROW, base: BASE, top: TOP, depth: DEPTH, bt: BT, t: T } = open;
  const CX = (XA + XB) / 2;
  const group = new THREE.Group(); group.name = 'print finder';
  scene.add(group);
  const steel = new THREE.MeshStandardMaterial({ color: '#1a1917', metalness: 0.7, roughness: 0.4 });
  const brass = new THREE.MeshStandardMaterial({ color: '#b58f45', metalness: 0.9, roughness: 0.32 });
  const box = (w, h, d, mat, x, y, z, parent = group) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    m.position.set(x, y, z); m.castShadow = m.receiveShadow = true; parent.add(m); return m;
  };
  try { await Promise.all([document.fonts.load(`700 80px ${SERIF}`), document.fonts.load(`italic 400 40px ${SERIF}`), document.fonts.load(`600 40px ${SERIF}`), document.fonts.load(`800 80px ${SANS}`), document.fonts.load(`400 30px ${SANS}`), document.fonts.load(`400 40px ${FELL_SC}`), document.fonts.load(`italic 400 40px ${FELL}`)]); } catch (e) {}

  // the case studies' own words (tools/sync_cases.py, from the pages)
  let cases = {};
  try { cases = await (await fetch('assets/cases/book/cases.json')).json(); } catch (e) {}

  // -- the long shelf: books either side of the light panel
  const r = seeded(41);
  const shelfZ = -DEPTH + 0.02;  // the books stand back against the wall
  const pageMat = new THREE.MeshStandardMaterial({ color: '#d9c9a3', roughness: 0.9 });
  const book = (x, h, t, d, i, lean = 0) => {
    const leather = LEATHER[i % LEATHER.length];
    const { map, metal } = paintSpine(t, h, r, leather, LEATHER[(i + 3) % LEATHER.length]);
    const spine = new THREE.MeshStandardMaterial({ map, metalnessMap: metal, metalness: 1, roughness: 0.55, color: '#ffffff' });
    const side = new THREE.MeshStandardMaterial({ color: leather, roughness: 0.75 });
    const b = new THREE.Group();
    // the boards, the text block a little inside them, the round spine
    const board = 0.004;
    for (const s of [-1, 1]) box(board, h, d, side, s * (t / 2 - board / 2), h / 2, 0, b);
    box(t - 2 * board, h - 0.008, d - 0.006, pageMat, 0, h / 2, -0.003, b);
    const round = new THREE.Mesh(new THREE.CylinderGeometry(t / 2, t / 2, h, 16, 1, false, -Math.PI / 2, Math.PI), [spine]);
    round.geometry.clearGroups(); round.geometry.addGroup(0, Infinity, 0);
    round.scale.z = 0.35; round.position.set(0, h / 2, d / 2); round.castShadow = round.receiveShadow = true; b.add(round);
    b.position.set(x, Y1, shelfZ + d / 2);
    if (lean) { b.rotation.z = lean; }
    group.add(b);
  };
  const PANEL_W = 1.0;
  for (const dir of [1, -1]) {
    let x = dir > 0 ? XA + 0.05 : XB - 0.05;
    const stop = dir > 0 ? CX - PANEL_W / 2 - 0.12 : CX + PANEL_W / 2 + 0.12;
    // a brass bookend at the outer end
    box(0.006, 0.13, 0.1, brass, x - dir * 0.006, Y1 + 0.065, shelfZ + 0.09);
    for (let i = 0; ; i++) {
      const t = 0.026 + r() * 0.026, h = 0.15 + r() * 0.07, d = 0.13 + r() * 0.05;
      if ((stop - (x + dir * t)) * dir < 0.08) {
        // the last one leans against the rest
        const lean = -dir * 0.22;
        book(x + dir * (t / 2 + Math.sin(0.22) * h / 2), h, t, d, i + (dir > 0 ? 0 : 4), lean);
        break;
      }
      book(x + dir * t / 2, h, t, d, i + (dir > 0 ? 0 : 4));
      x += dir * (t + 0.002);
    }
  }

  // the light panel: a black steel case, two glass halves lit from behind
  const panelC = document.createElement('canvas'); panelC.width = 1200; panelC.height = 200;
  const glowC = document.createElement('canvas'); glowC.width = 1200; glowC.height = 200;
  const panelTex = new THREE.CanvasTexture(panelC); panelTex.colorSpace = THREE.SRGBColorSpace;
  const glowTex = new THREE.CanvasTexture(glowC); glowTex.colorSpace = THREE.SRGBColorSpace;
  let litNow;
  const light = (lit) => {
    if (lit === litNow) return;
    litNow = lit;
    const p = panelC.getContext('2d'), q = glowC.getContext('2d');
    q.fillStyle = '#000'; q.fillRect(0, 0, 1200, 200);
    p.fillStyle = '#141414'; p.fillRect(0, 0, 1200, 200);
    [['Client', 'client', 14], ['Open Source', 'open', 606]].forEach(([word, key, x]) => {
      const on = lit === key, W = 580;
      p.fillStyle = '#100f0d'; p.fillRect(x, 14, W, 172);
      // both words at one size: the size the longer one fits
      let px = 76; const f = () => `600 ${px}px ${SERIF}`; p.font = f(); p.letterSpacing = '8px';
      while (p.measureText('OPEN SOURCE').width > 500 && px > 30) { px -= 2; p.font = f(); }
      p.textAlign = 'center'; p.textBaseline = 'middle'; p.fillStyle = on ? '#ffe9b8' : '#3a342c';
      p.fillText(word.toUpperCase(), x + W / 2, 104);
      if (on) { q.font = p.font; q.letterSpacing = '8px'; q.textAlign = 'center'; q.textBaseline = 'middle'; q.fillStyle = '#ffd98a'; q.fillText(word.toUpperCase(), x + W / 2, 104); }
    });
    panelTex.needsUpdate = true; glowTex.needsUpdate = true;
  };
  const panelMat = new THREE.MeshStandardMaterial({ map: panelTex, emissive: '#ffffff', emissiveMap: glowTex, emissiveIntensity: 1.6, roughness: 0.35 });
  box(PANEL_W, 0.15, 0.04, [steel, steel, steel, steel, panelMat, steel], CX, Y1 + 0.085, -0.1);
  box(0.03, 0.01, 0.06, steel, CX - PANEL_W * 0.35, Y1 + 0.005, -0.1);
  box(0.03, 0.01, 0.06, steel, CX + PANEL_W * 0.35, Y1 + 0.005, -0.1);
  light(null);

  // -- the track, under the long shelf
  const TRACKY = Y1 - BT - 0.012;
  box(XB - XA - 0.02, 0.022, DEPTH - 0.08, steel, CX, TRACKY, -DEPTH / 2);

  // -- the posters: every case study with a page, but the illustrations
  // (those are in the drawers)
  // in the lo-fi homepage's order, with its titles, meta lines and summaries
  // (assets/cases/book/home.json, read from the homepage by tools/sync_cases.py),
  // so the two sites always list the same case studies the same way
  let home = [];
  try { home = await (await fetch('assets/cases/book/home.json')).json(); } catch (e) {}
  const listed = projects.filter((p) => p.book && !p.empty && p.id !== 'artwork');
  const shown = home.length ? home.map((h) => {
    const p = listed.find((q) => q.id === h.id);
    return p && Object.assign(p, { name: h.title, meta: h.meta, summary: h.summary || p.summary, board: h.title });
  }).filter(Boolean) : listed;
  const n = shown.length;
  const trackZ = (i) => -DEPTH + 0.09 + i * ((DEPTH - 0.15) / Math.max(1, n - 1));
  const posters = [];
  for (const [i, d] of shown.entries()) {
    const c = cases[d.id];
    const data = Object.assign(d, c ? { lede: c.lede || d.lede, blurb: c.blurb, facts: c.facts } : {});
    await breathe();
    const tex = await paintPoster(data, i, POSTER_STYLE, ['hero', 'clean'].includes(POSTER_STYLE) ? await loadImage(POSTER_PICTURE[d.id] ?? d.hero) : null);
    const pivot = new THREE.Group(); pivot.name = `poster ${d.id}`;
    const top = -0.06, ph = PH + 2 * F;
    const fk = new Kit(20 + i);
    fk.beam(V(-PW / 2 - F, top - F / 2, 0), V(PW / 2 + F, top - F / 2, 0), 0.02, F, wood, V(0, 0, 1));
    fk.beam(V(-PW / 2 - F, top - ph + F / 2, 0), V(PW / 2 + F, top - ph + F / 2, 0), 0.02, F, wood, V(0, 0, 1));
    fk.beam(V(-PW / 2 - F / 2, top - F, 0), V(-PW / 2 - F / 2, top - ph + F, 0), 0.02, F, wood, V(0, 0, 1));
    fk.beam(V(PW / 2 + F / 2, top - F, 0), V(PW / 2 + F / 2, top - ph + F, 0), 0.02, F, wood, V(0, 0, 1));
    const fr = fk.build('frame');
    fr.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
    pivot.add(fr);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(PW, PH), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.85, color: POSTER_STYLE === 'clean' ? '#d9d6d0' : '#c2b59b' }));
    face.name = 'face'; face.position.set(0, top - F - PH / 2, 0.004); face.receiveShadow = true;
    pivot.add(face);
    box(PW, PH, 0.006, new THREE.MeshStandardMaterial({ color: '#3a3128', roughness: 0.9 }), 0, top - F - PH / 2, -0.002, pivot);
    for (const s of [-1, 1]) box(0.004, 0.05, 0.004, steel, s * PW * 0.35, top + 0.025, 0, pivot);
    box(PW * 0.75, 0.012, 0.016, steel, 0, top + 0.05, 0, pivot);
    pivot.position.set(CX, TRACKY - 0.017, trackZ(i));
    group.add(pivot);
    const poster = {
      kind: 'poster', data, index: i, title: data.name, meta: data.meta,
      group: pivot, lid: new THREE.Object3D(), items: [], open: 0, hover: 0, goalRot: 0,
      slot: { userData: { col: i } }, setOpen() {},
      // as the reader's book: its root and its face (the box flies out of the face)
      book: { root: pivot },
      z: trackZ(i), goal: new THREE.Vector3(), top: TRACKY - 0.017 + top,
    };
    pivot.traverse((o) => { if (o.isMesh) o.userData.bin = poster; });
    posters.push(poster);
  }

  // -- the drawers along the foot, a bin cell high
  const drawers = [];
  const dh = ROW - BT - BASE, dw = open.cell, DD = DEPTH - 0.04;
  await breathe();
  // a drawer: a flush front with a brass card frame (the label, or a blank
  // card) and a cup pull, and the box behind it; `g` slides out along z
  await loadLabelFont();
  const makeDrawer = (cx, cy, w, h, depth, word, seed, scale = 1) => {
    const g = new THREE.Group(); g.position.set(cx, cy, 0); group.add(g);
    const k = new Kit(seed);
    k.beam(V(-w / 2, 0, -0.011), V(w / 2, 0, -0.011), h, 0.022, wood, V(0, 1, 0));
    for (const s of [-1, 1]) k.beam(V(s * (w / 2 - 0.008), -h / 2 + 0.01, -0.022 - depth / 2), V(s * (w / 2 - 0.008), h / 2 - 0.04 * scale, -0.022 - depth / 2), depth, 0.012, wood, V(0, 0, 1));
    k.beam(V(-w / 2 + 0.014, -h / 2 + 0.01, -0.022 - depth + 0.006), V(w / 2 - 0.014, -h / 2 + 0.01, -0.022 - depth + 0.006), h - 0.05 * scale, 0.012, wood, V(0, 1, 0));
    k.beam(V(-w / 2 + 0.014, -h / 2 + 0.006, -0.022 - depth / 2), V(w / 2 - 0.014, -h / 2 + 0.006, -0.022 - depth / 2), depth, 0.008, wood, V(0, 0, 1));
    const built = k.build('drawer');
    built.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; });
    g.add(built);
    labelHandle(g, word ? DRAWER_NAME[word] : '', LABELS.map((w) => DRAWER_NAME[w]), brass, box, scale);
    return g;
  };
  // just for fun: little drawers in a few cells of the towers, at arm height;
  // they slide out and back, nothing in them
  const toys = [];
  for (const [n, c] of drawerCells.entries()) {
    const across = c.x1 - c.x0 > 0.42 ? 2 : 1, rows = c.y1 - c.y0 > 0.26 ? 2 : 1;
    // a frame round the cell's drawers, the dividers between
    const fk = new Kit(80 + n);
    const cw = (c.x1 - c.x0 - (across - 1) * T) / across, ch = (c.y1 - c.y0 - (rows - 1) * BT) / rows;
    for (let a = 1; a < across; a++) { const e = c.x0 + a * cw + (a - 1) * T + T / 2; fk.beam(V(e, c.y0, -DEPTH / 2), V(e, c.y1, -DEPTH / 2), DEPTH, T, wood, V(0, 0, 1)); }
    for (let b = 1; b < rows; b++) { const e = c.y0 + b * ch + (b - 1) * BT + BT / 2; fk.beam(V(c.x0, e, -DEPTH / 2), V(c.x1, e, -DEPTH / 2), DEPTH, BT, wood, V(0, 0, 1)); }
    if (across > 1 || rows > 1) { const f = fk.build('toy frame'); f.traverse((o) => { if (o.isMesh) o.castShadow = o.receiveShadow = true; }); group.add(f); }
    for (let a = 0; a < across; a++) for (let b = 0; b < rows; b++) {
      const cx = c.x0 + a * (cw + T) + cw / 2, cy = c.y0 + b * (ch + BT) + ch / 2;
      const g = makeDrawer(cx, cy, cw - 0.008, ch - 0.008, DEPTH - 0.05, '', 90 + n * 4 + a * 2 + b, Math.min(1, (ch - 0.008) / 0.23, (cw - 0.008) / 0.34));
      const toy = { kind: 'toy', title: '', g, open: 0, hover: 0, col: cx, shut: true };
      g.traverse((o) => { if (o.isMesh) o.userData.toy = toy; });
      toys.push(toy);
    }
  }
  for (const [i, word] of LABELS.slice(0, open.drawers).entries()) {
    const x0 = XA + i * (dw + T), cx = x0 + dw / 2, cy = BASE + dh / 2;
    const gap = 0.004, w = dw - 2 * gap, h = dh - 2 * gap;
    const g = makeDrawer(cx, cy, w, h, DD, word, 60 + i);
    // the box opens out of the drawer front (an unseen plane over it)
    const faceRoot = new THREE.Group(); g.add(faceRoot);
    const face = new THREE.Mesh(new THREE.PlaneGeometry(w * 0.6, h * 0.9), new THREE.MeshBasicMaterial({ visible: false }));
    face.name = 'face'; face.position.z = 0.002; faceRoot.add(face);
    const art = projects.find((p) => p.id === (DRAWER_PAGE[word] ?? 'artwork')) ?? {};
    const tag = DRAWER_TAG[word];
    const data = {
      id: `art-${word.toLowerCase()}`, name: DRAWER_NAME[word], meta: 'Illustration work', lede: art.lede || 'Illustration work',
      hero: art.hero, href: DRAWER_PAGE[word] ? art.href : `artwork.html${tag ? `?tag=${tag}` : ''}`,
    };
    const drawer = {
      kind: 'drawer', word, title: DRAWER_NAME[word], meta: 'Illustration work', g, open: 0, hover: 0, col: i, data, items: [],
      book: { root: faceRoot },
      setOpen(k) { drawer.open = k * 0.24; g.position.z = drawer.open; },
    };
    g.traverse((o) => { if (o.isMesh) o.userData.drawer = drawer; });
    drawers.push(drawer);
  }

  return { group, posters, drawers, toys, light, bounds: { XA, XB, CX, Y1, TRACKY, DEPTH }, trackZ };
}

// ---- What each illustration drawer holds (the pictures are the portfolio's,
// from artwork.html and waipo.html). A banner may name where it was first
// published (`link`), shown under it when it's picked up.
const ART = (f) => `img/Personal Art/${f}`;
const ILLUSTRATIONS = {
  Banner: [
    { src: ART('Heroimg.png'), title: 'AI Certification in Healthcare', link: 'https://www.goinvo.com/vision/ai-design-certification' },
    { src: ART('Maya case study banner_zoomout.png'), title: 'Maya case study' },
    { src: ART('01_visuals in health comm_hero6.jpg'), title: 'Visuals in Health Communication' },
    { src: ART('banner visual primary self care.png'), title: 'Primary self care' },
  ],
  Card: [
    ['Claire_1st anniversary.jpg', 'Claire, 1st anniversary'], ['Craig 8th year.jpg', 'Craig, 8th year'], ['Jen_12 year bw.png', 'Jen, 12 years'],
    ['Jon_14th year2.jpg', 'Jon, 14th year'], ['Megan gift card.jpg', 'Megan, gift card'], ['Parsuree_4th anniversary.png', 'Parsuree, 4th anniversary'],
    ['Sharon_6th anniversary.jpg', 'Sharon, 6th anniversary'], ['Sharon_leaving.png', 'Sharon, leaving'], ['Shayla_2nd year.png', 'Shayla, 2nd year'],
    ['Tala_2nd year2.jpg', 'Tala, 2nd year'],
  ].map(([f, title]) => ({ src: ART(f), title })).concat([
    // (the T-shirt, in with the cards: one piece, the black print, which turns gold when you hover it)
    { src: ART('Kindness is power_on dark.jpg'), alt: ART('Kindness is power_on light.jpg'), title: 'Kindness is Power T-shirt' },
  ]),
  Comic: Array.from({ length: 20 }, (_, i) => ({ src: `img/Waipo/page_${String(i + 1).padStart(2, '0')}.jpg`, title: `Waipo?, page ${i + 1}` })),
  Merch: [
    { src: ART('Kindness is power_on dark.jpg'), title: 'Kindness is Power T-shirt, on dark' },
    { src: ART('Kindness is power_on light.jpg'), title: 'Kindness is Power T-shirt, on light' },
  ],
};
const el = (tag, cls, text) => { const e = document.createElement(tag); if (cls) e.className = cls; if (text) e.textContent = text; return e; };

// Sifting a drawer: an illustration drawer slides out and its pieces float up
// out of it into a stack in perspective over the greyed wall: the first in
// front, whole, and every other behind it receding upward, a strip of each
// showing. Point at one and the pieces in front of it slide forward and down
// to let you peek into it. A click picks any of them up: it alone, big, with
// arrows either side to step through. A click on it, on empty space or Esc
// puts it back. With nothing picked up, a scroll (or swipe, or the arrow
// keys) flips the front piece away, and back; a click on empty space or Esc
// puts the pieces back and shuts the drawer.
class Fan {
  constructor(reader) {
    this.reader = reader;
    this.dim = el('div', 'sift-dim'); this.dim.hidden = true;
    this.layer = el('div', 'sift'); this.layer.hidden = true;
    this.layer.setAttribute('role', 'dialog');
    this.prev = el('button', 'sift-arrow sift-prev', '←'); this.prev.type = 'button'; this.prev.setAttribute('aria-label', 'Previous');
    this.next = el('button', 'sift-arrow sift-next', '→'); this.next.type = 'button'; this.next.setAttribute('aria-label', 'Next');
    this.caption = el('div', 'sift-caption');
    this.link = el('a', 'sift-link'); this.link.target = '_blank'; this.link.rel = 'noopener';
    this.link.innerHTML = 'See where it was published <span aria-hidden="true">↗</span>';
    document.body.append(this.dim, this.layer);
    this.layer.append(this.prev, this.next, this.caption, this.link);
    this.layer.addEventListener('click', (e) => {
      if (e.target.closest('.sift-arrow, .sift-link')) return;
      const p = e.target.closest('.sift-p');
      if (this.viewing) return this.unview();               // the picture or anywhere: put it back
      if (p) return this.view(+p.dataset.i);                // any piece: pick it up
      this.close();
    });
    this.prev.addEventListener('click', () => this.go(this.vi - 1));
    this.next.addEventListener('click', () => this.go(this.vi + 1));
    // a scroll sifts, one piece a notch (and puts a picked-up piece back first)
    let last = 0, acc = 0;
    this.layer.addEventListener('wheel', (e) => {
      e.preventDefault();
      if (this.closing) return;
      acc += e.deltaY;
      const now = performance.now();
      if (Math.abs(acc) < 30 || now - last < 180) return;
      last = now;
      const dir = Math.sign(acc); acc = 0;
      if (this.viewing) this.unview();
      this.go(this.at + dir);
    }, { passive: false });
    // and a swipe, up or down
    let touch = null;
    this.layer.addEventListener('touchstart', (e) => { touch = e.touches[0].clientY; }, { passive: true });
    this.layer.addEventListener('touchend', (e) => {
      if (touch == null) return;
      const dy = touch - e.changedTouches[0].clientY; touch = null;
      if (Math.abs(dy) < 40) return;
      if (this.viewing) this.unview();
      this.go(this.at + Math.sign(dy));
    });
    addEventListener('keydown', (e) => {
      if (!this.drawer || this.closing) return;
      if (e.key === 'Escape') { e.stopImmediatePropagation(); this.viewing ? this.unview() : this.close(); }
      else if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { e.preventDefault(); this.go((this.viewing ? this.vi : this.at) + 1); }
      else if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { e.preventDefault(); this.go((this.viewing ? this.vi : this.at) - 1); }
      else if ((e.key === 'Enter' || e.key === ' ') && !this.viewing) { e.preventDefault(); this.view(this.hov >= 0 ? this.hov : this.at); }
    }, true);
    addEventListener('resize', () => { if (this.drawer && !this.closing) this.place(); });
  }

  url(src) { return new URL(src, CONFIG.caseStudies).href; }

  // the drawer's front, on screen
  drawerPoint() {
    const r = this.reader, g = this.drawer.g, c = r.camera;
    c.updateMatrixWorld(); g.updateMatrixWorld(true);
    const p = new THREE.Vector3().setFromMatrixPosition(g.matrixWorld).project(c);
    return { x: (p.x + 1) / 2 * innerWidth, y: (1 - p.y) / 2 * innerHeight };
  }

  get comic() { return this.drawer?.word === 'Comic'; }

  // every piece's place. The stack: the front piece (the first, to start with)
  // lowest and biggest, whole; all the others behind it, receding upward in
  // perspective, a strip of each showing. Point at one and the pieces in front
  // of it slide forward and down to let you peek into it. A piece that has
  // been flipped past (a scroll) drifts down and away. Each picture whole, at
  // its own shape. A click picks any of them up.
  place(fromDrawer = false) {
    const W = innerWidth, H = innerHeight, bar = 64;
    const cx = W / 2, cy = bar + (H - bar) * 0.62;
    const wide = this.drawer.word === 'Banner';
    const maxW = Math.min(W * (wide ? 0.7 : 0.5), wide ? 720 : 440), maxH = (H - bar) * 0.34;
    const d0 = this.drawerPoint();
    const n = this.items.length;
    const sz = this.items.map((it) => { const iw = it.w || 4, ih = it.h || 3, k = Math.min(maxW / iw, maxH / ih); return { w: iw * k, h: ih * k }; });
    const front = sz[this.at];
    // the strips behind: as tall as fits between the front piece's top and the top bar
    const behind = n - 1 - this.at;
    const STRIP = Math.max(12, Math.min(34, ((cy - front.h / 2) - (bar + 26)) / Math.max(1, behind)));
    const y = [];
    let edge = -front.h / 2;
    for (let j = this.at + 1; j < n; j++) { edge -= STRIP; y[j] = edge + sz[j].h / 2; }
    // pointing at one behind: the ones in front of it slide forward and down
    const h = !this.viewing && !fromDrawer && !this.closing && this.hov > this.at ? this.hov : -1;
    const PEEK = h >= 0 ? sz[h].h * 0.62 : 0;
    const MID = 'translate(-50%, -50%)';
    this.pieces.forEach((p, i) => {
      const { w, h: ph } = sz[i];
      Object.assign(p.style, { width: `${w}px`, height: `${ph}px`, left: `${cx}px`, top: `${cy}px` });
      const d = i - this.at, a = Math.abs(d);
      let tf, op = 1, z = 100 - a, light = 1, live = true;
      const slid = h >= 0 && i >= this.at && i < h;   // in front of the one being peeked into
      if (fromDrawer || this.closing) { tf = `translate(${d0.x - cx}px, ${d0.y - cy}px) ${MID} scale(0.18)`; op = 0; live = false; }
      else if (this.viewing && i === this.vi) {
        // picked up: big, in the middle of the screen
        const k = Math.min((W - 220) / w, (H - bar - 110) / ph);
        const mid = bar + (H - bar) / 2 - 10;
        tf = `translate(0, ${mid - cy}px) ${MID} scale(${k})`;
        z = 200;
      } else if (d < 0) {
        // flipped past: drifting down and away
        tf = `translate3d(0, ${front.h / 2 + 60 + a * 40}px, 0) ${MID} rotate(${(a % 2 ? -1 : 1) * 5}deg) scale(0.85)`;
        op = 0; live = false; z = 60 - a;
      } else if (d === 0) {
        tf = slid ? `translate3d(0, ${PEEK}px, 60px) ${MID}` : MID;
      } else {
        const dz = -d * 70;
        tf = slid ? `translate3d(0, ${y[i] + PEEK}px, ${dz + 60}px) ${MID} rotateX(3deg)` : `translate3d(0, ${y[i]}px, ${dz}px) ${MID} rotateX(5deg)`;
        light = slid || i === h ? 1 : Math.max(0.55, 1 - d * 0.045);
        if (i === h) tf = `translate3d(0, ${y[i] - 6}px, ${dz + 40}px) ${MID} rotateX(2deg)`;
      }
      if (this.viewing && i !== this.vi) op *= 0.2;
      p.style.transform = tf; p.style.opacity = String(Math.max(0, op)); p.style.zIndex = String(z);
      p.style.filter = light < 1 ? `brightness(${light})` : '';
      p.style.pointerEvents = live && op > 0.05 ? 'auto' : 'none';
      p.style.transitionDelay = fromDrawer ? `${Math.min(i, 8) * 30}ms` : '0ms';
      p.tabIndex = (this.viewing ? i === this.vi : i === this.at) ? 0 : -1;
    });
    // the line under it: what it is, and where you are
    const cur = this.viewing ? this.vi : h >= 0 ? h : this.at;
    const it = this.items[cur];
    const where = this.comic ? `Page ${cur + 1} of ${n}` : `${cur + 1} of ${n}`;
    this.caption.innerHTML = '';
    if (!this.viewing) {
      if (!this.comic) this.caption.append(el('b', '', it.title));
      this.caption.append(document.createTextNode(`${where} · hover to peek · click to pick it up · scroll to flip${it.alt ? ' · hover the picture to change its colour' : ''}`));
    } else if (this.comic) this.caption.append(document.createTextNode(where));
    else if (it.alt) this.caption.append(document.createTextNode('Hover the picture to change its colour'));
    this.caption.style.top = `${this.viewing ? H - 44 : H - 86}px`;
    this.link.hidden = !(this.viewing && it.link);
    if (it.link) this.link.href = it.link;
    this.prev.hidden = this.next.hidden = !this.viewing;
    this.prev.disabled = cur === 0 && this.comic;
    this.next.disabled = cur === n - 1 && this.comic;
  }

  // to piece `i`: with one picked up, it steps through them (the comic stops
  // at its ends, the rest go round); otherwise the front of the stack moves on
  // (flipping the front piece away, or back), stopping at either end
  go(i, stepping = false) {
    const n = this.items.length;
    if (this.viewing) {
      if (!this.comic) i = (i + n) % n;
      i = Math.max(0, Math.min(n - 1, i));
      if (i === this.vi) return;
      this.vi = i;
    } else {
      i = Math.max(0, Math.min(n - 1, i));
      if (i === this.at) return;
      this.at = i;
    }
    sound.pickup?.('paper');
    this.place();
  }

  view(i = this.at) { if (this.viewing) return; this.vi = i; this.viewing = true; this.hov = -1; this.place(); this.pieces[i].focus({ preventScroll: true }); }
  unview() { if (!this.viewing) return; this.viewing = false; this.place(); this.pieces[this.vi]?.focus({ preventScroll: true }); }

  async open(drawer) {
    const r = this.reader;
    if (this.drawer || r.state !== 'idle') return;
    this.drawer = drawer; this.closing = false; this.viewing = false; this.at = 0; this.vi = 0; this.hov = -1;
    r.state = 'fan';
    r.setHover(null, true);
    r.ui.tip.hidden = true;
    this.items = (ILLUSTRATIONS[drawer.word] ?? []).map((it) => ({ ...it }));
    // (each piece at its own shape: the pictures' sizes, read as they load)
    await Promise.all(this.items.map((it) => new Promise((res) => {
      const img = new Image(); img.decoding = 'async';
      img.onload = () => { it.w = img.naturalWidth; it.h = img.naturalHeight; res(); };
      img.onerror = () => res();
      img.src = this.url(it.src);
      setTimeout(res, 1500);
    })));
    this.pieces = this.items.map((it, i) => {
      const b = el('button', 'sift-p'); b.type = 'button'; b.dataset.i = i;
      b.setAttribute('aria-label', it.title);
      const img = el('img'); img.src = this.url(it.src); img.alt = ''; b.append(img);
      // a piece with a second colour: that one fades in over it while it's hovered
      if (it.alt) { const img2 = el('img', 'sift-alt'); img2.src = this.url(it.alt); img2.alt = ''; b.append(img2); }
      // hovering pops it out of the stack
      b.addEventListener('pointerenter', () => { if (this.closing) return; this.hov = i; this.place(); });
      b.addEventListener('pointerleave', () => { if (this.hov === i) { this.hov = -1; this.place(); } });
      return b;
    });
    this.layer.querySelectorAll('.sift-p').forEach((p) => p.remove());
    this.layer.prepend(...this.pieces);
    this.layer.setAttribute('aria-label', drawer.title);
    sound.pull(r.pan(drawer));
    const from = drawer.open;
    this.dim.hidden = false; this.layer.hidden = false;
    this.layer.classList.add('still');
    this.place(true);
    this.layer.getBoundingClientRect();
    this.layer.classList.remove('still');
    requestAnimationFrame(() => this.dim.classList.add('on'));
    await tween(450, (k) => { drawer.open = THREE.MathUtils.lerp(from, 0.3, k); drawer.g.position.z = drawer.open; });
    sound.pickup?.('paper');
    this.place();
    this.pieces[0]?.focus({ preventScroll: true });
  }

  async close() {
    const r = this.reader, drawer = this.drawer;
    if (!drawer || this.closing) return;
    this.closing = true; this.viewing = false;
    this.place();
    this.dim.classList.remove('on');
    await new Promise((res) => setTimeout(res, 480));
    this.layer.hidden = true; this.dim.hidden = true;
    sound.shut(r.pan(drawer));
    const from = drawer.open;
    await tween(420, (k) => { drawer.open = THREE.MathUtils.lerp(from, 0, k); drawer.g.position.z = drawer.open; });
    this.drawer = null; this.closing = false;
    r.state = 'idle';
    r.canvas.focus({ preventScroll: true });
  }
}

// ---- Picking, the summary, and through to the case study

const PEEK_Z = 0.03;
export class PrintReader extends BinReader {
  constructor({ camera, canvas, finder, glass = [] }) {
    super({ camera, canvas, bins: finder.posters, cols: finder.posters.length });
    // the old glass bins in the towers: they peek and open, nothing more
    this.glass = glass;
    this.drawerMeshes = [];
    for (const b of glass) { b.kind = 'glass'; for (const part of [b.group, b.lid]) part.traverse((o) => o.isMesh && this.drawerMeshes.push(o)); }
    this.finder = finder;
    this.picked = null;
    this.hoverDrawer = null;
    this.drawerMeshes ??= [];
    for (const dr of [...finder.drawers, ...finder.toys]) dr.g.traverse((o) => o.isMesh && this.drawerMeshes.push(o));
    this.summary = this.buildSummary();
    this.fan = new Fan(this);
    this.layout();
    for (const p of this.bins) { p.group.position.copy(p.goal); p.group.rotation.y = p.goalRot; }
    // flipping on: the wheel, or the arrow keys, turns to the next poster (or the last)
    let last = 0;
    canvas.addEventListener('wheel', (e) => {
      if (!this.picked || this.state !== 'idle' || this.fan.drawer) return;
      e.preventDefault();
      const now = performance.now();
      if (Math.abs(e.deltaY) < 8 || now - last < 350) return;
      last = now; this.flip(Math.sign(e.deltaY));
    }, { passive: false });
    addEventListener('keydown', (e) => {
      if (!this.picked || this.state !== 'idle' || this.fan.drawer || this.details?.open) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); this.flip(1); }
      else if (e.key === 'ArrowLeft') { e.preventDefault(); this.flip(-1); }
    });
  }

  // to the next poster along, or the last (stopping at either end)
  flip(dir) {
    const k = this.picked?.index, next = this.bins[k + dir];
    if (next) this.pick(next);
  }

  pan(p) { return p.kind === 'glass' ? Math.max(-1, Math.min(1, p.slot.getWorldPosition(new THREE.Vector3()).x / 2)) : p.kind === 'toy' ? Math.max(-1, Math.min(1, p.col / 2)) : ((p.slot?.userData.col ?? p.col ?? 0) / Math.max(1, this.cols - 1) - 0.5) * 1.2; }

  buildSummary() {
    const el = document.createElement('aside');
    el.className = 'print-summary'; el.hidden = true;
    el.innerHTML = '<div class="ps-fit"><h2></h2><p class="ps-meta"></p><p class="ps-lede"></p><p class="ps-blurb"></p><dl class="ps-facts"></dl></div><button type="button" class="ps-open" aria-label="Open the case study">Case study <span aria-hidden="true">→</span></button>';
    addEventListener('keydown', (e) => { if (e.key === 'Escape' && this.state === 'idle' && this.picked && !this.details?.open) this.unpick(); });
    el.querySelector('.ps-open').addEventListener('click', (e) => { if (this.picked) this.present(this.picked, e.currentTarget); });
    document.body.append(el);
    return el;
  }

  fillSummary(p) {
    const d = p.data, el = this.summary;
    el.querySelector('h2').textContent = d.name;
    el.querySelector('.ps-meta').textContent = d.meta || '';
    el.querySelector('.ps-lede').textContent = d.lede || '';
    el.querySelector('.ps-blurb').textContent = d.blurb || d.summary || '';
    const dl = el.querySelector('.ps-facts');
    dl.replaceChildren(...(d.facts || []).slice(0, 4).flatMap(([k, v]) => [Object.assign(document.createElement('dt'), { textContent: k }), Object.assign(document.createElement('dd'), { textContent: v })]));
    el.dataset.id = d.id;
  }

  // the summary over the space beside the picked poster: its top and foot
  // level with the poster's, and the text fitted inside (smaller, then fewer
  // facts, then the blurb cut short), never taller than the poster
  placeSummary() {
    const p = this.picked, el = this.summary, B = this.finder.bounds;
    if (!p) return;
    const pos = p.goal, box = this.sumBox;
    if (!box) return;
    const s = (x, y) => { const v = V(x, y, pos.z).project(this.camera); return [(v.x + 1) / 2 * innerWidth, (1 - v.y) / 2 * innerHeight]; };
    const [lx, ty] = s(box.x0, p.top), [rx, by] = s(box.x1, p.top - PH - 2 * F);
    const key = [lx, ty, rx, by].map(Math.round).join() + el.dataset.id;
    if (key === this.placed) return;
    this.placed = key;
    Object.assign(el.style, { left: `${lx}px`, top: `${ty}px`, width: `${Math.max(0, rx - lx)}px`, height: `${Math.max(0, by - ty)}px` });
    const fit = el.querySelector('.ps-fit'), blurb = el.querySelector('.ps-blurb'), facts = [...el.querySelectorAll('.ps-facts dt')];
    el.style.removeProperty('--ps-scale'); blurb.style.removeProperty('-webkit-line-clamp'); blurb.classList.remove('clamped');
    facts.forEach((dt) => { dt.hidden = dt.nextSibling.hidden = false; });
    const over = () => fit.scrollHeight > fit.clientHeight + 1;
    for (const k of [0.92, 0.85]) { if (!over()) break; el.style.setProperty('--ps-scale', k); }
    for (let i = facts.length - 1; i >= 0 && over(); i--) facts[i].hidden = facts[i].nextSibling.hidden = true;
    if (over()) {
      blurb.classList.add('clamped');
      for (let lines = 6; lines >= 1 && over(); lines--) blurb.style.webkitLineClamp = lines;
      if (over()) blurb.hidden = true;
    } else blurb.hidden = false;
  }

  // behind shut doors (main.js): the frames wait set a little back and turned
  // less far, so no corner reaches the glass, and swing out once it has gone
  setShut(shut, snap = false) {
    if (shut === !!this.shut) return;
    this.shut = shut;
    this.layout();
    if (snap) for (const p of this.bins) { p.group.position.copy(p.goal); p.group.rotation.y = p.goalRot; }
  }

  // where every poster goes. The frames turn on the rail: at rest they stand
  // turned toward the middle, like louvres; picked, that one turns to face you
  // and the others turn away into a stack either side of it (the ones before
  // it to its left, the ones after to its right), leaving a gap beside it for
  // its summary, on the side that has room (right of the first half, left of
  // the second). Flipping on turns the next one in and this one away.
  layout() {
    const { XA, XB, CX, TRACKY } = this.finder.bounds, n = this.bins.length;
    const y = TRACKY - 0.017, TURN = 1.08, VIS = PW * Math.cos(TURN) + 0.02, STEP = 0.035, FW = PW + 2 * F;
    // (the pivot sits far enough forward that a turned frame's far corner stays
    // in front of the back wall, 0.42 m behind the shelf's face)
    const z = (i) => 0.04 - i * 0.002;
    this.sumBox = null;
    const hov = this.hovered?.kind === 'poster' ? this.hovered : null;
    const set = (p, c) => { p.goal.set(c.x, y, c.z); p.goalRot = c.r; };
    if (!this.picked) {
      const span = XB - XA - 0.28 - VIS, x0 = XA + 0.14 + VIS / 2;
      const base = this.bins.map((p, i) => ({ x: x0 + i * span / Math.max(1, n - 1), z: z(i), r: (i < (n - 1) / 2 ? 1 : -1) * TURN }));
      // pointed at, a frame turns nearly face-on for a clear look; the others stay
      // where they are unless it would touch them
      if (this.shut) {
        // (the two turned toward each other in the middle keep their backs apart)
        const R = 0.84, Z = -0.07, L = PW / 2 + F, need = 2 * L * Math.cos(R) + 0.035, m = Math.ceil((n - 1) / 2);
        const push = Math.max(0, need - span / Math.max(1, n - 1)) / 2;
        this.bins.forEach((p, i) => set(p, { x: base[i].x + (i < m ? -push : push), z: Z - i * 0.002, r: Math.sign(base[i].r) * R }));
        return;
      }
      const to = hov ? this.nudge(base, hov.index, (c, dx, look) => ({ x: c.x + dx, z: c.z + 0.04, r: Math.sign(c.r) * look }), [0.3, 0.45, 0.6, 0.75, 0.9]) : base;
      this.bins.forEach((p, i) => set(p, to[i]));
      return;
    }
    const k = this.picked.index, left = this.bins.slice(0, k), right = this.bins.slice(k + 1);
    // (the gap to a turned stack is wider than to the poster: its near corner swings toward you)
    const stackW = (m) => (m ? STEP * (m - 1) + VIS : 0), GC = 0.105, GS = 0.18, WS = 0.8;
    const sumRight = k < n / 2;
    const total = stackW(left.length) + (left.length ? GS : 0) + FW + GC + WS + (right.length ? GS : 0) + stackW(right.length);
    let x = CX - total / 2;
    // in a bundle, the frame pointed at pops out a little along its own plane, toward
    // you and the middle; the others stay unless it would touch them
    const bundle = (stack, x, side) => {
      const base = stack.map((p, j) => ({ x: x + VIS / 2 + j * STEP, z: z(p.index), r: side * TURN }));
      const h = stack.indexOf(hov), POP = 0.05;
      const to = h < 0 ? base : this.nudge(base, h, (c) => ({ x: c.x + side * POP * Math.sin(TURN), z: c.z + POP * Math.cos(TURN), r: c.r }), [TURN]);
      stack.forEach((p, j) => set(p, to[j]));
    };
    bundle(left, x, 1);
    x += stackW(left.length) + (left.length ? GS : 0);
    let at;
    if (sumRight) { at = x + FW / 2; x += FW + GC; this.sumBox = { x0: x, x1: x + WS }; x += WS; }
    else { this.sumBox = { x0: x, x1: x + WS }; x += WS + GC; at = x + FW / 2; x += FW; }
    this.picked.goal.set(at, y, 0.0); this.picked.goalRot = 0;
    x += right.length ? GS : 0;
    bundle(right, x, -1);
  }

  // Frames as solid things: frame `h` of the row `base` (each { x, z, r }, in
  // order along the track) takes its pointed-at pose; a neighbour moves only if
  // that frame would touch it, just far enough to clear, and passes the push on
  // only if it then touches the next. If the pushing would carry a frame out of
  // the opening, the pointed-at frame shifts along a little, or turns less.
  nudge(base, h, pose, looks) {
    const { XA, XB } = this.finder.bounds, L = PW / 2 + F, MIN = 0.016;
    const ends = (c) => [[c.x - L * Math.cos(c.r), c.z + L * Math.sin(c.r)], [c.x + L * Math.cos(c.r), c.z - L * Math.sin(c.r)]];
    const side = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0]);
    const toSeg = (q, a, b) => { const dx = b[0] - a[0], dz = b[1] - a[1], t = Math.max(0, Math.min(1, ((q[0] - a[0]) * dx + (q[1] - a[1]) * dz) / (dx * dx + dz * dz))); return Math.hypot(q[0] - a[0] - t * dx, q[1] - a[1] - t * dz); };
    // touching: crossing, closer than their own thickness, or gone through each other
    const touch = (p, q, i, j) => {
      if ((q.x - p.x) * (j - i) <= 0) return true;
      if (Math.abs(p.r - q.r) < 0.001) {
        const off = (u, v) => (v.x - u.x) * Math.sin(u.r) + (v.z - u.z) * Math.cos(u.r);
        const was = off(base[i], base[j]);
        if (off(p, q) * Math.sign(was) < Math.min(MIN, Math.abs(was))) return true;
      }
      const [a, b] = ends(p), [c, d] = ends(q);
      if (side(a, b, c) * side(a, b, d) < 0 && side(c, d, a) * side(c, d, b) < 0) return true;
      return Math.min(toSeg(a, c, d), toSeg(b, c, d), toSeg(c, a, b), toSeg(d, a, b)) < Math.min(MIN, 0.012);
    };
    const inside = (c, b) => { const [p, q] = ends(c), [u, v] = ends(b); return Math.min(p[0], q[0]) >= Math.min(XA + 0.005, u[0], v[0]) - 0.001 && Math.max(p[0], q[0]) <= Math.max(XB - 0.005, u[0], v[0]) + 0.001; };
    const shifts = [0];
    for (let d = 0.02; d <= 0.6; d += 0.02) shifts.push(d, -d);
    for (const look of looks) {
      for (const dx of shifts) {
        const to = base.map((c) => ({ ...c }));
        to[h] = pose(base[h], dx, look);
        let ok = inside(to[h], base[h]);
        for (const dir of [-1, 1]) {
          for (let i = h + dir; ok && i >= 0 && i < base.length; i += dir) {
            let steps = 0;
            while (steps++ < 400 && touch(to[i - dir], to[i], i - dir, i)) to[i].x += dir * 0.004;
            ok = steps < 400 && inside(to[i], base[i]);
          }
        }
        if (ok) return to;
      }
    }
    return base;
  }

  setHover(p, quiet = false) {
    if (p === this.hovered) return;
    if (p && p.kind === 'poster' && p !== this.picked) sound.peek(this.pan(p));
    this.hovered = p;
    if (p?.book) this.prefetch(p.data);
    this.ui.tip.hidden = !p || p === this.picked;
    this.canvas.classList.toggle('over', !!p);
    // (the sign lights for the poster picked, not the one under the pointer)
    this.layout();
  }

  move(e) {
    if (this.state !== 'idle' || e.pointerType === 'touch' || e.buttons || this.details?.open) return;
    const h = this.hit(e, [...this.meshes, ...this.drawerMeshes]);
    const target = h ? (h.object.userData.drawer || h.object.userData.toy || h.object.userData.bin) : null;
    this.setHover(target);
    this.hoverDrawer = ['drawer', 'toy', 'glass'].includes(target?.kind) ? target : null;
    if (target?.kind === 'toy' || target?.kind === 'glass') this.ui.tip.hidden = true;
    if (target && target !== this.picked && target.kind !== 'toy' && target.kind !== 'glass') {
      const tip = this.ui.tip;
      const id = target.kind === 'drawer' ? `drawer-${target.title}` : target.data.id;
      if (tip.dataset.id !== id) {
        tip.dataset.id = id;
        const meta = document.createElement('small');
        meta.textContent = target.meta;
        tip.replaceChildren(target.title, meta);
      }
      const gap = 20, w = tip.offsetWidth, hh = tip.offsetHeight;
      const x = e.clientX + gap + w > innerWidth ? e.clientX - gap - w : e.clientX + gap;
      const y = e.clientY + gap + hh > innerHeight ? e.clientY - gap - hh : e.clientY + gap;
      tip.style.transform = `translate(${x}px, ${y}px)`;
    }
  }

  click(e) {
    if (this.state === 'presenting') return this.dismiss();
    if (this.state !== 'idle') return;
    const h = this.hit(e, [...this.meshes, ...this.drawerMeshes]);
    const target = h ? (h.object.userData.drawer || h.object.userData.toy || h.object.userData.bin) : null;
    if (target?.kind === 'toy') return this.toggleToy(target);
    if (target?.kind === 'glass') return this.toggle(target);
    if (target?.kind === 'drawer') return this.fan.open(target);
    if (target?.kind === 'poster') return target === this.picked ? this.present(target, null) : this.pick(target);
    if (this.picked) this.unpick();
  }

  pick(p) {
    if (this.picked === p) return;
    sound.pull(this.pan(p));
    this.picked = p;
    this.hovered = null;
    this.ui.tip.hidden = true;
    this.finder.light(p.data.group);
    this.summary.classList.remove('on');
    this.fillSummary(p);
    this.placed = null;
    this.layout();
  }

  unpick() {
    if (!this.picked) return;
    sound.shut(this.pan(this.picked));
    this.picked = null;
    this.summary.classList.remove('on');
    this.finder.light(null);
    this.layout();
  }

  // into the box: picked first (straight there, from the All work list or
  // the history), then the box opens out of the poster's face
  async present(p, opener, fromHistory = false) {
    if (this.state !== 'idle') return;
    if (p.kind === 'poster' && this.picked !== p) {
      this.pick(p);
      for (const q of this.bins) { q.group.position.copy(q.goal); q.group.rotation.y = q.goalRot; }
    }
    this.summary.classList.remove('on');
    return super.present(p, opener, fromHistory);
  }

  async toggleToy(t) {
    if (t.busy) return;
    t.busy = true;
    const from = t.open, to = t.shut ? 0.2 : 0;
    if (t.shut) sound.pull(this.pan(t)); else sound.shut(this.pan(t));
    t.shut = !t.shut;
    await tween(t.shut ? 500 : 550, (k) => { t.open = THREE.MathUtils.lerp(from, to, k); t.g.position.z = t.open; });
    t.busy = false;
  }

  onResize() { super.onResize(); this.placed = null; }

  update(dt) {
    const kx = 1 - Math.exp(-dt * 7), kz = kx, krot = kx;   // (one speed for all three, so frames never cross on the way)
    let settled = true;
    for (const p of this.bins) {
      if (p === this.stage) continue;
      const pos = p.group.position;
      pos.x += (p.goal.x - pos.x) * kx;
      pos.z += (p.goal.z - pos.z) * kz;
      pos.y = p.goal.y;
      p.group.rotation.y += (p.goalRot - p.group.rotation.y) * krot;
      if (Math.abs(p.goal.x - pos.x) > 0.01 || Math.abs(p.goalRot - p.group.rotation.y) > 0.03) settled = false;
    }
    for (const dr of [...this.finder.drawers, ...this.finder.toys.filter((t) => t.shut && !t.busy)]) {
      if (dr === this.stage || dr === this.fan.drawer) continue;
      const goal = dr === this.hoverDrawer ? PEEK_Z : 0;
      dr.open += (goal - dr.open) * (1 - Math.exp(-dt * 10));
      dr.g.position.z = dr.open;
    }
    for (const b of this.glass) {
      if (b.busy || this.opened.has(b)) continue;
      const goal = b === this.hoverDrawer ? 1 : 0;
      if (Math.abs(b.hover - goal) < 0.0005) continue;
      b.hover += (goal - b.hover) * (1 - Math.exp(-dt * 10));
      b.setOpen(0.16 * b.hover);
    }
    // the summary, once the poster has come to rest beside it
    const show = !!this.picked && settled && this.state !== 'presenting' && !document.body.classList.contains('staging');
    if (show) { this.summary.hidden = false; this.placeSummary(); }
    if (show !== this.summary.classList.contains('on')) {
      if (show) requestAnimationFrame(() => this.summary.classList.add('on'));
      else this.summary.classList.remove('on');
    }
  }
}
