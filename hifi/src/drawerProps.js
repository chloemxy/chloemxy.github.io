// What sits in the three pull-out glass bins in the towers either side of the
// print finder (main.js): the studio's odds and ends, each standing up or
// leaning on the drawer's back wall, so they show through the glass and
// rise into view as the drawer slides out.
//
//   'paint'  a wooden palette leaning on the back, brushes in a clay cup
//   'tea'    tea tins, a bamboo whisk and a small teapot
//   'ink'    a sketchbook on end, an ink bottle, pens in a pot
//
// Made of a few plain shapes and plain (standard) materials shared by all
// three, so they add no new shaders for the graphics card to compile.
// Units are metres; the tray's floor is at y 0.015, its inside runs about
// x -0.23..0.23 and z -0.34 (back wall) .. -0.03 (front).

import * as THREE from 'three';

const FLOOR = 0.015, BACK = -0.335;

let M = null;
const mats = () => M ??= {
  clay: new THREE.MeshStandardMaterial({ color: '#c4774d', roughness: 0.8 }),
  clayPale: new THREE.MeshStandardMaterial({ color: '#d9c7a8', roughness: 0.85 }),
  glaze: new THREE.MeshStandardMaterial({ color: '#3f5a66', roughness: 0.3 }),
  wood: new THREE.MeshStandardMaterial({ color: '#c99a62', roughness: 0.6 }),
  bamboo: new THREE.MeshStandardMaterial({ color: '#d8c08a', roughness: 0.7 }),
  metal: new THREE.MeshStandardMaterial({ color: '#b9b4aa', roughness: 0.35, metalness: 0.8 }),
  brass: new THREE.MeshStandardMaterial({ color: '#b8924a', roughness: 0.35, metalness: 0.8 }),
  bristle: new THREE.MeshStandardMaterial({ color: '#3a2a1e', roughness: 0.9 }),
  ink: new THREE.MeshStandardMaterial({ color: '#141821', roughness: 0.15 }),
  black: new THREE.MeshStandardMaterial({ color: '#262422', roughness: 0.7 }),
  paper: new THREE.MeshStandardMaterial({ color: '#efe7d6', roughness: 0.9 }),
  band: new THREE.MeshStandardMaterial({ color: '#a8362a', roughness: 0.6 }),
  // paints and tins
  red: new THREE.MeshStandardMaterial({ color: '#c8452c', roughness: 0.5 }),
  yellow: new THREE.MeshStandardMaterial({ color: '#e3b23c', roughness: 0.5 }),
  blue: new THREE.MeshStandardMaterial({ color: '#2f5c9e', roughness: 0.5 }),
  green: new THREE.MeshStandardMaterial({ color: '#3d7a52', roughness: 0.5 }),
  white: new THREE.MeshStandardMaterial({ color: '#f1ede4', roughness: 0.5 }),
  tinRed: new THREE.MeshStandardMaterial({ color: '#9e3426', roughness: 0.4, metalness: 0.3 }),
  tinGreen: new THREE.MeshStandardMaterial({ color: '#2f5b3e', roughness: 0.4, metalness: 0.3 }),
  tinCream: new THREE.MeshStandardMaterial({ color: '#d8c49a', roughness: 0.4, metalness: 0.3 }),
};

const mesh = (geo, mat, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.castShadow = true; m.receiveShadow = true;
  return m;
};
// a turned shape from (radius, height) points, standing on y 0
const lathe = (pts, mat, seg = 32) => mesh(new THREE.LatheGeometry(pts.map(([r, h]) => new THREE.Vector2(r, h)), seg), mat);
// a stick from a to b (a cylinder between two points)
function stick(a, b, r0, r1, mat, seg = 10) {
  const dir = new THREE.Vector3().subVectors(b, a), len = dir.length();
  const m = mesh(new THREE.CylinderGeometry(r1, r0, len, seg), mat);
  m.position.copy(a).addScaledVector(dir, 0.5);
  m.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  return m;
}

// ---- paint: a palette on the back wall, brushes in a clay cup

function brush(g, base, tip, handle, r = 0.004) {
  const dir = new THREE.Vector3().subVectors(tip, base).normalize();
  const len = base.distanceTo(tip);
  const at = (t) => base.clone().addScaledVector(dir, len * t);
  g.add(stick(base, at(0.78), r * 0.8, r, handle));
  g.add(stick(at(0.78), at(0.88), r * 1.1, r * 1.1, mats().metal));
  g.add(stick(at(0.88), tip, r * 1.05, r * 0.35, mats().bristle));
}

function paint() {
  const m = mats(), g = new THREE.Group();
  // the palette: a rounded slab with a thumb hole, standing on its edge,
  // its top resting on the back wall
  const s = new THREE.Shape();
  s.moveTo(-0.14, -0.02);
  s.bezierCurveTo(-0.16, 0.08, -0.08, 0.13, 0.02, 0.12);
  s.bezierCurveTo(0.12, 0.11, 0.17, 0.05, 0.15, -0.03);
  s.bezierCurveTo(0.13, -0.1, 0.03, -0.1, -0.02, -0.07);
  s.bezierCurveTo(-0.05, -0.05, -0.07, -0.09, -0.1, -0.08);
  s.bezierCurveTo(-0.13, -0.07, -0.13, -0.05, -0.14, -0.02);
  const hole = new THREE.Path(); hole.absarc(-0.075, -0.03, 0.016, 0, Math.PI * 2, true); s.holes.push(hole);
  const palette = new THREE.Group();
  palette.add(mesh(new THREE.ExtrudeGeometry(s, { depth: 0.006, bevelEnabled: true, bevelThickness: 0.0015, bevelSize: 0.0015, bevelSegments: 2, curveSegments: 24 }), m.wood));
  // dabs of paint round the rim
  const dabs = [[-0.11, 0.05, m.red], [-0.06, 0.09, m.yellow], [0.0, 0.1, m.white], [0.06, 0.09, m.green], [0.11, 0.06, m.blue], [0.12, -0.01, m.red], [0.04, -0.05, m.yellow]];
  for (const [x, y, mat] of dabs) {
    const d = mesh(new THREE.SphereGeometry(0.011, 12, 8), mat, x, y, 0.008);
    d.scale.set(1, 0.8, 0.35);
    palette.add(d);
  }
  // stood up and leaned back against the wall
  palette.rotation.x = -0.2;
  palette.position.set(0.02, FLOOR + 0.1, BACK + 0.035);
  g.add(palette);
  // a clay cup at the front left, brushes fanning up out of it
  const cup = lathe([[0, 0], [0.034, 0], [0.036, 0.01], [0.038, 0.075], [0.041, 0.08], [0.036, 0.08], [0.033, 0.012], [0, 0.012]], m.clay);
  cup.position.set(-0.13, FLOOR, -0.12);
  g.add(cup);
  const c = new THREE.Vector3(-0.13, FLOOR + 0.012, -0.12);
  const handles = [m.wood, m.black, m.red, m.green, m.bamboo];
  [[-0.05, 0.26, -0.02], [0.0, 0.29, 0.01], [0.04, 0.25, -0.03], [-0.02, 0.22, 0.04], [0.03, 0.2, 0.03]].forEach(([dx, h, dz], i) => {
    const base = c.clone().add(new THREE.Vector3(dx * 0.25, 0, dz * 0.25));
    brush(g, base, c.clone().add(new THREE.Vector3(dx, h, dz)), handles[i], i === 1 ? 0.005 : 0.0038);
  });
  return g;
}

// ---- tea: tins at the back, a whisk, a small teapot

function tea() {
  const m = mats(), g = new THREE.Group();
  const tin = (x, z, r, h, mat) => {
    g.add(mesh(new THREE.CylinderGeometry(r, r, h, 28), mat, x, FLOOR + h / 2, z));
    g.add(mesh(new THREE.CylinderGeometry(r + 0.002, r + 0.002, 0.018, 28), mat, x, FLOOR + h - 0.008, z));   // the lid
    g.add(mesh(new THREE.CylinderGeometry(r + 0.0005, r + 0.0005, 0.03, 28), m.paper, x, FLOOR + h * 0.45, z));   // its label
  };
  tin(-0.15, BACK + 0.055, 0.04, 0.13, m.tinRed);
  tin(-0.055, BACK + 0.05, 0.036, 0.11, m.tinGreen);
  tin(0.035, BACK + 0.05, 0.032, 0.095, m.tinCream);
  // the bamboo whisk, standing on its handle's end, tines down in a bulb
  const wx = 0.15, wz = BACK + 0.07;
  g.add(lathe([[0, 0], [0.026, 0.004], [0.03, 0.025], [0.024, 0.05], [0.012, 0.062], [0.009, 0.064], [0, 0.064]], m.bamboo, 24).translateX(wx).translateY(FLOOR).translateZ(wz));
  g.add(mesh(new THREE.CylinderGeometry(0.009, 0.01, 0.07, 14), m.bamboo, wx, FLOOR + 0.064 + 0.035, wz));
  // the teapot, front centre, its spout turned to the right
  const pot = new THREE.Group();
  pot.add(lathe([[0, 0], [0.045, 0], [0.058, 0.02], [0.062, 0.045], [0.055, 0.07], [0.036, 0.085], [0, 0.085]], m.glaze));
  pot.add(lathe([[0, 0], [0.034, 0], [0.03, 0.01], [0.012, 0.014], [0.009, 0.026], [0, 0.026]], m.glaze).translateY(0.084));
  pot.add(stick(new THREE.Vector3(0.05, 0.03, 0), new THREE.Vector3(0.1, 0.08, 0), 0.012, 0.006, m.glaze));
  const handle = mesh(new THREE.TorusGeometry(0.028, 0.007, 10, 24, Math.PI * 1.2), m.glaze, -0.06, 0.05, 0);
  handle.rotation.z = Math.PI * 0.4;
  pot.add(handle);
  pot.position.set(-0.04, FLOOR, -0.13);
  pot.rotation.y = -0.4;
  g.add(pot);
  return g;
}

// ---- ink: a sketchbook on end, an ink bottle, pens in a pot

function ink() {
  const m = mats(), g = new THREE.Group();
  // the sketchbook, stood on its bottom edge and leaned on the back wall
  const book = new THREE.Group();
  const W = 0.15, H = 0.21, T = 0.022;
  book.add(mesh(new THREE.BoxGeometry(W, H, T), m.black, 0, H / 2, 0));
  book.add(mesh(new THREE.BoxGeometry(W - 0.006, H - 0.008, T - 0.004), m.paper, 0.004, H / 2, 0));
  book.add(mesh(new THREE.BoxGeometry(0.006, H + 0.002, T + 0.003), m.band, W / 2 - 0.022, H / 2, 0));   // the elastic band
  book.rotation.x = -0.14;
  book.position.set(-0.11, FLOOR, BACK + 0.04);
  g.add(book);
  // the ink bottle, front centre: a squat square bottle with a black cap
  g.add(mesh(new THREE.BoxGeometry(0.05, 0.05, 0.05), m.ink, 0.0, FLOOR + 0.025, -0.11));
  g.add(mesh(new THREE.CylinderGeometry(0.012, 0.012, 0.008, 16), m.ink, 0.0, FLOOR + 0.054, -0.11));
  g.add(mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.022, 20), m.black, 0.0, FLOOR + 0.068, -0.11));
  // a pot of pens on the right
  const px = 0.13, pz = -0.2;
  g.add(lathe([[0, 0], [0.035, 0], [0.035, 0.09], [0.031, 0.09], [0.031, 0.008], [0, 0.008]], m.clayPale));
  g.children.at(-1).position.set(px, FLOOR, pz);
  const c = new THREE.Vector3(px, FLOOR + 0.01, pz);
  const pen = (dx, h, dz, body, cap) => {
    const tip = c.clone().add(new THREE.Vector3(dx, h, dz)), base = c.clone().add(new THREE.Vector3(dx * 0.3, 0, dz * 0.3));
    g.add(stick(base, tip, 0.0045, 0.0045, body));
    if (cap) g.add(stick(tip.clone().lerp(base, 0.22), tip, 0.0052, 0.0052, cap));
  };
  pen(-0.02, 0.17, 0.01, m.black, m.metal);
  pen(0.015, 0.16, -0.01, m.blue, m.black);
  pen(0.0, 0.15, 0.02, m.wood, null);
  // a dip pen: a slim wooden holder with a brass nib, nib up
  const dTip = c.clone().add(new THREE.Vector3(0.03, 0.19, 0.0)), dBase = c.clone().add(new THREE.Vector3(0.008, 0, 0));
  g.add(stick(dBase, dTip, 0.004, 0.0032, m.black));
  g.add(stick(dTip, dTip.clone().add(new THREE.Vector3(0.003, 0.018, 0)), 0.003, 0.0008, m.brass));
  return g;
}

const BUILD = { paint, tea, ink };

// Fill each bin with one set, in order: `kinds[i]` for `bins[i]`
export function fillDrawers(bins, kinds = ['paint', 'tea', 'ink']) {
  bins.forEach((bin, i) => {
    const make = BUILD[kinds[i]];
    if (!make) return;
    const props = make();
    props.name = `props_${kinds[i]}`;
    bin.group.add(props);
    props.traverse((o) => { if (o.isMesh) o.userData.bin = bin; });   // (a click on them opens the drawer too)
  });
}
