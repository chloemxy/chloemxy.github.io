// A drawer's label handle, as on a library card cabinet: one brass piece, a
// frame holding a cream card written in copperplate, with the scooped pull
// built in under it.

import * as THREE from 'three';

const HAND = '"Petit Formal Script", "IM Fell English", "Libre Caslon Text", Georgia, serif';
const CW = 1024, CH = 276;          // the card's picture, the card's shape
const LW = 0.46, LH = 0.14;         // the brass frame, metres
const IN = 0.016;                   // the brass showing round the card

// the writing font ready before any card is painted (a canvas can't wait)
export const loadLabelFont = () => (document.fonts
  ? Promise.race([document.fonts.load(`400 150px "Petit Formal Script"`), new Promise((r) => setTimeout(r, 3000))]).catch(() => {})
  : Promise.resolve());

// every card written at one size: the size the longest word fits
function sizeFor(words) {
  const q = document.createElement('canvas').getContext('2d');
  let px = 200;
  const wide = () => { q.font = `400 ${px}px ${HAND}`; return Math.max(...words.map((w) => q.measureText(w).width)); };
  while (wide() > CW - 110 && px > 60) px -= 2;
  return px;
}

function paintCard(word, px) {
  const c = document.createElement('canvas'); c.width = CW; c.height = CH;
  const g = c.getContext('2d');
  g.fillStyle = '#fbf4e2'; g.fillRect(0, 0, CW, CH);
  // the paper: faint flecks, and its edges browned where the brass holds it
  let s = 91;
  const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const flecks = new Path2D();
  for (let i = 0; i < 700; i++) flecks.rect(r() * CW, r() * CH, 1 + r() * 2, 1 + r() * 2);
  g.fillStyle = 'rgba(150,115,70,0.18)'; g.fill(flecks);
  g.strokeStyle = 'rgba(120,85,45,0.22)'; g.lineWidth = 14; g.strokeRect(0, 0, CW, CH);
  if (word) {
    g.fillStyle = '#1a120b'; g.strokeStyle = '#1a120b';
    g.font = `400 ${px}px ${HAND}`; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    // centred on the letters themselves, not the font's tall line
    const m = g.measureText(word);
    const y = CH / 2 + (m.actualBoundingBoxAscent - m.actualBoundingBoxDescent) / 2;
    g.lineWidth = 2.4; g.strokeText(word, CW / 2, y);   // the thin strokes inked a touch heavier, to read across the room
    g.fillText(word, CW / 2, y);
  }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8;
  return t;
}

// onto the drawer front `g` (its face at z 0); `box` makes a brass block
export function labelHandle(g, word, words, brass, box, scale = 1) {
  const y = 0.034 * scale;
  box(LW * scale, LH * scale, 0.006, brass, 0, y, 0.003, g);
  const card = new THREE.Mesh(new THREE.PlaneGeometry((LW - IN * 2.4) * scale, (LH - IN * 1.7) * scale),
    new THREE.MeshBasicMaterial({ map: paintCard(word, sizeFor(words)), color: new THREE.Color(1.75, 1.7, 1.58) }));   // (cream even in the foot of the wall, where little light falls)
  card.position.set(0, y, 0.0064); g.add(card);
  // the two screws holding it
  for (const s of [-1, 1]) {
    const screw = new THREE.Mesh(new THREE.SphereGeometry(0.0048 * scale, 12, 8), brass);
    screw.position.set(s * (LW / 2 - IN * 0.6) * scale, y, 0.006); screw.scale.z = 0.6; g.add(screw);
  }
  // the pull, a rounded lip hanging from the frame's lower edge, below the card
  const W = 0.25 * scale, D = 0.044 * scale;
  const lip = new THREE.Shape();
  lip.moveTo(-W / 2, 0);
  lip.lineTo(W / 2, 0);
  lip.bezierCurveTo(W / 2, -D * 0.95, W * 0.22, -D, 0, -D);
  lip.bezierCurveTo(-W * 0.22, -D, -W / 2, -D * 0.95, -W / 2, 0);
  const cup = new THREE.Mesh(new THREE.ExtrudeGeometry(lip, { depth: 0.012 * scale, bevelEnabled: true, bevelThickness: 0.004 * scale, bevelSize: 0.004 * scale, bevelSegments: 3, curveSegments: 20 }), brass);
  cup.position.set(0, y - (LH / 2) * scale + 0.002 * scale, 0.006 * scale);
  cup.castShadow = true; g.add(cup);
}
