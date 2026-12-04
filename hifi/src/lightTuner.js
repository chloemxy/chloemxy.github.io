// The lighting tuner: a panel of sliders over the room, to try lighting sets
// live before settling on one. Open the hi-fi page with ?tune in the address
// (for example /hifi/?tune); nothing here loads without it, so visitors never
// see it.
//
// Every light in the scene has a switch and its sliders; a sun can be added
// back (the room has none at the moment); reflections, exposure, ambient
// occlusion and grain are there too. Looks can be saved (kept in this
// browser) and loaded again, "Copy values" puts the settings on the
// clipboard to hand over, and "Save picture" saves the room as it is.
//
// A light that is "off" is set to strength 0, not removed, so switching it
// never makes the graphics card rebuild every shader. Only the shadow
// switches do (a moment's wait).

import * as THREE from 'three';

const LOOKS = 'lightTuner.looks', LAST = 'lightTuner.last';
const read = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch (e) { return d; } };
const write = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} };
const hex = (c) => '#' + c.getHexString();
const clone = (o) => JSON.parse(JSON.stringify(o));
const DEG = Math.PI / 180;

export function lightTuner({ scene, camera, renderer, post }) {
  // ---- find the room's lights by what they are ----
  const L = {};
  scene.traverse((o) => {
    if (!o.isLight) return;
    if (o.isHemisphereLight) L.sky = o;
    else if (o.isDirectionalLight && o.castShadow) L.key = o;
    else if (o.isDirectionalLight && o.position.z < 0) L.rim = o;
    else if (o.isDirectionalLight) L.fill = o;
    else if (o.isSpotLight && o.castShadow) L.window = o;
    else if (o.isSpotLight) L.shaft = o;
  });
  if (!L.window || !L.sky) { console.warn('lighting tuner: this room has none of the lights it expects'); return; }

  // The scene resets a few strengths itself every frame (the cloud shade): hold
  // those at whatever the tuner says.
  const held = {};
  const hold = (name, light) => {
    let v = light.intensity;
    Object.defineProperty(light, 'intensity', { configurable: true, get: () => v, set: () => {} });
    held[name] = (n) => { v = n; };
  };
  for (const n of ['sky', 'fill', 'rim', 'key']) if (L[n]) hold(n, L[n]);
  const setStrength = (name, v) => { if (held[name]) held[name](v); else L[name].intensity = v; };

  // The sun: not in this room at the moment, so one is added here at strength 0.
  // (Set up like the room's old one: soft shadows over the whole wall.)
  let sun = L.key, made = false;
  if (!sun) {
    made = true;
    sun = new THREE.DirectionalLight('#ffd29a', 0);
    const reach = 4.6;
    Object.assign(sun.shadow.camera, { left: -reach, right: reach, top: reach * 0.92, bottom: -reach * 0.92, near: 0.5, far: 18 });
    sun.shadow.mapSize.setScalar(2048);
    sun.shadow.radius = 5; sun.shadow.blurSamples = 20; sun.shadow.bias = -0.0004; sun.shadow.normalBias = 0.01;
    sun.target.position.set(0, 0.7, -0.3);
    scene.add(sun, sun.target);
    hold('sun', sun);
  } else held.sun = held.key;
  const sunDir = (az, el) => new THREE.Vector3(Math.sin(az * DEG) * Math.cos(el * DEG), Math.sin(el * DEG), Math.cos(az * DEG) * Math.cos(el * DEG));
  const sunNow = made ? { az: -43, el: 38 } : (() => { const d = sun.position.clone().sub(sun.target.position).normalize(); return { az: Math.round(Math.atan2(d.x, d.z) / DEG), el: Math.round(Math.asin(d.y) / DEG) }; })();

  // ---- the settings, as they are now ----
  const here = () => ({
    window: { on: true, i: L.window.intensity, color: hex(L.window.color), angle: L.window.angle, x: L.window.position.x, y: L.window.position.y, z: L.window.position.z, shadow: L.window.castShadow },
    shaft: { on: !!L.shaft, i: L.shaft ? L.shaft.intensity : 0, color: L.shaft ? hex(L.shaft.color) : '#ffe0ad' },
    // (switched on, it comes back as the room's old sun: strength 6, from the upper left, soft shadows)
    sun: { on: sun.intensity > 0, i: sun.intensity || 6, color: hex(sun.color), az: sunNow.az, el: sunNow.el, shadow: made ? true : sun.castShadow },
    sky: { on: true, i: L.sky.intensity, color: hex(L.sky.color), ground: hex(L.sky.groundColor) },
    fill: { on: !!L.fill, i: L.fill ? L.fill.intensity : 0, color: L.fill ? hex(L.fill.color) : '#dfe8ff' },
    rim: { on: !!L.rim, i: L.rim ? L.rim.intensity : 0, color: L.rim ? hex(L.rim.color) : '#ffffff' },
    env: scene.environmentIntensity,
    exposure: renderer.toneMappingExposure,
    ao: { on: post.ao ? post.ao.enabled : false, amount: post.ao ? post.ao.blendIntensity : 1 },
    grain: post.grain ? post.grain.uniforms.amount.value : 0.012,
    vignette: post.grain ? post.grain.uniforms.vignette.value : 0.4,
  });
  const initial = here();   // what the room had when the tuner opened (the "Reset" look)
  let S = clone(initial);

  const apply = () => {
    const w = S.window;
    L.window.intensity = w.on ? w.i : 0; L.window.color.set(w.color); L.window.angle = w.angle;
    L.window.position.set(w.x, w.y, w.z);
    if (L.window.castShadow !== w.shadow) L.window.castShadow = w.shadow;
    if (L.shaft) { L.shaft.intensity = S.shaft.on ? S.shaft.i : 0; L.shaft.color.set(S.shaft.color); }
    sun.color.set(S.sun.color);
    setStrength('sun', S.sun.on ? S.sun.i : 0);
    sun.position.copy(sun.target.position).addScaledVector(sunDir(S.sun.az, S.sun.el), 8);
    const sunShadow = S.sun.on && S.sun.shadow;   // (no shadow pass while it's off)
    if (sun.castShadow !== sunShadow) sun.castShadow = sunShadow;
    setStrength('sky', S.sky.on ? S.sky.i : 0); L.sky.color.set(S.sky.color); L.sky.groundColor.set(S.sky.ground);
    if (L.fill) { setStrength('fill', S.fill.on ? S.fill.i : 0); L.fill.color.set(S.fill.color); }
    if (L.rim) { setStrength('rim', S.rim.on ? S.rim.i : 0); L.rim.color.set(S.rim.color); }
    scene.environmentIntensity = S.env;
    renderer.toneMappingExposure = S.exposure;
    if (post.ao) { post.ao.enabled = S.ao.on; post.ao.blendIntensity = S.ao.amount; }
    if (post.grain) { post.grain.uniforms.amount.value = S.grain; post.grain.uniforms.vignette.value = S.vignette; }
    write(LAST, S);
  };

  // ---- looks ----
  const merge = (base, over) => { for (const k of Object.keys(over)) base[k] = over[k] && typeof over[k] === 'object' ? merge(base[k] ?? {}, over[k]) : over[k]; return base; };
  const BUILT_IN = {
    'Now (as opened)': () => clone(initial),
    'Before today (sun 6, window 160)': () => merge(clone(initial), { window: { on: true, i: 160 }, shaft: { on: true, i: 72 }, sun: { on: true, i: 6, az: -43, el: 38, color: '#ffd29a', shadow: true } }),
    'Sun 15%, window 10%': () => merge(clone(initial), { window: { on: true, i: 16 }, sun: { on: true, i: 0.9, az: -43, el: 38, color: '#ffd29a', shadow: true } }),
    'Soft overcast': () => merge(clone(initial), { window: { on: true, i: 48 }, sun: { on: false }, sky: { on: true, i: 1.1 }, fill: { on: true, i: 0.7 } }),
    'Golden hour': () => merge(clone(initial), { window: { on: true, i: 30, color: '#ffc58a' }, sun: { on: true, i: 2.5, az: -62, el: 16, color: '#ffb066', shadow: true }, sky: { on: true, i: 0.7 } }),
  };
  let saved = read(LOOKS, {});

  // ---- the panel ----
  const css = document.createElement('style');
  css.textContent = `
    #tuner { position: fixed; right: 12px; top: 76px; bottom: 12px; width: 330px; z-index: 1000; overflow: auto; overflow-x: hidden; box-sizing: border-box;
      padding: 12px 14px; background: rgba(255,255,255,.97); color: #111; border: 1px solid rgba(0,0,0,.35);
      font: 14px/1.4 system-ui, -apple-system, 'Segoe UI', sans-serif; }
    #tuner.min { bottom: auto; overflow: hidden; }
    #tuner.min .body { display: none; }
    #tuner h2 { margin: 0; font-size: 16px; font-weight: 600; }
    #tuner .top { display: flex; justify-content: space-between; align-items: center; gap: 8px; }
    #tuner .note { margin: 6px 0 10px; color: rgba(0,0,0,.6); font-size: 14px; }
    #tuner fieldset { margin: 0 0 8px; padding: 8px 0 4px; border: 0; border-top: 1px solid rgba(0,0,0,.18); }
    #tuner legend { padding: 0; width: 100%; float: left; margin-bottom: 4px; }
    #tuner legend label { display: flex; justify-content: space-between; align-items: center; font-weight: 600; cursor: pointer; }
    #tuner .row { clear: both; display: grid; grid-template-columns: 78px minmax(0, 1fr) 46px; gap: 8px; align-items: center; margin: 2px 0; color: rgba(0,0,0,.72); }
    #tuner .row output { text-align: right; color: #111; font-variant-numeric: tabular-nums; }
    #tuner input[type=range] { width: 100%; margin: 0; }
    #tuner input[type=color] { width: 100%; height: 24px; padding: 0; border: 1px solid rgba(0,0,0,.3); background: none; }
    #tuner button, #tuner select { font: inherit; padding: 5px 9px; border: 1px solid #111; background: #fff; color: #111; cursor: pointer; border-radius: 0; }
    #tuner button.go { background: #111; color: #fff; }
    #tuner .btns { display: flex; flex-wrap: wrap; gap: 6px; margin: 6px 0; }
    #tuner select { width: 100%; }
    #tuner textarea { width: 100%; height: 90px; font: 12px/1.3 ui-monospace, Consolas, monospace; box-sizing: border-box; }
  `;
  document.head.append(css);
  const panel = document.createElement('div');
  panel.id = 'tuner';
  // (the room underneath must not hear a slider being dragged)
  for (const ev of ['pointerdown', 'pointermove', 'pointerup', 'click', 'dblclick', 'wheel', 'keydown', 'contextmenu', 'touchstart'])
    panel.addEventListener(ev, (e) => e.stopPropagation());
  panel.innerHTML = '<div class="top"><h2>Lighting tuner</h2><button type="button" class="toggle">Hide</button></div><div class="body"></div>';
  const body = panel.querySelector('.body');
  const refs = [];   // what to refresh when a look is loaded

  const el = (tag, props = {}, kids = []) => { const e = Object.assign(document.createElement(tag), props); e.append(...kids); return e; };
  const get = (path) => path.reduce((o, k) => o[k], S);
  const put = (path, v) => { path.slice(0, -1).reduce((o, k) => o[k], S)[path.at(-1)] = v; apply(); };

  const group = (title, path, on = true) => {
    const fs = el('fieldset');
    const sw = el('input', { type: 'checkbox' });
    if (on) { sw.checked = get([...path, 'on']); sw.onchange = () => put([...path, 'on'], sw.checked); refs.push(() => { sw.checked = get([...path, 'on']); }); }
    fs.append(el('legend', {}, [el('label', {}, [el('span', { textContent: title }), ...(on ? [sw] : [])])]));
    body.append(fs);
    return fs;
  };
  const slider = (fs, label, path, min, max, step, digits = 2) => {
    const r = el('input', { type: 'range', min, max, step });
    const o = el('output');
    const show = () => { r.value = get(path); o.textContent = (+get(path)).toFixed(digits); };
    r.oninput = () => { put(path, +r.value); o.textContent = (+r.value).toFixed(digits); };
    show(); refs.push(show);
    fs.append(el('div', { className: 'row' }, [el('span', { textContent: label }), r, o]));
  };
  const color = (fs, label, path) => {
    const c = el('input', { type: 'color' });
    c.oninput = () => put(path, c.value);
    const show = () => { c.value = get(path); }; show(); refs.push(show);
    fs.append(el('div', { className: 'row' }, [el('span', { textContent: label }), c, el('output')]));
  };
  const check = (fs, label, path) => {
    const c = el('input', { type: 'checkbox' });
    c.onchange = () => put(path, c.checked);
    const show = () => { c.checked = get(path); }; show(); refs.push(show);
    fs.append(el('div', { className: 'row' }, [el('span', { textContent: label }), el('span', {}, [c]), el('output')]));
  };

  // looks: pick, load, save, delete
  const look = el('select');
  const fillLooks = (pick) => {
    look.replaceChildren(...Object.keys(BUILT_IN).map((n) => el('option', { value: 'b:' + n, textContent: n })), ...Object.keys(saved).map((n) => el('option', { value: 's:' + n, textContent: 'Saved: ' + n })));
    if (pick) look.value = pick;
  };
  fillLooks();
  const load = (s) => { S = merge(clone(initial), s); refs.forEach((f) => f()); apply(); };
  look.onchange = () => { const [k, n] = [look.value.slice(0, 1), look.value.slice(2)]; load(k === 'b' ? BUILT_IN[n]() : saved[n]); };
  const out = el('textarea', { readOnly: true, hidden: true });
  const btn = (text, fn, cls = '') => el('button', { type: 'button', textContent: text, className: cls, onclick: fn });
  body.append(
    el('p', { className: 'note', textContent: 'Drag anything and the room changes. Switching a shadow on or off takes a moment.' }),
    el('fieldset', {}, [
      el('legend', { textContent: 'Looks' }), look,
      el('div', { className: 'btns' }, [
        btn('Save look', () => { const n = prompt('Name this look'); if (!n) return; saved[n] = clone(S); write(LOOKS, saved); fillLooks('s:' + n); }),
        btn('Delete', () => { if (look.value.startsWith('s:')) { delete saved[look.value.slice(2)]; write(LOOKS, saved); fillLooks(); } }),
        btn('Reset', () => { look.value = 'b:Now (as opened)'; load(clone(initial)); }),
      ]),
    ]),
  );

  let f = group('Sun', ['sun']);
  slider(f, 'Strength', ['sun', 'i'], 0, 10, 0.1, 1); color(f, 'Colour', ['sun', 'color']); check(f, 'Shadows', ['sun', 'shadow']);
  slider(f, 'Direction', ['sun', 'az'], -90, 90, 1, 0); slider(f, 'Height', ['sun', 'el'], 3, 80, 1, 0);

  f = group('Window light', ['window']);
  slider(f, 'Strength', ['window', 'i'], 0, 300, 1, 0); slider(f, 'Beam width', ['window', 'angle'], 0.1, 1.3, 0.01);
  color(f, 'Colour', ['window', 'color']); check(f, 'Shadows', ['window', 'shadow']);
  slider(f, 'Left–right', ['window', 'x'], -8, 8, 0.1, 1); slider(f, 'Height', ['window', 'y'], 0, 8, 0.1, 1); slider(f, 'Distance', ['window', 'z'], 0, 8, 0.1, 1);

  if (L.shaft) { f = group('Sign shaft', ['shaft']); slider(f, 'Strength', ['shaft', 'i'], 0, 150, 1, 0); color(f, 'Colour', ['shaft', 'color']); }

  f = group('Sky light', ['sky']);
  slider(f, 'Strength', ['sky', 'i'], 0, 2.5, 0.01); color(f, 'Sky colour', ['sky', 'color']); color(f, 'Ground colour', ['sky', 'ground']);

  if (L.fill) { f = group('Cool fill (front)', ['fill']); slider(f, 'Strength', ['fill', 'i'], 0, 2, 0.01); color(f, 'Colour', ['fill', 'color']); }
  if (L.rim) { f = group('Back light', ['rim']); slider(f, 'Strength', ['rim', 'i'], 0, 2, 0.01); color(f, 'Colour', ['rim', 'color']); }

  f = group('Picture', [], false);
  slider(f, 'Reflections', ['env'], 0, 1.5, 0.01); slider(f, 'Exposure', ['exposure'], 0.3, 2.5, 0.01);
  if (post.ao) { check(f, 'Corner shadow', ['ao', 'on']); slider(f, 'Corner amount', ['ao', 'amount'], 0, 1.5, 0.01); }
  if (post.grain) { slider(f, 'Film grain', ['grain'], 0, 0.06, 0.001, 3); slider(f, 'Edge darkening', ['vignette'], 0, 1, 0.01); }

  const text = () => {
    const w = S.window, s = S.sun;
    return [
      'Lighting look for the hi-fi room:',
      `  window light: ${w.on ? w.i : 'off'}, beam ${w.angle.toFixed(2)}, ${w.color}, shadows ${w.shadow ? 'on' : 'off'}, at (${w.x.toFixed(1)}, ${w.y.toFixed(1)}, ${w.z.toFixed(1)})`,
      `  sun: ${s.on ? s.i : 'off'}, ${s.color}, direction ${s.az} deg, height ${s.el} deg, shadows ${s.shadow ? 'on' : 'off'}`,
      `  sign shaft: ${S.shaft.on ? S.shaft.i : 'off'}`,
      `  sky: ${S.sky.on ? S.sky.i : 'off'}, ${S.sky.color} over ${S.sky.ground}`,
      `  fill: ${S.fill.on ? S.fill.i : 'off'}   back light: ${S.rim.on ? S.rim.i : 'off'}`,
      `  reflections ${S.env}, exposure ${S.exposure}, corner shadow ${S.ao.on ? S.ao.amount : 'off'}, grain ${S.grain}, edge darkening ${S.vignette}`,
      'JSON: ' + JSON.stringify(S),
    ].join('\n');
  };
  body.append(
    el('fieldset', {}, [
      el('legend', { textContent: 'Take it away' }),
      el('div', { className: 'btns' }, [
        btn('Copy values', async () => { out.hidden = false; out.value = text(); out.select(); try { await navigator.clipboard.writeText(out.value); out.placeholder = ''; } catch (e) {} }, 'go'),
        btn('Save picture', () => {
          post.render();
          const a = el('a', { download: 'hifi-lighting.png', href: renderer.domElement.toDataURL('image/png') });
          document.body.append(a); a.click(); a.remove();
        }),
      ]),
      out,
    ]),
  );

  const tog = panel.querySelector('.toggle');
  tog.onclick = () => { panel.classList.toggle('min'); tog.textContent = panel.classList.contains('min') ? 'Show' : 'Hide'; };
  document.body.append(panel);

  // pick up where the last session left off
  const last = read(LAST, null);
  if (last) { S = merge(clone(initial), last); refs.forEach((f2) => f2()); }
  apply();
  window.lightTuner = { get state() { return clone(S); }, load, text, lights: { ...L, sun } };
}
