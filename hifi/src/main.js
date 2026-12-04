import * as THREE from 'three';
import { CONFIG } from './config.js?v=20261204005827';
import { herbs, binContents, curios, jars } from './content.js?v=20261204005827';
import { loadFonts, loadGrain } from './paint.js?v=20261204005827';
import { HerbDrawer, setAnisotropy } from './items.js?v=20261204005827';
import { buildCabinet } from './cabinet.js?v=20261204005827';
import { Reader } from './reader.js?v=20261204005827';
import { Bin } from './bins.js?v=20261204005827';
import { projects, GROUPS } from './portfolio.js?v=20261204005827';
import { woodSheet } from './materials.js?v=20261204005827';
import { GRAINS } from './woodGrains.js?v=20261204005827';
import { buildBinCabinet } from './bincabinet.js?v=20261204005827';
import { BinReader } from './binReader.js?v=20261204005827';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import { setMaterialAnisotropy, loadScans } from './materials.js?v=20261204005827';
import { makePost } from './post.js?v=20261204005827';
import { daySky } from './sky.js?v=20261204005827';
import { meadow, cloudShadowAt } from './meadow.js?v=20261204005827';
import { videoBackdrop, shadowCatcher } from './videoBackdrop.js?v=20261204005827';
import { cabin } from './cabin.js?v=20261204005827';
import { apothecaryWall } from './apothecaryWall.js?v=20261204005827';
import { shelfWall } from './shelfWall.js?v=20261204005827';
import { printFinder, PrintReader } from './printFinder.js?v=20261204005827';
import { fillDrawers } from './drawerProps.js?v=20261204005827';
import { zenGarden } from './zenGarden.js?v=20261204005827';
import { plantedGarden } from './plantedGarden.js?v=20261204005827';
import { carpet } from './carpet.js?v=20261204005827';
import { glassDoors } from './doors.js?v=20261204005827';
import { plantsMayLoad } from './plantModels.js?v=20261204005827';
import { finishMats } from './bincabinet.js?v=20261204005827';

import { renderScale } from './post.js?v=20261204005827';
import { loader, nextFrame, breathe } from './loader.js?v=20261204005827';
const canvas = document.getElementById('scene');
const loading = document.getElementById('loading');

// Coming in from the password page (it leaves a note): its picture of the
// stained glass doors (a render of this scene's doors.js, from this camera)
// is held over everything from the first paint (#gate-hold, index.html),
// already cut into its leaves; once the scene is ready behind it, the
// leaves slide apart over the live shelf wall (openHeld). The slide runs on
// the browser's compositor, so it stays smooth while the scene settles, and
// the doors never change look. ?doors=closed builds the doors in 3D, shut,
// for making that picture.
const hold = document.getElementById('gate-hold');   // index.html's head puts it up
// The stage (hifi/stage.html, made by the portfolio's build.sh): the whole
// scene, built behind its closed 3D doors inside the password page, before
// the password. Its glass lights up piece by piece as it loads (it tells the
// page how far along it is); the page's password opens the doors.
const STAGE = !!window.STAGE;
const tell = (msg) => { if (STAGE && parent !== window) parent.postMessage({ stage: msg.type, ...msg }, location.origin); };
const DOORS = STAGE ? 'stage' : hold ? 'enter' : new URLSearchParams(location.search).get('doors');
let stageDoors = null;
try { sessionStorage.removeItem('portfolio.enter'); } catch {}
// the password page's copy of the top bar, shown while this page arrived: our own
// bar is styled by now (this module runs after the stylesheets), so it can go
document.getElementById('passing-copy')?.remove();

// Two cabinets: the pull-out bins (v2, the default) and the drawers (v1,
// ?cabinet=drawers). The switch between them in the top bar is hidden for
// now (index.html); the drawers are still there by URL.
const design = new URLSearchParams(location.search).get('cabinet') === 'drawers' ? 'drawers' : 'bins';
document.querySelectorAll('.switch a').forEach((a) => {
  if (a.dataset.design === design) a.setAttribute('aria-current', 'page');
});
if (design === 'bins') {
  canvas.setAttribute('aria-label', 'A weathered pine cabinet of sixteen glass-lidded bins full of crystals, jewellery and witchy curios, against a summer sky of drifting clouds');
}

// the haze at the far edge of the meadow, and behind it
const HAZE = new THREE.Color().setRGB(0.62, 0.74, 0.86);

// The drawer cabinet: twenty drawers, one herb in each, against the sky.
function setupDrawers(scene, camera, renderer) {
  const sky = daySky(renderer);
  scene.background = sky.texture;
  const { slots, focus, shotFocus, mats, cols } = buildCabinet(scene, jars);
  const items = herbs.map((data, i) => {
    if (!slots[i]) { console.warn(`No drawer for "${data.common}".`); return null; }
    return new HerbDrawer(data, slots[i], mats, i);
  }).filter(Boolean);
  return {
    reader: new Reader({ camera, canvas, items, cols }), focus, shotFocus, shot: CONFIG.shot,
    setSize: (w, h) => sky.setSize(w, h), update: (t) => sky.update(t),
  };
}

// The bin cabinet: thirty bins of witchy curios. Behind it, as
// CONFIG.binBackdrop says: 'cabin', a bright wooden cabin with big windows
// onto the sky and sun pouring in from a sunroof; 'sky', the drifting
// cumulus sky; 'film', the
// filmed meadow (assets/meadow.mp4) with a ring of grass drawn round the
// cabinet's legs; or 'meadow', a drawn meadow (also what 'film' falls back
// to if the clip won't load).
async function setupBins(scene, camera, renderer) {
  if (CONFIG.binBackdrop === 'studio') return setupStudio(scene, camera);
  const shot = CONFIG.binShot;
  // ?finish=oak (or brass, ebony, sage, mahogany, limed, copper, navy,
  // cream) dresses the whole wall in another finish; see FINISHES
  const finish = new URLSearchParams(location.search).get('finish') || 'walnut';
  const { slots, focus, shotFocus, mats, cols, size } = buildBinCabinet(scene, [], { finish, moss: CONFIG.binBackdrop !== 'cabin' });
  const items = binContents.map((data, i) => {
    if (!slots[i]) { console.warn(`No bin for "${data.name}".`); return null; }
    return new Bin(data, slots[i], mats, i);
  }).filter(Boolean);
  const clear = { x: size.width / 2, z: [-size.depth, 0.03] };
  const reader = new BinReader({ camera, canvas, bins: items, cols });

  if (CONFIG.binBackdrop === 'cabin' || CONFIG.binBackdrop === 'sky') {
    const sky = daySky(renderer);
    scene.background = sky.texture;
    // in the cabin, the bins are the middle of a whole apothecary wall,
    // under a plank ceiling with a sunroof
    const room = CONFIG.binBackdrop === 'cabin'
      ? cabin(scene, mats, { back: 1.6, windowsAt: -1.6 * Math.tan(shot.azimuth), ceiling: 3.2, shaft: false })
      : null;
    if (room) apothecaryWall(scene, mats, size);
    return {
      reader, focus, shotFocus, shot, bright: !!room,
      setSize: (w, h) => { sky.setSize(w, h); room?.setSize(w, h); },
      update: (t) => { sky.update(t); room?.update(t); },
    };
  }
  const film = CONFIG.binBackdrop === 'film' ? videoBackdrop(scene, CONFIG.meadowVideo) : null;
  if (film && !(await film.failed)) {
    shadowCatcher(scene);
    const grass = meadow(scene, { toCamera: shot.azimuth, clear, ring: 1.1 });
    return {
      reader, focus, shotFocus, shot, film,
      setSize: (w, h) => film.setSize(w, h),
      update: (t, dt) => { film.update(); grass.setShade(film.shade()); grass.update(t); },
      shade: () => film.shade(),
    };
  }
  scene.background = HAZE;
  scene.fog = new THREE.Fog(HAZE, 30, 170);
  const field = meadow(scene, { toCamera: shot.azimuth, clear });
  return {
    reader, focus, shotFocus, shot,
    update: (t) => field.update(t),
    shade: () => cloudShadowAt(0, -size.depth / 2),
  };
}

// The studio: a potter's-studio wall of irregular open shelving in knotty pine (or
// ?finish=…), crowded with ceramics, glass-lidded bins scattered through it,
// the middle eight holding the portfolio; warm plaster behind, a white wool
// carpet underfoot;
// low sun from the left. After the reference photo's layout and colours.
async function setupStudio(scene, camera) {
  const prints = CONFIG.wall !== 'cabinets';
  const shot = prints ? CONFIG.printShot : CONFIG.studioShot;
  const finish = new URLSearchParams(location.search).get('finish') || 'knotty';
  const mats = finishMats(finish, { moss: false });
  // the wall's wood: scanned plywood (assets/wood/plywood), or ?grain=… for another (woodGrains.js)
  const grain = new URLSearchParams(location.search).get('grain') || 'scan-plywood';
  // ?grain=scan-<id> uses a scanned CC0 wood from assets/wood (Poly Haven):
  // its colour, surface and gloss maps, the grain turned to run along each
  // board; ?grain=lime-<id> the same wood limewashed, the grain showing through
  const scan = /^(scan|lime)-(.+)$/.exec(grain);
  if (scan) {
    const [, how, id] = scan, sizeM = { plywood: 0.5 }[id] ?? 1; // what one scan covers
    const load = (name, srgb, done) => {
      const t = new THREE.TextureLoader().load(`assets/wood/${id}/${name}.jpg`, done);
      t.wrapS = t.wrapT = THREE.RepeatWrapping;
      t.center.set(0.5, 0.5); t.rotation = Math.PI / 2;
      t.repeat.setScalar(0.45 / sizeM); // the boards' UVs run one unit per 0.45 m
      if (srgb) t.colorSpace = THREE.SRGBColorSpace;
      return t;
    };
    const w = mats.wall;
    w.map = load('diff', true, how === 'lime' ? (tex) => {
      // limewash: the wood washed over with a chalky warm white, grain still showing
      const c = document.createElement('canvas'), img = tex.image;
      c.width = img.width; c.height = img.height;
      const g = c.getContext('2d');
      g.drawImage(img, 0, 0);
      g.fillStyle = 'rgba(244,238,226,0.62)'; g.fillRect(0, 0, c.width, c.height);
      g.globalCompositeOperation = 'multiply'; g.globalAlpha = 0.35; g.drawImage(img, 0, 0);
      tex.image = c; tex.needsUpdate = true;
    } : undefined);
    w.normalMap = load('nor', false); w.normalScale.setScalar(how === 'lime' ? 0.6 : 1);
    w.roughnessMap = load('rough', false); w.roughness = how === 'lime' ? 1 : 0.9;
    // ambient occlusion where the scan has it (plywood), and a stronger
    // surface: the pores and figure darkened and deepened, so the grain has depth
    if (id === 'plywood') {
      w.aoMap = load('ao', false); w.aoMap.channel = 0; w.aoMapIntensity = 1;
      w.normalScale.setScalar(1.8);
    }
    w.color.set('#ffffff');
    w.needsUpdate = true;
  } else if (finish === 'knotty' && grain !== 'knotty' && GRAINS.includes(grain)) {
    const sheet = woodSheet(grain);
    sheet.repeat.copy(mats.wall.map.repeat);
    mats.wall.map = sheet; mats.wall.needsUpdate = true;
  }
  scene.background = new THREE.Color('#e7dccb');
  // only the eight bins in the two middle columns are kept, four in each,
  // with a sign of letter blocks on the shelf above: CLIENT over the left
  // column, OPEN SOURCE over the right. Every other bin cell is an open
  // shelf of ceramics.
  const middle = -0.265; // between the two columns
  await breathe();
  const { slots, focus, opening, drawerCells } = await shelfWall(scene, mats, {
    // (with the print finder, just three of the old glass bins, for fun, at
    // arm height in the towers either side; they open and shut, empty)
    bins: Infinity,
    binAt: prints ? (x, y) => (Math.abs(x + 2.29) < 0.1 && y > 0.9 && y < 1.3) || (Math.abs(x - 1.76) < 0.1 && y > 0.3 && y < 1.3) : (x, y) => Math.abs(x - middle) < 0.6 && y < 1.8,
    sign: prints ? null : (x, y) => Math.abs(x - middle) < 0.6 && y < 2.3 ? (x < middle ? GROUPS.client : GROUPS.open) : null,
    // (the print finder: four columns and more made one open space, a long shelf over it)
    opening: prints ? { x0: -1.7, x1: 1.5, y1: 2.05, low: 0.24, drawers: 2 } : null,   // (two drawers, full width: Banner, and Card with the T-shirts in with the cards)
    // and, just for fun, a cell at arm height in each tower column near the
    // print finder made into little pull-out drawers
    drawerAt: false ? ((taken) => (x0, x1, y0, y1) => {
      const cx = (x0 + x1) / 2, key = Math.round(cx * 100);
      if (Math.abs(cx + 0.1) > 2.4 || (cx > -1.7 && cx < 1.5) || y0 < 0.85 || y0 > 1.4 || y1 - y0 > 0.36 || taken.has(key)) return false;
      taken.add(key); return true;
    })(new Set()) : null,
    signStyle: new URLSearchParams(location.search).get('sign') || 'plaque',
    // every plaque's words at the size the longest label fits
    signFit: Object.values(GROUPS).map((w) => [].concat(w).join(' ')).sort((a, b) => b.length - a.length)[0],
    backStone: true,  // limestone behind it all
    backTiles: new URLSearchParams(location.search).get('tiles') || 'zellige', // glossy zellige, or ?tiles=pearl
    grain,
    plaqueKind: new URLSearchParams(location.search).get('plaque') || 'painted',
  });
  // the case studies in reading order: the left column top to bottom, then the right
  slots.sort((a, b) => a.position.x - b.position.x || b.position.y - a.position.y);
  const bins = slots.map((slot, i) => new Bin((!prints && projects[i]) || { id: `bin-${i + 1}`, name: '', items: [] }, slot, mats, i));
  // (the print finder's three glass bins: a palette and brushes, tea things, pen and ink)
  if (prints) fillDrawers(bins);
  // (a drawer marked `empty` stays shut: nothing to open)
  const items = bins.filter((b, i) => projects[i] && !projects[i].empty);
  const finder = prints ? await printFinder(scene, mats, opening, projects, drawerCells) : null;
  await breathe();
  // a planted bed of moss, ferns and grasses round the rocks, or raked sand
  // optionally a garden in front: planted (moss, ferns, grasses) or raked sand
  if (CONFIG.garden === 'sand') zenGarden(scene);
  else if (CONFIG.garden === 'planted') plantedGarden(scene, { z: [0.15, 2.4] });

  // the floor: a white shag carpet, or polished concrete
  if (CONFIG.floor === 'carpet') carpet(scene);
  else {
    // polished concrete, warm grey, faintly clouded
    const c = document.createElement('canvas');
    c.width = c.height = 512;
    const ctx = c.getContext('2d');
    ctx.fillStyle = '#bdb2a3'; ctx.fillRect(0, 0, 512, 512);
    ctx.filter = 'blur(20px)';
    for (let i = 0; i < 60; i++) {
      const v = Math.random() < 0.5 ? 235 : 150;
      ctx.fillStyle = `rgba(${v},${v - 8},${v - 18},0.06)`;
      ctx.beginPath(); ctx.ellipse(Math.random() * 512, Math.random() * 512, 40 + Math.random() * 120, 30 + Math.random() * 90, Math.random() * 3, 0, Math.PI * 2); ctx.fill();
    }
    const tex = new THREE.CanvasTexture(c);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(8, 8);
    const floor = new THREE.Mesh(new THREE.PlaneGeometry(40, 40).rotateX(-Math.PI / 2), new THREE.MeshStandardMaterial({ map: tex, roughness: 0.42 }));
    floor.receiveShadow = true;
    scene.add(floor);
  }

  await breathe();
  // and the low sun through the windows, laid across the wall
  // (the lighting is Chloe's own set, tuned in the lighting tuner (?tune, lightTuner.js) on 2 December 2026:
  // window light 300, wide, from straight ahead, high and in front; the sun, sky, fill and
  // picture settings are in `light` and below)
  windowLight(scene, { intensity: 300, angle: 0.87, from: new THREE.Vector3(0, 4.2, 2.7) });
  // a narrower shaft of it, low enough to slip under the shelf above and
  // fall straight onto the two painted signs over the portfolio drawers
  // (no shaft on the signs: at strength 0 in the tuned set, so the light is left out)

  const shotFocus = (x, y) => new THREE.Vector3(x, y, 0);
  let doorsReady = null;
  const doors = DOORS && DOORS !== 'enter' ? glassDoors(scene, mats, { loaded: () => doorsReady?.() }) : null;
  return {
    doors, doorsLoaded: doors ? new Promise((r) => { doorsReady = r; }) : null,
    reader: prints ? new PrintReader({ camera, canvas, finder, glass: bins }) : new BinReader({ camera, canvas, bins: items, cols: 7 }), focus, shotFocus, shot,
    // shot like a photograph: ambient occlusion in every corner; a lens
    // focused on the wall only when there's a garden in front to soften
    post: { ao: true, dof: CONFIG.garden === 'none' ? null : { focus: 7, aperture: 0.0022, maxblur: 0.01 } },
    // low, warm sun from the left, as in the photo
    // from high on the left and a little in front, so it lands in patches on
    // the plaster at the back of the cells, part shaded by uprights and shelves
    // (the tuned set: sun 10 from 54 degrees round and 12 up, sky 2.5, fill 2, back light off)
    light: { sun: new THREE.Vector3(0.791, 0.208, 0.575), colour: '#ffd29a', intensity: 10, sky: ['#fff1de', '#b8a283', 2.5], fill: 2, rim: 0, reach: 4.6 },
  };
}

// Every shader the scene needs, compiled one new program at a time: each mesh
// is prepared in turn, and whenever that makes a program the renderer hadn't
// built yet, it waits for the graphics card to finish it (and a frame) before
// the next. `onEach` gets the share done, 0..1.
async function compileInTurn(renderer, scene, camera, target, onEach) {
  const meshes = [], seen = new Set();
  scene.traverseVisible((o) => {
    if (!o.material) return;
    const ms = [].concat(o.material);
    if (ms.every((m) => seen.has(m))) return;
    ms.forEach((m) => seen.add(m));
    meshes.push(o);
  });
  let spent = 0, told = false;
  for (let i = 0; i < meshes.length; i++) {
    const before = renderer.info.programs?.length ?? 0, t0 = performance.now();
    // (into the same off-screen target the scene is drawn to, or the shaders
    // built here wouldn't match the ones the first frame asks for)
    renderer.setRenderTarget(target ?? null);
    try { renderer.compile(meshes[i], camera, scene); } catch (e) {}
    renderer.setRenderTarget(null);
    if ((renderer.info.programs?.length ?? 0) > before) {
      // a new one: let the card finish it before sending another
      renderer.setRenderTarget(target ?? null);
      const ready = renderer.compileAsync(meshes[i], camera, scene).catch(() => {});
      renderer.setRenderTarget(null);
      await Promise.race([ready, new Promise((res) => setTimeout(res, 3000))]);
      // A machine that takes this long over shaders will find the room heavy
      // going: say so early (the loading screen offers lo-fi; see 'hifi-slow')
      const took = performance.now() - t0;
      spent += took;
      if (!told && (took > 1500 || spent > 5000)) { told = true; dispatchEvent(new CustomEvent('hifi-slow')); }
      onEach?.((i + 1) / meshes.length);
      await nextFrame();
    } else await breathe();
  }
  onEach?.(1);
}

// the loading screen's step line
const step = (n, words) => { const el = document.getElementById('loader-step'); if (el) el.textContent = `Step ${n} of 4 · ${words}`; };

async function start() {
  // the drawers on the loading screen fill as each step comes in
  const progress = loader(loading, projects.filter((p) => p.hero).map((p) => p.hero), {
    onShown: (v) => { stageDoors?.setFill(v); tell({ type: 'progress', p: v }); },
  });
  progress.to(0.04, 0.25);
  await Promise.all([loadFonts(), loadGrain()]);
  progress.to(0.25, 0.45);

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
  renderer.setPixelRatio(renderScale());
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFShadowMap;
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 0.3;
  const aniso = renderer.capabilities.getMaxAnisotropy();
  setAnisotropy(aniso); setMaterialAnisotropy(aniso);
  await loadScans();
  progress.to(0.45, 0.6);
  await nextFrame();

  const scene = new THREE.Scene();
  // a soft room for the oiled wood, the brass and the glass to catch highlights from
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environmentIntensity = 1.5;

  const camera = new THREE.PerspectiveCamera(15, 1, 0.03, 400);
  scene.add(camera); // the piece in hand rides along with it

  step(2, 'putting up the shelves');
  const setup = design === 'bins' ? await setupBins(scene, camera, renderer) : setupDrawers(scene, camera, renderer);
  progress.to(0.7, 0.92);
  await nextFrame();
  const { reader, focus, shotFocus, shot } = setup;
  if (setup.doors) reader.setShut?.(true, true);             // posters behind shut doors
  if (STAGE && setup.doors) { stageDoors = setup.doors; stageDoors.setFill(0); }
  const lights = addLights(scene, { bright: setup.bright, target: shotFocus(...shot.focus), ...setup.light });
  camera.fov = shot.fov;

  await nextFrame();
  step(3, 'lighting the room');
  const post = makePost(renderer, scene, camera, setup.post);
  await nextFrame();
  window.cabinet = { scene, camera, renderer, reader, post, design, film: setup.film, doors: setup.doors }; // handy in the devtools console
  // ?tune: the lighting tuner, a panel of sliders over the room (lightTuner.js); nothing loads without it
  if (new URLSearchParams(location.search).has('tune')) import('./lightTuner.js?v=20261204005827').then((m) => m.lightTuner(window.cabinet)).catch((e) => console.error('lighting tuner:', e));

  focus.updateWorldMatrix(true, true);
  const viewDir = new THREE.Vector3(
    Math.sin(shot.azimuth) * Math.cos(shot.elevation),
    Math.sin(shot.elevation),
    Math.cos(shot.azimuth) * Math.cos(shot.elevation),
  );
  const aim = shotFocus(...shot.focus);

  // Fixed framing: `span` metres top to bottom, never less than `minWidth`
  // across, so narrow phones still see the whole width. On tall screens the
  // extra height is shared above and below, keeping the cabinet centred,
  // unless the shot gives a `lowest` height: then the frame grows downward
  // to it first, and the rest shows what's above.
  function frameScene() {
    const tanH = Math.tan(THREE.MathUtils.degToRad(camera.fov) / 2);
    if (shot.view) {
      // the view's height, top to bottom, more wall either side on a wide
      // screen and less on a narrow one, but never cropped into `keep`
      // (then it shows more height instead); centred on the view, or moved
      // just enough to keep `keep` in
      // The top bar covers the top of the canvas, so the view is fitted to
      // the part below it: the frame grows by the bar's share and moves up.
      const [x0, y0, x1, y1] = shot.view, [k0, j0, k1, j1] = shot.keep, a0 = camera.aspect;
      const barFrac = Math.min(0.3, (document.querySelector('.bar')?.offsetHeight ?? 0) / innerHeight);
      const a = a0 / (1 - barFrac); // the aspect of what shows below the bar
      const seen = Math.max(y1 - y0, j1 - j0, (k1 - k0) / a), w = seen * a;
      const clamp = (v, lo, hi) => Math.min(Math.max(v, lo), hi);
      // on a tall screen the extra height goes to the floor, the wall's top staying under the bar
      const cx = clamp((x0 + x1) / 2, k1 - w / 2, k0 + w / 2), cSeen = y1 - seen / 2;
      const h = seen / (1 - barFrac), cy = cSeen + (h - seen) / 2;
      const d = h / 2 / tanH;
      camera.position.set(cx, shot.eye, aim.z + d);
      camera.lookAt(cx, shot.eye, aim.z);
      const shift = (cy - shot.eye) / d;
      camera.userData.shift = shift;
      camera.setViewOffset(innerWidth, innerHeight, 0, -shift / (2 * tanH) * innerHeight, innerWidth, innerHeight);
      return;
    }
    // `maxSpan` caps the height shown, so on a tall, narrow screen the sides
    // are cropped rather than the view rising past the ceiling
    const d = Math.min(Math.max(shot.span / 2 / tanH, shot.minWidth / 2 / (tanH * camera.aspect)), (shot.maxSpan ?? Infinity) / 2 / tanH);
    if (shot.eye !== undefined) {
      // a level camera at eye height, the frame shifted up or down to the
      // aim as a shift lens would, so uprights stay truly vertical
      camera.position.set(aim.x + viewDir.x * d, shot.eye, aim.z + viewDir.z * d);
      camera.lookAt(aim.x, shot.eye, aim.z);
      const shift = (aim.y - shot.eye) / d; // the frame centre's rise, as a slope
      camera.userData.shift = shift;
      camera.setViewOffset(innerWidth, innerHeight, 0, -shift / (2 * tanH) * innerHeight, innerWidth, innerHeight);
      return;
    }
    camera.userData.shift = 0;
    camera.clearViewOffset();
    const extra = shot.lowest === undefined ? 0 : Math.max(0, d * tanH - (aim.y - shot.lowest));
    const target = aim.clone().add(new THREE.Vector3(0, extra, 0));
    camera.position.copy(target).addScaledVector(viewDir, d);
    camera.lookAt(target);
  }

  function resize() {
    const w = innerWidth, h = innerHeight;
    renderer.setSize(w, h, false);
    post.setSize(w, h);
    setup.setSize?.(w, h);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    if (reader.state === 'idle') frameScene();
    post.focusAt(camera.position.distanceTo(aim)); // the lens focuses on the wall
    reader.onResize();
  }
  addEventListener('resize', resize);
  resize();
  await nextFrame();

  // The shaders, one at a time, before the first frame. Left to the first
  // frame, every one of them compiled at once: on Windows (where the browser
  // translates each for DirectX) that locked the whole browser for seconds,
  // clicks and all. Here each new one is sent on its own and waited for, with
  // a frame between, so the page (and the Go to lo-fi link) keeps answering.
  step(4, 'polishing the glass');
  await compileInTurn(renderer, scene, camera, post.target, (k) => progress.to(0.72 + 0.22 * k, 0.72 + 0.22 * k));
  progress.to(0.94, 0.97);
  // every picture sent to the graphics card one at a time, with a breath
  // between, so the first frame doesn't have to send them all at once (that
  // was a long freeze on slower machines)
  const textures = new Set();
  scene.traverse((o) => {
    for (const m of [].concat(o.material ?? [])) for (const v of Object.values(m)) if (v?.isTexture) textures.add(v);
  });
  for (const t of textures) { if (t.image) { try { renderer.initTexture(t); } catch (e) {} } await breathe(30); }
  await nextFrame();

  let drawn = false;
  const clock = new THREE.Clock(), frameTimes = [];
  renderer.setAnimationLoop(() => {
    const raw = clock.getDelta(), dt = Math.min(raw, 0.05);
    frameTimes.push(raw); if (frameTimes.length > 15) frameTimes.shift();
    reader.update(dt);
    setup.update?.(clock.elapsedTime, dt);
    if (setup.doors?.clear) reader.setShut?.(false);             // the posters swing out
    if (setup.doors?.update(dt)) { setup.doors = null; reader.setShut?.(false); stageOpened(); }   // open and gone
    lights.shade(setup.shade?.() ?? 0, dt);
    post.render();
    if (STAGE && !drawn) { drawn = true; tell({ type: 'drawn' }); }
  });

  if (!hold) await progress.finish();   // (behind the doors no one sees the drawer fill)
  progress.stop();
  if (setup.doorsLoaded) await Promise.race([setup.doorsLoaded, new Promise((r) => setTimeout(r, 4000))]);
  if (STAGE) {
    // built: the glass is all in colour, and the password page can ask for the doors
    stageDoors?.setFill(1);
    tell({ type: 'ready' });
    addEventListener('message', (e) => {
      if (e.origin === location.origin && e.data?.stage === 'open') setup.doors?.open();
    });
  }
  loading.classList.add('done');
  plantsMayLoad();
  reader.restore?.();   // back to a case study's box, if that's where the visitor was
  setTimeout(() => loading.remove(), 600);
  // in from the password page: once the scene has drawn a few frames behind
  // the held picture, its leaves part (never waiting more than 1.5 s)
  if (hold) {
    // (drawn here rather than carried from the password page: seen first)
    if (window.gateDoorsPic) await Promise.race([window.gateDoorsPic, new Promise((r) => setTimeout(r, 3000))]);
    const since = performance.now();
    const ready = () => {
      const waited = performance.now() - since;
      if ((waited > 300 && frameTimes.length >= 6) || waited > 1500) openHeld(hold);
      else setTimeout(ready, 60);
    };
    setTimeout(ready, 60);
  }
}


// The stage's doors are open: its own top bar takes over from the password
// page's (the page hides its own as this arrives)
function stageOpened() {
  if (!STAGE) return;
  document.body.classList.add('stage-open');
  tell({ type: 'opened' });
}

// The password page's doors, held over the scene, part: the picture around
// them fades into the live room (they're the same render), the middle leaf
// slides behind the left, then the two sides glide off and the head beam
// lifts away. Distances come with the picture (the page measured them).
function openHeld(hold) {
  const b = hold.querySelector('.gate-backdrop');
  if (!b) { hold.remove(); return; }
  const dl = +b.dataset.dl, dr = +b.dataset.dr, mw = +b.dataset.mw, hh = +b.dataset.hh;
  const part = (n) => b.querySelector('.gd-' + n), x = (v) => ({ transform: `translateX(${v}px)` });
  const dur = 3400, opts = { duration: dur, easing: 'cubic-bezier(0.45, 0, 0.3, 1)', fill: 'forwards' };
  b.style.background = 'transparent';
  part('still')?.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 500, fill: 'forwards' });
  part('mid')?.animate([x(0), { ...x(-mw), offset: 0.35 }, x(-mw - dl)], opts);
  part('left')?.animate([x(0), { ...x(0), offset: 0.15 }, x(-dl)], opts);
  part('right')?.animate([x(0), { ...x(0), offset: 0.15 }, x(dr)], opts);
  part('head')?.animate([{ transform: 'translateY(0)' }, { transform: 'translateY(0)', offset: 0.15 }, { transform: `translateY(${-hh}px)` }], opts);
  setTimeout(() => hold.remove(), dur + 100);
}

// Daylight: a high, clean white sun from the front right, so soft shadows
// fall below and to the left of every knob and lid; blue sky light from
// above, a warm bounce from the ground, a cool fill on the camera side and
// a rim from behind. When a cloud's shadow passes over the cabinet the sun
// dims and the light turns a little cooler, as it does outdoors.
// In the cabin (`bright`), sun pours in from the sunroof and bounces off
// pale wood all round, so the sky and the bounce are stronger and warmer.
// Sunlight from two tall windows off to the front left: a broad, soft
// spotlight, warm across the shelf wall and slanting down into the cells.
// (It once carried a cookie of the windows' panes; Chloe found the pane
// shadows on the tiles busy, so the light is a plain soft pool now.)
function windowLight(scene, { noShadow = false, from = new THREE.Vector3(-3.4, 3.3, 3.1), to = new THREE.Vector3(-0.2, 1.1, -0.3), colour = '#ffe4bd', intensity = 160, angle = 0.62 } = {}) {
  const spot = new THREE.SpotLight(colour, intensity, 14, angle, 0.9, 2);
  spot.position.copy(from);
  spot.target.position.copy(to);
  // (lighter shadows: one 1024 map per window light, none at all for the narrow
  // shaft on the signs, so they're evenly lit)
  spot.castShadow = !noShadow;
  spot.shadow.mapSize.setScalar(1024);
  spot.shadow.bias = -0.0005;
  spot.shadow.normalBias = 0.02;
  spot.shadow.radius = 3;
  scene.add(spot, spot.target);
  return spot;
}

function addLights(scene, { bright = false, target = new THREE.Vector3(0, 0.7, -0.15), sun = null, colour = null, intensity = null, sky: skyTone = null, reach = 2.6, fill: FILL = 0.55, rim: RIM = 0.7 } = {}) {
  const SKY = skyTone ? skyTone[2] : bright ? 1.1 : 0.6;
  const sky = skyTone ? new THREE.HemisphereLight(skyTone[0], skyTone[1], SKY) : bright ? new THREE.HemisphereLight('#fff4e2', '#d9b98a', SKY) : new THREE.HemisphereLight('#cfe0ff', '#9aa47a', SKY);
  scene.add(sky);
  if (bright) scene.environmentIntensity = 0.45;

  const SUN = intensity ?? (bright ? 3.8 : 3.4);
  const key = new THREE.DirectionalLight(colour ?? '#fff4e4', SUN);
  const sunDir = (sun ?? new THREE.Vector3(2.2, 3.4, 2.2)).clone().normalize();
  key.position.copy(sunDir).multiplyScalar(4.6);
  key.target.position.copy(target).add(new THREE.Vector3(0, 0, -0.15));
  key.position.add(key.target.position);
  key.castShadow = true;
  key.shadow.mapSize.setScalar(2048);
  Object.assign(key.shadow.camera, { left: -reach, right: reach, top: reach * 0.92, bottom: -reach * 0.92, near: 0.5, far: 18 });
  key.position.copy(key.target.position).addScaledVector(sunDir, 8);
  key.shadow.radius = 5;
  key.shadow.blurSamples = 20;
  key.shadow.bias = -0.0004;
  key.shadow.normalBias = 0.01;
  if (SUN > 0) scene.add(key, key.target);   // (no sun, no light and no shadow pass for it)

  const fill = new THREE.DirectionalLight('#dfe8ff', FILL);
  fill.position.set(-2.6, 1.4, 2.4);
  scene.add(fill);

  const rim = new THREE.DirectionalLight('#ffffff', RIM);
  rim.position.set(0.6, 2.6, -2.4);
  if (RIM > 0) scene.add(rim);

  let shade = 0;
  return {
    // `target` 0 in sun, 1 under a cloud; eased so it never snaps
    shade(target, dt) {
      shade += (target - shade) * Math.min(1, dt * 3);
      key.intensity = SUN * (1 - 0.68 * shade);
      sky.intensity = SKY + 0.15 * shade;
      fill.intensity = FILL + 0.1 * shade;
    },
  };
}

start().catch((err) => {
  console.error(err);
  loading.querySelector('.loader-text').textContent = 'The cabinet could not be loaded. Check the console for details.';
});
