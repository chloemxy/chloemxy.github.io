// The loading screen: one drawer, in black and white, that fills as the scene
// loads, ink rising behind its glass while the drawer is pulled out a touch.
// It is the progress bar, with the percentage beside it. (Any number of .ld
// drawers works: each takes an equal share of the load, in order.)
//
// Progress comes in steps (`to(p, upto)`: at least p now, and creeping on
// towards `upto` while the next step runs, so it never sits still), and
// `finish()` fills the rest and resolves once the last drawer is full.

const still = matchMedia('(prefers-reduced-motion: reduce)');

export function loader(el, _heroes, { onShown } = {}) {
  const drawers = [...el.querySelectorAll('.ld')];
  const pct = el.querySelector('.loader-pct');
  let shown = 0, target = 0, ceiling = 0, last = performance.now(), done = null, raf = 0;

  const draw = () => {
    const n = drawers.length;
    drawers.forEach((d, i) => {
      const f = Math.min(Math.max(shown * n - i, 0), 1);
      d.style.setProperty('--f', f.toFixed(3));
      d.classList.toggle('filling', f > 0 && f < 1);
      d.classList.toggle('full', f >= 1);
    });
    const v = Math.floor(shown * 100 + 1e-6);
    pct.textContent = `${v}%`;
    el.setAttribute('aria-valuenow', String(v));
    onShown?.(shown);
  };

  const tick = (now) => {
    const dt = Math.min(Math.max(now - last, 0) / 1000, 0.1);   // (a frame stamped before `last`: no step back)
    last = now;
    // creep on towards the ceiling, slower the nearer it gets
    if (target < ceiling) target += (ceiling - target) * Math.min(1, dt * 0.6);
    const goal = shown + (target - shown) * (still.matches ? 1 : Math.min(1, dt * 5));
    // never more than 1% a frame, so the count goes 1, 2, 3… and never skips,
    // even catching up after a slow moment
    shown = Math.min(goal, shown + 0.01);
    if (done && shown > 0.998) { shown = 1; draw(); const d = done; done = null; setTimeout(d, still.matches ? 0 : 350); return; }
    draw();
    raf = requestAnimationFrame(tick);
  };
  raf = requestAnimationFrame(tick);

  return {
    to(p, upto = p) { target = Math.max(target, p); ceiling = Math.max(ceiling, upto, target); },
    // (resolves after 2 s at most, in case frames stop, in a hidden tab)
    finish() { target = ceiling = 1; return new Promise((res) => { done = res; setTimeout(res, 2000); }); },
    stop() { cancelAnimationFrame(raf); },
  };
}

// one frame, so the loader can paint between heavy steps (or a moment, in a
// hidden tab, where frames don't come)
export const nextFrame = () => new Promise((res) => { requestAnimationFrame(() => setTimeout(res, 0)); setTimeout(res, 50); });

// A breath inside long building work: once `budget` ms have gone by since the
// last one, hand the page back to the browser for a moment, so it can paint
// the loader and answer clicks (the Lo-fi switch) instead of locking up for
// seconds. Call it often; it only actually pauses once the budget is spent.
let breathed = 0;
export const breathe = (budget = 40) => {
  const now = performance.now();
  if (now - breathed < budget) return Promise.resolve();
  return new Promise((res) => setTimeout(() => { breathed = performance.now(); res(); }, 0));
};
