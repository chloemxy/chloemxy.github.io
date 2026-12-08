// The portfolio drawers: the six bins low in the middle of the studio
// wall, one for each case study, each holding the case study's book, open
// on a stand at its hero picture.
//
// `projects` is the content (in reading order, as the drawers are);
// `builders` makes the book, in the same style as trinkets.js and picked
// by `type` there. Sizes are in metres.

import * as THREE from 'three';

// ---- Helpers

const matte = (colour, roughness = 0.8) => new THREE.MeshStandardMaterial({ color: colour, roughness });

const mesh = (geo, mat, x = 0, y = 0, z = 0) => {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  return m;
};

// a canvas painted by `draw(ctx, w, h)`, as a texture
function painted(w, h, draw) {
  const c = document.createElement('canvas');
  c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  return t;
}

// ---- The case study book, closed, its tooled leather cover to the front

// Every book the same: `w` x `h` the front cover, `t` its thickness (boards
// and pages), `margin` how far the boards stand proud of the pages, `lean`
// how far it leans back on its stand (radians from upright), `ledge` the
// height of the stand's ledge it rests on. Real metres: the bin makes it at
// 1 / trinkets' SCALE, so it comes out this size.
export const BOOK = { w: 0.19, h: 0.28, t: 0.032, margin: 0.003, lean: 0.3, ledge: 0.07 };
const BOARD = 0.004;
const CURVE = 0.018; // (the stand's lip sits this far forward, as it did for the open book)

// The cover, after an old leather binding: deep leather with a fine grain, a
// sunburst pressed blind (dark, no gold) from the head, a blind frame, and
// gold kept for a hairline frame, the title between two rules, a small
// circle and the year in Roman numerals; the corners rubbed paler. Three
// canvases: the colour, the relief (the pressed lines sunk), and where the
// gold is (roughness and metalness), so the gilt catches the window light.
const GOLD = '#d2b36a', GOLD_DIM = '#a88c52';
const SERIF = (px, style = '') => `${style} 500 ${px}px "Libre Caslon Text", Georgia, serif`;
export function paintCover(p, W = 600) {
  const H = Math.round(W * BOOK.h / BOOK.w);
  const make = () => { const c = document.createElement('canvas'); c.width = W; c.height = H; return [c, c.getContext('2d')]; };
  const [col, g] = make(), [rel, b] = make(), [mr, m] = make();
  const u = W / 160;   // the cover is laid out 160 units wide
  let s = 1;
  const r = () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
  const draw = () => {
    // leather, and its grain: one path per shade, not thousands of fills
    g.fillStyle = p.leather; g.fillRect(0, 0, W, H);
    b.fillStyle = '#808080'; b.fillRect(0, 0, W, H);
    m.fillStyle = 'rgb(0,205,0)'; m.fillRect(0, 0, W, H);   // matte, no metal
    s = 5 + p.id.length * 7;
    const lo = new Path2D(), hi = new Path2D();
    for (let i = 0; i < 9000; i++) { const into = r() < 0.5 ? lo : hi; const x = r() * W, y = r() * H, d = 0.6 + r() * 1.6; into.rect(x, y, d, d); }
    g.fillStyle = 'rgba(0,0,0,0.16)'; g.fill(lo); g.fillStyle = 'rgba(255,255,255,0.05)'; g.fill(hi);
    b.fillStyle = 'rgba(0,0,0,0.25)'; b.fill(lo); b.fillStyle = 'rgba(255,255,255,0.2)'; b.fill(hi);
    // the sunburst, pressed blind from the head
    const cx = W / 2, cy = 14 * u, n = 46;
    g.strokeStyle = 'rgba(0,0,0,0.3)'; b.strokeStyle = 'rgba(0,0,0,0.55)';
    g.lineWidth = b.lineWidth = 0.6 * u;
    for (let i = 0; i <= n; i++) {
      const a = 0.1 + (Math.PI - 0.2) * i / n, r0 = 8 * u, r1 = 120 * u;
      for (const c of [g, b]) { c.beginPath(); c.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0); c.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1); c.stroke(); }
    }
    // a blind frame, pressed deep
    g.strokeStyle = 'rgba(0,0,0,0.3)'; b.strokeStyle = 'rgba(0,0,0,0.7)'; g.lineWidth = b.lineWidth = 1.4 * u;
    for (const c of [g, b]) c.strokeRect(9 * u, 9 * u, W - 18 * u, H - 18 * u);
    // the corners, rubbed paler with handling
    g.fillStyle = 'rgba(255,240,220,0.09)';
    for (const [x, y, sx, sy] of [[0, 0, 1, 1], [W, 0, -1, 1], [0, H, 1, -1], [W, H, -1, -1]]) {
      g.beginPath(); g.moveTo(x, y); g.lineTo(x + sx * 20 * u, y); g.lineTo(x, y + sy * 20 * u); g.closePath(); g.fill();
    }
    // gold: on the colour, sunk in the relief, bright and metal in `mr`
    const gilt = (fn) => {
      g.strokeStyle = g.fillStyle = GOLD; fn(g);
      b.strokeStyle = b.fillStyle = 'rgba(0,0,0,0.6)'; fn(b);
      m.strokeStyle = m.fillStyle = 'rgb(0,90,255)'; fn(m);
    };
    const lines = p.book.title.split('|'), two = lines.length > 1;
    // (big enough to read through the drawer's glass, from across the room)
    const long = Math.max(...lines.map((l) => l.length));
    const size = Math.min(two ? 20 : 24, 150 / long) * u, top = (two ? 130 : 146) * u;
    const ruleA = top - size - 8 * u, ruleB = top + (lines.length - 1) * (size + 4 * u) + 10 * u;
    gilt((c) => {
      c.lineWidth = 0.45 * u; c.strokeRect(13 * u, 13 * u, W - 26 * u, H - 26 * u);
      c.lineWidth = 0.5 * u;
      for (const y of [ruleA, ruleB]) { c.beginPath(); c.moveTo(46 * u, y); c.lineTo(W - 46 * u, y); c.stroke(); }
      c.beginPath(); c.arc(W / 2, 186 * u, 2 * u, 0, Math.PI * 2); c.stroke();
      c.font = SERIF(size); c.textAlign = 'center'; c.textBaseline = 'alphabetic';
      c.letterSpacing = `${1.5 * u}px`;
      lines.forEach((l, i) => c.fillText(l, W / 2 + 0.75 * u, top + i * (size + 4 * u)));
      c.letterSpacing = '0px';
    });
    if (p.book.year) {
      for (const [c, colour] of [[g, GOLD_DIM], [b, 'rgba(0,0,0,0.5)']]) {
        c.fillStyle = colour; c.font = SERIF(7 * u, 'italic'); c.textAlign = 'center';
        c.fillText(p.book.year, W / 2, 202 * u);
      }
    }
  };
  draw();
  const tex = (c, srgb) => { const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; };
  const out = { canvas: col, map: tex(col, true), bump: tex(rel), mr: tex(mr) };
  // again once the serif has loaded, if it wasn't in yet
  document.fonts?.load(SERIF(40)).then(() => {
    draw();
    for (const t of [out.map, out.bump, out.mr]) t.needsUpdate = true;
  }).catch(() => {});
  return out;
}

export const builders = {
  // The book, closed, standing on its bottom edge (the origin, under the
  // front of the cover) and leaning back: two leather boards, a spine with
  // raised bands, and the page block between, its edges gilt. `face` is the
  // front cover's outline, unseen, for the reader to match the book on the
  // page to. The painted cover is kept on the project (`coverCanvas`) for
  // the book on the page to show as it flies.
  casebook(d) {
    const p = d.project, { w: W, h: H, t: T, margin: m, lean } = BOOK;
    const cover = paintCover(p);
    p.coverCanvas = cover.canvas;
    const leather = new THREE.MeshStandardMaterial({ color: p.leather, roughness: 0.82 });
    const front = new THREE.MeshStandardMaterial({
      map: cover.map, bumpMap: cover.bump, bumpScale: 2.2,
      roughnessMap: cover.mr, metalnessMap: cover.mr, roughness: 1, metalness: 1,
    });
    const gilt = new THREE.MeshStandardMaterial({ color: '#c9a85a', metalness: 0.85, roughness: 0.38 });
    const turn = new THREE.Group();
    const zFront = 0.016;   // in front of the stand's back board, behind its lip
    // the boards: front (its outer face the painted cover) and back
    turn.add(mesh(new THREE.BoxGeometry(W, H, BOARD), [leather, leather, leather, leather, front, leather], 0, H / 2, zFront - BOARD / 2));
    turn.add(mesh(new THREE.BoxGeometry(W, H, BOARD), leather, 0, H / 2, zFront - T + BOARD / 2));
    // the page block, a little inside the boards, gilt on its three edges
    turn.add(mesh(new THREE.BoxGeometry(W - m, H - 2 * m, T - 2 * BOARD), gilt, m / 2, H / 2, zFront - T / 2));
    // the spine, on the left, a touch proud, with four raised bands
    turn.add(mesh(new THREE.BoxGeometry(BOARD * 1.6, H, T), leather, -W / 2 - BOARD * 0.4, H / 2, zFront - T / 2));
    for (let i = 0; i < 4; i++) turn.add(mesh(new THREE.BoxGeometry(BOARD * 2.4, 0.006, T * 0.96), leather, -W / 2 - BOARD * 0.6, H * (0.2 + 0.2 * i), zFront - T / 2));
    const face = mesh(new THREE.PlaneGeometry(W, H), new THREE.MeshBasicMaterial(), 0, H / 2, zFront + 0.0005);
    face.name = 'face';
    face.visible = false;
    turn.add(face);
    turn.rotation.x = -lean; // the top goes back
    const g = new THREE.Group();
    g.add(turn);
    return g;
  },
};

// The stand the book rests on, in walnut: a base on the bed, a riser up to a
// ledge with a lip, and a back board the book leans on, held by a strut.
// Real metres; its origin is on the bed under the front of the ledge, where
// the book's bottom edge stands (BOOK.ledge up).
export function bookStand() {
  const { lean, ledge } = BOOK;
  const wood = matte('#6b4528', 0.6);
  const g = new THREE.Group();
  g.add(
    mesh(new THREE.BoxGeometry(0.34, 0.01, 0.2), wood, 0, 0.005, -0.08),
    mesh(new THREE.BoxGeometry(0.4, ledge, 0.03), wood, 0, ledge / 2, -0.014),
  );
  const tilt = new THREE.Group();
  tilt.position.y = ledge;
  tilt.rotation.x = -lean;
  tilt.add(
    mesh(new THREE.BoxGeometry(0.44, 0.012, 0.05), wood, 0, -0.006, -0.008),
    mesh(new THREE.BoxGeometry(0.44, 0.026, 0.008), wood, 0, 0.006, CURVE + 0.006),
    mesh(new THREE.BoxGeometry(0.12, 0.18, 0.01), wood, 0, 0.11, -0.026),   // (narrower than the book, so it hides behind it)
  );
  g.add(tilt);
  g.updateMatrixWorld(true);
  // the strut, from high on the back board down to the back of the base
  const from = new THREE.Vector3(0, 0.15, -0.031).applyMatrix4(tilt.matrixWorld);
  const to = new THREE.Vector3(0, 0.01, -0.17);
  const dir = to.clone().sub(from);
  const strut = mesh(new THREE.BoxGeometry(0.03, dir.length(), 0.008), wood);
  strut.position.copy(from).addScaledVector(dir, 0.5);
  strut.quaternion.setFromUnitVectors(new THREE.Vector3(0, 1, 0), dir.normalize());
  g.add(strut);
  g.traverse((o) => { if (o.isMesh) { o.castShadow = true; o.receiveShadow = true; } });
  return g;
}

// how it sounds picked up and set down
export const sounds = { casebook: 'paper' };

// (standing, the book already faces you, so it isn't tipped in hand)
export const flat = [];

const linen = { kind: 'velvet', colour: '#d9cdb9', flat: true };

// The eight drawers, in two columns with a sign of letter blocks over each:
// client work on the left, open-source and personal work on the right, each
// read top to bottom. `group` says which column. `lede` is the case study's
// own headline, word for word, and `summary` the line under it, for the card
// that comes up when the drawer opens.
export const GROUPS = { client: 'CLIENT', open: ['OPEN', 'SOURCE'] };
export const projects = [
  // (hidden for now, pages still live: ai-certification, sud-infovis, blood-atlas)
  { id: 'ipsos-flow', book: { title: 'IPSOS', year: 'MMXXIV' }, group: 'client', name: 'Ipsos Flow', meta: 'Enterprise UX · 2024–2026', href: 'ipsos-flow.html', bed: linen, lede: 'From 15 tools to one', summary: 'Two years leading design on one operational platform for a research company working in 50+ countries.' },
  { id: 'heart-study', book: { title: 'HEART|STUDY', year: 'MMXXVI' }, group: 'client', name: 'At-home heart study', meta: 'Product design · GoInvo · 2026', href: 'heart-study.html', bed: linen, lede: 'Engagement that lasts 90 days and beyond', summary: 'A heart study app that can’t reward engagement or interpret health data. Five weeks from 7 interviews to one clinical app covering 38 moments.' },
  { id: 'guidelines', book: { title: 'ORPHIC|HEALTH', year: 'MMXXVI' }, group: 'client', name: 'Guidelines.com', meta: 'Product design · Orphic Health · 2026', href: 'guidelines.html', bed: linen, lede: 'Clinical answers, cited to the source', summary: 'A redesign concept where clinicians ask in their own words and get answers cited to the exact guideline paragraph.' },
  { id: 'bin-closed', group: 'client', name: '', empty: true },   // a plain closed drawer: nothing in it for now
  { id: 'prism', book: { title: 'PRISM', year: 'MMXXVI' }, group: 'open', name: 'PRISM', meta: 'Health communication · 2026', href: 'prism.html', bed: linen, lede: 'A second opinion for health handouts', summary: 'A free, open-source tool, made with Sonia Seto, that checks patient materials against 23 published frameworks.' },
  { id: 'bin-closed-open', group: 'open', name: '', empty: true },   // Blood Atlas, hidden for now (page still live); git history has its entry
  { id: 'waipo', book: { title: 'WAIPO', year: 'MMXXI' }, group: 'open', name: 'Waipo?', meta: 'Graphic novel · 2021', href: 'waipo.html', bed: linen, lede: 'A Story of Alzheimer’s', summary: 'A 20-page graphic memoir about Alzheimer’s disease across three generations of my family.' },
  { id: 'artwork', book: { title: 'ILLUSTRATION', year: '' }, group: 'open', name: 'Illustration Work', meta: 'Personal work · Illustration', href: 'artwork.html', bed: linen, cta: 'See the illustrations', summary: 'Cards, banners, posters, merch and data visuals, drawn for colleagues, projects and causes.' },
];

// What each drawer's book holds: its hero picture (cropped to 16:10, the
// open spread's shape), and the longer read that
// its pages turn to, in the case study's own order
// (context, problem, process, outcome, reflection), shortened from its page.
const cases = {
  'ipsos-flow': { hero: 'assets/cases/ipsos-flow.jpg', details: [
    ['Context', 'Ipsos grew by buying companies, so by the time we started 15 tools were in use, and every country, division and team ran things its own way. The real record lived in Excel.'],
    ['My role', 'GoInvo’s design team was two people. I owned the design system, the visual and interaction direction, and consistency across pods, and mentored the designers who joined along the way.'],
    ['Process', 'I mapped how work got done first: an 8-stage, 152-step workflow full of duplicated work and broken handoffs. The data model then took two years of evidence and clickable prototypes to agree on.'],
    ['Outcome', 'A working MVP, piloted in February 2026 on one of Ipsos’s most complex service lines, with the whole workflow in one place.'],
    ['Reflection', 'The hardest problems weren’t on screen. Most of the work was agreeing on shared definitions and who owned what across a spread-out company.'],
  ] },
  prism: { hero: 'assets/cases/prism.jpg', details: [
    ['Context', 'People who design patient materials often hear “this looks great” at handoff, and then nothing, though published score sheets exist for judging whether a handout works.'],
    ['The rule', 'PRISM can grade the work, but never write it. Only frameworks in a fixed list are used, every score quotes the passage it’s based on, and each check links to its source.'],
    ['Process', 'Designed as a proofing desk: set a brief, add a draft, pick the frameworks, review the scores. Everything stays in the browser.'],
    ['Outcome', 'Live as a free, open-source prototype that checks drafts against 23 frameworks across clarity, interaction, behaviour and outcomes.'],
    ['Reflection', 'Deciding what the AI was allowed to do mattered more than any single feature. For patient materials, a tool earns trust by showing its evidence.'],
  ] },
  'blood-atlas': { hero: 'assets/cases/blood-atlas.jpg', details: [
    ['Context', 'A routine annual panel measures fewer than 30 markers, out of more than 6,000 blood tests. Most of what blood can tell you is never looked at.'],
    ['Process', 'We built the catalogue first, from LOINC, tagging every test by body system and concern, and marked plainly which descriptions are quoted from a named source.'],
    ['From list to map', 'Early versions worked like a search. The Atlas now starts from results you already have: your panel, the concerns it points to, and the tests that would follow up.'],
    ['Outcome', 'Live as an open-source prototype. You can upload a lab report PDF and it’s read on your device, never sent anywhere.'],
    ['Reflection', 'Showing what we don’t know made the tool easier to trust.'],
  ] },
  waipo: { hero: 'assets/cases/waipo.jpg', details: [
    ['Context', 'When my grandmother was diagnosed with Alzheimer’s, our family didn’t talk about it openly. My mom carried it mostly on her own.'],
    ['Goal', 'Help people understand how common Alzheimer’s is, and show a calm, open way to respond to a frightening diagnosis.'],
    ['Process', 'It started with conversations with my mom. Every page went from loose sketch to clean line to full colour, in teal, warm salmon and cream.'],
    ['Reflection', 'A comic can stay with uncertainty and grief and still give people useful information. The more specific the story, the more people recognize themselves in it.'],
  ] },
  'sud-infovis': { hero: 'assets/cases/sud-infovis.jpg', details: [] },
  'ai-certification': { hero: 'assets/cases/ai-certification.jpg', details: [] },
  guidelines: { hero: 'assets/cases/guidelines.jpg', details: [] },
  'heart-study': { hero: 'assets/cases/heart-study.jpg', details: [] },
  artwork: { hero: 'assets/cases/artwork.jpg', details: [] },
};
// and each book's cover cloth
const CLOTH = ['#5a1f1b', '#2f4a3a', '#23344d', '#7d6236', '#3d2a3f', '#4b3326'];
// and the leather of the closed book, deep and old: oxblood, bottle green,
// midnight, tobacco, plum, umber
const LEATHER = ['#2a0b09', '#0f1d15', '#0e1522', '#2b1d0c', '#1a0f1b', '#21140c'];
projects.forEach((p, i) => Object.assign(p, { items: [], cloth: CLOTH[i % CLOTH.length], leather: LEATHER[i % LEATHER.length] }, cases[p.id]));
