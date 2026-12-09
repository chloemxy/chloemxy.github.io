/*
 * shared.js — Portfolio Global Components
 * ─────────────────────────────────────────
 * Edit here → changes apply to every page that loads this script.
 * Looks come from tokens.css, bar.css and shared.css. Motion (motion.dev),
 * loaded before this file, adds spring animation where it's available.
 *
 * Functions:
 *   initBar({ home, version })    — injects the global top bar and the menu (every lo-fi page)
 *   initSubNav({ title, href })   — old name for initBar, kept so case-study pages don't change
 *   initSidenav({ ids, darkIds }) — wires up the side nav dots + dark-mode switching
 *   initReveal()                  — reveal-on-scroll for .reveal elements
 *   noOrphans()                   — runs by itself: no paragraph ends on one word
 *   initSlideScroll(selector)     — one spin moves one section to the top (lo-fi home)
 *   initFastWheel()               — a mouse-wheel notch goes 2.5x as far, on pages without slides
 */

const prefersStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const motion = !prefersStill && window.Motion ? window.Motion : null;

/* Page scope (8 Dec 2026). Case studies swap in place (see CASE STUDY SWITCH),
   so whatever a page hangs on window or document must come off when the next
   one slides in. Listeners added there go on the current page's signal, except
   inside keep(), for the pieces that stay: the bar, the switcher, the footer,
   picture zoom. */
const pageScope = { ac: new AbortController(), keep: 0 };
(() => {
  const add = EventTarget.prototype.addEventListener;
  EventTarget.prototype.addEventListener = function (type, fn, opts) {
    if ((this === window || this === document) && !pageScope.keep && !(opts && typeof opts === 'object' && opts.signal)) {
      opts = opts && typeof opts === 'object' ? { ...opts, signal: pageScope.ac.signal } : { capture: !!opts, signal: pageScope.ac.signal };
    }
    return add.call(this, type, fn, opts);
  };
})();
function keep(fn) { pageScope.keep++; try { return fn(); } finally { pageScope.keep--; } }

/* ══════════════════════════════════
   SIDE QUEST
   Hi-fi is a 3D experiment and slower to load, so the first time in a visit
   someone clicks Hi-fi, a small card under the switch says so before going.
   The password page has the same card (staticrypt-template.html).
══════════════════════════════════ */
function initSideQuest(bar) {
  const link = bar.querySelector('.site-bar__switch [data-fi="hifi"]');
  if (!link) return;
  const seen = () => { try { return sessionStorage.getItem('portfolio.quest') === '1'; } catch (e) { return false; } };
  const card = document.createElement('div');
  card.className = 'site-quest';
  card.id = 'siteQuest';
  card.setAttribute('role', 'dialog');
  card.setAttribute('aria-labelledby', 'siteQuestTitle');
  card.hidden = true;
  card.innerHTML = `
    <p class="site-quest__title" id="siteQuestTitle">Enter the side quest?</p>
    <p class="site-quest__body">Bonus level: my dream living room's shelf wall in 3D, modeled and lit with Claude Code to find its limits. Same case studies, more plants.</p>
    <p class="site-quest__note">Still under renovation: expect some sawdust while I keep experimenting.</p>
    <div class="site-quest__actions">
      <a class="site-quest__go" href="${link.getAttribute('href')}">Let's go</a>
      <button type="button" class="site-quest__stay">Stay lo-fi</button>
    </div>`;
  bar.appendChild(card);
  link.setAttribute('aria-haspopup', 'dialog');
  const close = (back) => { if (card.hidden) return; card.hidden = true; if (back) link.focus(); };
  link.addEventListener('click', e => {
    if (seen() || link.getAttribute('aria-current') === 'page') return;
    e.preventDefault();
    e.stopPropagation();
    card.hidden = !card.hidden;
    if (!card.hidden) card.querySelector('.site-quest__go').focus();
  });
  card.querySelector('.site-quest__go').addEventListener('click', () => {
    try { sessionStorage.setItem('portfolio.quest', '1'); } catch (e) {}
  });
  card.querySelector('.site-quest__stay').addEventListener('click', () => close(true));
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(true); });
  document.addEventListener('click', e => { if (!card.hidden && !card.contains(e.target)) close(false); });
}

/* ══════════════════════════════════
   GLOBAL BAR
   The same bar as the hi-fi site (see bar.css): CHLOE, the Lo-fi / Hi-fi
   switch and Resume, MA.
══════════════════════════════════ */
function initBar(opts) {
  if (document.body.classList.contains('has-bar') && document.querySelector('header.site-bar')) return;   // already up (a case study swapped in)
  keep(() => buildBar(opts));
}
function buildBar({ home, version } = {}) {
  // Opened inside hi-fi's case study box: that page's own bar is right above
  try { if (window.self !== window.top) return; } catch (e) { return; }
  // Case studies are shared by both versions of the site: send CHLOE
  // and the switch back to whichever version the visitor came from. `version`
  // is set by a page that is one version itself (the lo-fi homepage).
  const fixedHome = home;
  const bar = document.createElement('header');
  bar.className = 'site-bar';
  bar.innerHTML = `
    <a href="index.html" class="site-bar__mark" aria-label="Chloe Ma, home">CHLOE</a>
    <div class="site-bar__tools">
      <nav class="site-bar__switch" aria-label="Site version">
        <a href="index.html" data-fi="lofi">Lo-fi</a><a href="hifi/" data-fi="hifi">Hi-fi</a>
      </nav>
      <a href="resume.html" class="site-bar__link" aria-label="Resume"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 3h7l4 4v14H7z"/><path d="M14 3v4h4M10 12h5M10 15.5h5M10 9h2"/></svg><span>Resume</span></a>
    </div>
    <span class="site-bar__mark site-bar__mark--end" aria-hidden="true">MA</span>
    <p class="site-bar__pw">bychloema.com <b>pw: hichloe</b></p><!-- TEMPORARY: remove with its block in bar.css and the --ma-w lines below -->
  `;

  document.getElementById('passing-copy')?.remove();   // the password page's copy, shown until now
  document.body.prepend(bar);   // bar first in the DOM
  document.body.classList.add('has-bar');       // pages start below the bar (shared.css)
  const ma = bar.querySelector('.site-bar__mark--end');   // TEMPORARY: the password pill sits just left of MA, whatever its width
  new ResizeObserver(() => bar.style.setProperty('--ma-w', ma.offsetWidth + 'px')).observe(ma);

  // Mark the current version. Run again when the browser restores this page
  // from its back/forward cache, since the visitor may have switched since.
  function syncVersion() {
    let fi = version;
    try {
      if (fi) localStorage.setItem('portfolio.fi', fi);
      else fi = localStorage.getItem('portfolio.fi') === 'hifi' ? 'hifi' : 'lofi';
    } catch (e) { fi = fi || 'lofi'; }
    bar.querySelector('.site-bar__mark').setAttribute('href', fixedHome || (fi === 'hifi' ? 'hifi/' : 'index.html'));
    bar.querySelectorAll('.site-bar__switch a').forEach(a => {
      if (a.dataset.fi === fi) a.setAttribute('aria-current', 'page');
      else a.removeAttribute('aria-current');
    });
  }
  syncVersion();
  window.addEventListener('pageshow', e => { if (e.persisted) syncVersion(); });
  initSideQuest(bar);
  initFastWheel();   // (stands down on pages with slide scroll)
}

/* Old name: case-study pages call initSubNav({ title }); the title used to sit in the nav pill */
function initSubNav({ href, back } = {}) { initBar({ home: href }); initBackLink(back); }

/* ══════════════════════════════════
   BACK LINK
   "← Home" as the first line of every sub page, above the eyebrow or
   the title. Coming from this site it steps back, so the visitor lands where
   they were (filter and scroll kept); from a shared link it goes to the work.
══════════════════════════════════ */
function initBackLink(opts) {
  const strip = document.querySelector('.case-switch-bar');
  if (strip) {   // a case study swapped in: the row stays, only the underline moves
    const page = location.pathname.split('/').pop() || 'index.html';
    strip.querySelectorAll('.case-switch a:not(.back-link)').forEach(a => {
      if (a.getAttribute('href') === page) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current');
    });
    return;
  }
  keep(() => buildBackLink(opts));
}
function buildBackLink({ label = 'Home', href = 'index.html#work' } = {}) {
  try { if (window.self !== window.top) return; } catch (e) { return; }
  const title = document.querySelector('h1');
  if (!title) return;
  const prev = title.previousElementSibling;
  // (above the page label, or a case study's name-and-tags row, when there is one)
  const anchor = prev && (prev.classList.contains('page-label') || prev.classList.contains('hero-kicker')) ? prev : title;
  const link = document.createElement('a');
  link.className = 'back-link';
  link.href = href;
  link.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M13 8H3M7 4L3 8l4 4"/></svg><span></span>';
  link.querySelector('span').textContent = label;
  link.addEventListener('click', e => {
    let fromHere = false;
    // only a step back to the home page itself (keeps filter and scroll);
    // after another case study it goes home to the work section (Chloe, 4 Dec 2026)
    try {
      const ref = document.referrer && new URL(document.referrer);
      const refPage = ref && ref.pathname.split('/').pop();
      fromHere = ref && ref.origin === location.origin && (!refPage || refPage === 'index.html');
    } catch (err) {}
    // (not once other case studies were swapped in: a step back would land on one of them)
    if (fromHere && history.length > 1 && !(history.state && history.state.cs > 0)) { e.preventDefault(); history.back(); }
  });
  // On a case study, the back link leads a row of every visible case study,
  // so any of them is one click away (Chloe's pick A, 3 Dec 2026)
  const page = location.pathname.split('/').pop() || 'index.html';
  const hidden = ['blood-atlas.html', 'sud-infovis.html', 'ai-certification.html'];
  if (CASE_STUDIES.some(c => c.href === page) || hidden.includes(page)) {
    const row = document.createElement('nav');
    row.className = 'case-switch';
    row.setAttribute('aria-label', 'Case studies');
    row.appendChild(link);
    CASE_STUDIES.forEach(c => {
      const a = document.createElement('a');
      a.href = c.href;
      a.textContent = c.name;
      if (c.href === page) a.setAttribute('aria-current', 'page');
      // the next study slides in on this page; the bar and this row stay (Chloe's pick B, 8 Dec 2026)
      a.addEventListener('click', e => {
        if (e.button || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
        e.preventDefault();
        if (a.getAttribute('aria-current') !== 'page') swapCase(c.href);
      });
      row.appendChild(a);
    });
    // its own strip above the hero, so it can stay under the top bar the whole
    // way down the page (Chloe, 4 Dec 2026); inside the hero it would scroll away with it
    const hero = anchor.closest('section');
    if (hero && hero.parentNode === document.body) {
      const strip = document.createElement('div');
      strip.className = 'case-switch-bar';
      strip.appendChild(row);
      document.body.insertBefore(strip, hero);
      // its height, so jumps and #links land below it as well as the top bar
      const setH = () => document.documentElement.style.setProperty('--switch-h', strip.offsetHeight + 'px');
      setH(); addEventListener('resize', setH);
      const mark = () => strip.classList.toggle('is-stuck', strip.getBoundingClientRect().top <= parseFloat(getComputedStyle(strip).top) + 0.5);
      addEventListener('scroll', mark, { passive: true });
      mark();
      return;
    }
    anchor.parentNode.insertBefore(row, anchor);
    return;
  }
  anchor.parentNode.insertBefore(link, anchor);
}
/* The visible case studies, in the homepage's order (hidden ones are left out) */
const CASE_STUDIES = [
  { name: 'Ipsos Flow', href: 'ipsos-flow.html' },
  { name: 'PRISM', href: 'prism.html' },
  { name: 'Guidelines', href: 'guidelines.html' },
  { name: 'Heart study', href: 'heart-study.html' },
  { name: 'Waipo', href: 'waipo.html' },
];

/* ══════════════════════════════════
   SIDE NAVIGATION
   ids     — ordered array of section IDs matching .sn-item order
   darkIds — section IDs that have a dark background
══════════════════════════════════ */
/* The right-edge progress line: a hairline track, filled top to bottom by how far
   the page has been read, coloured through the sections' colours. */
/* One smooth gradient through the sections' colours (Chloe, 3 Dec 2026: no
   blocks or gaps), filled as you read. Every section owns an equal, unseen
   stretch of it however tall the section is, and the fill glides through that
   stretch as you read the section. Hovering a stretch brightens it and shows
   the section's name (display only); clicking scrolls there with the section's
   label and title at the top, under the bar. */
function initProgressLine(items) {
  if (document.querySelector('.scroll-line') || !items.length) return;
  const line = document.createElement('nav');
  line.className = 'scroll-line';
  line.setAttribute('aria-label', 'Sections');
  const [track, glow, fill, hits] = ['track', 'glow', 'fill', 'hits'].map(n => {
    const d = document.createElement('div'); d.className = 'scroll-line__' + n; return d;
  });
  const tip = document.createElement('span');
  tip.className = 'scroll-line__tip'; tip.setAttribute('aria-hidden', 'true');
  const segs = items.map(it => {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.setAttribute('aria-label', 'Go to ' + it.label);
    btn.addEventListener('mouseenter', () => show(it, btn));
    btn.addEventListener('focus', () => show(it, btn));
    btn.addEventListener('mouseleave', hide);
    btn.addEventListener('blur', hide);
    btn.addEventListener('click', () => {
      const target = it.el.querySelector('.sec-head') || it.el;
      const css = getComputedStyle(document.documentElement);
      const bar = (parseFloat(css.getPropertyValue('--bar-h')) || 64) + (parseFloat(css.getPropertyValue('--switch-h')) || 0);  // and the case-study switcher stuck under it
      scrollTo({ top: target.getBoundingClientRect().top + scrollY - bar - 24, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    });
    hits.appendChild(btn);
    return btn;
  });
  function show(it, btn) {
    glow.style.clipPath = `inset(${btn.offsetTop}px 0 ${hits.offsetHeight - btn.offsetTop - btn.offsetHeight}px 0)`;
    glow.classList.add('is-on');
    tip.textContent = it.label;
    tip.style.top = (btn.offsetTop + btn.offsetHeight / 2) + 'px';
    tip.classList.add('is-on');
  }
  function hide() { glow.classList.remove('is-on'); tip.classList.remove('is-on'); }
  line.append(track, glow, fill, hits, tip);
  document.body.appendChild(line);
  const root = document.documentElement;
  // equal stretches (the buttons share the height), each colour purest at the middle of its own
  const stops = items.map((it, i) => `${it.colour} ${((i + 0.5) / items.length * 100).toFixed(2)}%`);
  line.style.setProperty('--grad', `linear-gradient(${stops.length > 1 ? stops.join(', ') : items[0].colour + ', ' + items[0].colour})`);
  segs.forEach(btn => btn.style.flex = '1 1 0');
  const update = () => {
    // the reading point is a third down the window; over the last screenful it slides to the bottom,
    // so short closing sections fill smoothly too
    const left = Math.max(0, root.scrollHeight - innerHeight - scrollY);
    const y = innerHeight / 3 + innerHeight * 2 / 3 * Math.max(0, 1 - left / innerHeight);
    // a stretch lasts until the next listed section starts, so anything unlisted in between still moves the fill
    const boxes = items.map(it => it.el.getBoundingClientRect());
    let done = 0;
    boxes.forEach((r, i) => {
      const len = (i < boxes.length - 1 ? boxes[i + 1].top : r.bottom) - r.top;
      done += len > 0 ? Math.min(1, Math.max(0, (y - r.top) / len)) : +(y > r.top);
    });
    line.style.setProperty('--p', left < 2 ? 1 : (done / items.length).toFixed(4));
  };
  addEventListener('scroll', update, { passive: true });
  addEventListener('resize', update);
  addEventListener('load', update);
  update();
}

function initSidenav({ ids = [], darkIds = [] } = {}) {
  // No side nav (Chloe, 2 Dec 2026). In its place a thin line on the right edge
  // fills as you scroll, in the section colours the nav used; nothing to click.
  const nav = document.getElementById('sidenav');
  // Each nav item names a section (#id) and its colour; each gets a stretch of the line
  const items = nav ? [...nav.querySelectorAll('.sn-item')].map(a => {
    const el = document.getElementById((a.getAttribute('href') || '').slice(1));
    const num = el?.querySelector('.sec-num');
    const b = num?.querySelector('b')?.textContent.trim() || '';
    const name = num ? num.textContent.trim().slice(b.length).trim() : (a.querySelector('.sn-label')?.textContent.trim() || '');
    return { el, colour: getComputedStyle(a).getPropertyValue('--sn-color').trim(), label: b ? `${b} · ${name}` : name };
  }).filter(it => it.el && it.colour) : [];
  nav?.remove();
  if (items.length) initProgressLine(items);
  return;
  const snItems   = Array.from(document.querySelectorAll('.sn-item'));
  const snSects   = ids.map(id => document.getElementById(id)).filter(Boolean);
  const snNav     = document.getElementById('sidenav');
  const darkSects = darkIds.map(id => document.getElementById(id)).filter(Boolean);

  // ── Floating tooltip (single shared element, position:fixed) ──────────────
  const tip = document.createElement('div');
  tip.className = 'sn-tip';
  document.body.appendChild(tip);

  let tipTimeout;

  function showTip(item) {
    clearTimeout(tipTimeout);
    const label = item.querySelector('.sn-label');
    if (!label) return;
    tip.textContent = label.textContent;

    // Position vertically centred on the dot
    const dot  = item.querySelector('.sn-dot');
    const rect = (dot || item).getBoundingClientRect();
    const tipH = tip.offsetHeight || 22;
    tip.style.top = Math.round(rect.top + rect.height / 2 - tipH / 2) + 'px';

    // Dark-mode tint when sidenav is in dark mode
    tip.classList.toggle('sn-tip--dark', snNav ? snNav.classList.contains('sidenav--dark') : false);
    tip.classList.add('sn-tip--visible');
  }

  function hideTip() {
    tipTimeout = setTimeout(() => tip.classList.remove('sn-tip--visible'), 80);
  }

  snItems.forEach(item => {
    item.addEventListener('mouseenter', () => showTip(item));
    item.addEventListener('mouseleave', hideTip);
    item.addEventListener('focus',      () => showTip(item));
    item.addEventListener('blur',       hideTip);
  });

  // ── Active / filled state ─────────────────────────────────────────────────
  let prevActiveIdx = -1;
  const STAGGER = 350; // ms between each bar starting — less than duration so bars overlap

  function setActive(id) {
    const activeIdx = ids.indexOf(id);
    if (activeIdx === prevActiveIdx) return;

    const goingForward = activeIdx > prevActiveIdx;

    snItems.forEach((item, i) => {
      const willFill  = i <= activeIdx;
      const wasFilled = item.classList.contains('sn-filled');
      let delay = 0;

      if (goingForward && willFill && !wasFilled) {
        // Growing: bars grow in order from prevActiveIdx+1 upward
        delay = (i - (prevActiveIdx + 1)) * STAGGER;
      } else if (!goingForward && !willFill && wasFilled) {
        // Erasing: bars erase in reverse order from prevActiveIdx downward
        delay = (prevActiveIdx - i) * STAGGER;
      }

      item.style.setProperty('--sn-bar-delay', Math.max(0, delay) + 'ms');
      item.classList.toggle('sn-active', i === activeIdx);
      item.classList.toggle('sn-filled', willFill);
    });

    prevActiveIdx = activeIdx;
  }

  // Activate section when it occupies ≥30 % of the viewport
  const snObserver = new IntersectionObserver(entries => {
    entries.forEach(entry => {
      if (entry.isIntersecting) setActive(entry.target.id);
    });
  }, { threshold: 0.3 });
  snSects.forEach(s => snObserver.observe(s));

  // ── Dark-section mode ─────────────────────────────────────────────────────
  if (darkSects.length) {
    const darkObserver = new IntersectionObserver(() => {
      const mid = window.innerHeight / 2;
      const anyDark = darkSects.some(s => {
        const r = s.getBoundingClientRect();
        return r.top <= mid && r.bottom >= mid;
      });
      if (snNav) snNav.classList.toggle('sidenav--dark', anyDark);
    }, { threshold: 0, rootMargin: '-50% 0px -50% 0px' });
    darkSects.forEach(s => darkObserver.observe(s));
  }

  // Reveal after a short delay (lets page settle)
  setTimeout(() => { if (snNav) snNav.classList.add('ready'); }, 600);
}

/* ══════════════════════════════════
   FOOTER (the one footer, every lo-fi page: homepage, case studies, resume)
   "Get in touch", the email as a filled button, LinkedIn beside it, and a
   line with the copyright and place. It is also the homepage's contact
   section (id="contact", so the menu's Contact link and the side dots find it).
   Styles: bar.css. Edit here → all pages update.
══════════════════════════════════ */
function initSubFooter() {
  if (document.querySelector('footer.site-footer')) return;   // never two
  keep(buildSubFooter);
}
function buildSubFooter() {
  const footer = document.createElement('footer');
  footer.className = 'site-footer';
  footer.id = 'contact';
  footer.setAttribute('data-theme', 'dark');
  footer.innerHTML = `
    <div class="foot-inner">
      <div class="foot-actions">
        <a class="foot-btn foot-btn--fill" href="mailto:chloexy.ma@gmail.com">
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/></svg>
          <span>chloexy.ma@gmail.com</span>
        </a>
        <a class="foot-btn" href="https://www.linkedin.com/in/chloexyma" target="_blank" rel="noopener">
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M4.98 3.5a2.5 2.5 0 1 1 0 5 2.5 2.5 0 0 1 0-5zM3 9.5h4V21H3zM10 9.5h3.8v1.6h.06c.53-1 1.84-2 3.8-2 4 0 4.74 2.6 4.74 6V21h-4v-5.1c0-1.2 0-2.8-1.7-2.8s-2 1.3-2 2.7V21h-4z"/></svg>
          <span>LinkedIn</span><span aria-hidden="true">↗</span>
        </a>
      </div>
      <p class="foot-copy">&copy;2026 Chloe Ma &middot; Toronto, Canada &middot; Remote</p>
    </div>
  `;
  document.body.appendChild(footer);
}

/* ══════════════════════════════════
   30-SECOND READ
   A switch under the hero folds a case study to its skim layer: headlines,
   numbers and callouts. The choice carries across case studies.
══════════════════════════════════ */
function initSkim() {
  const hero = document.querySelector('#hero .container');
  if (!hero) return;
  const KEY = 'caseRead';
  const box = document.createElement('div');
  box.className = 'skim-switch reveal';
  box.setAttribute('role', 'group');
  box.setAttribute('aria-label', 'How much to read');
  box.innerHTML = '<span class="skim-switch__k">Read</span>' +
    '<button type="button" data-skim="1">30 seconds</button>' +
    '<button type="button" data-skim="0">The full story</button>';
  hero.appendChild(box);
  const set = on => {
    document.body.classList.toggle('skim', on);
    box.querySelectorAll('button').forEach(b => b.setAttribute('aria-pressed', String((b.dataset.skim === '1') === on)));
  };
  let start = false;
  try { start = localStorage.getItem(KEY) === '1'; } catch (e) {}
  set(start);
  box.addEventListener('click', e => {
    const b = e.target.closest('button');
    if (!b) return;
    const on = b.dataset.skim === '1';
    set(on);
    try { localStorage.setItem(KEY, on ? '1' : '0'); } catch (e) {}
  });
}

/* ══════════════════════════════════
   SLIDE SCROLL
   The scrolling half of "slide mode". Off on case studies for now (Chloe,
   3 Dec 2026): only the homepage, which passes { home: true }, snaps.
   One spin moves one section (Chloe, 3 Dec 2026: slower, so the Stack section
   isn't skipped). A mouse-wheel spin or a trackpad flick starts one glide of
   about 700 ms; whatever else it sends is ignored until the page has landed
   and the wheel has paused for a moment (or turns the other way). A section
   taller than the screen is paged through first, 85% of a screen a spin; one
   only a little taller (under 20% of a screen) is skipped through in one.
   Phones, touch screens and narrow windows keep normal scrolling; reduced
   motion jumps without the animation. Iframes and scrollable boxes keep their
   own scrolling. Every visible <section id> is a stop by default (pass a
   selector to choose others); the top of the page is always one.
══════════════════════════════════ */
function initSlideScroll(selector = 'section[id]', { duration = 700, home = false } = {}) {
  // Case studies keep ordinary scrolling, with the fast wheel, but the arrow
  // keys still step a section at a time (Chloe, 8 Dec 2026): up / left back,
  // down / right on, in the same eased glide, each section's content landing
  // 24px under the top bar and the case-study switcher.
  const keysOnly = !home;
  if (!keysOnly && !matchMedia('(min-width: 961px) and (pointer: fine)').matches) return;
  const root = document.documentElement;
  if (!keysOnly) root.classList.add('slide-scroll');
  // no bar when the page is framed inside hi-fi's case box
  const barH = () => document.body.classList.contains('has-bar') ? (parseFloat(getComputedStyle(root).getPropertyValue('--bar-h')) || 0) + (keysOnly ? parseFloat(getComputedStyle(root).getPropertyValue('--switch-h')) || 0 : 0) : 0;
  const view = () => innerHeight - barH();
  const stops = () => {
    const tops = Array.from(document.querySelectorAll(selector))
      .filter(el => el.offsetParent !== null && !(keysOnly && el.id === 'hero'))   // (the hero is the top of the page)
      .map(el => el.getBoundingClientRect().top + scrollY - barH() + (keysOnly ? Math.max(0, parseFloat(getComputedStyle(el).paddingTop) - 24) : 0))
      .map(Math.round);
    const max = root.scrollHeight - innerHeight;
    return [...new Set([0, ...tops.filter(t => t > 0 && t < max), max])].sort((a, b) => a - b);
  };
  const ease = t => t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;   // in and out: a calm start and landing
  let dest = null, token = 0;   // where the glide in progress is heading, and which glide is current

  // (a new call re-aims a glide in progress, from wherever it has got to)
  function glide(to) {
    to = Math.max(0, Math.min(root.scrollHeight - innerHeight, Math.round(to)));
    const from = scrollY, mine = ++token;
    if (Math.abs(to - from) < 2) { dest = null; return; }
    dest = to;
    const ms = prefersStill ? 0 : Math.min(duration, 400 + Math.abs(to - from) * 0.4), t0 = performance.now();
    (function step(now) {
      if (mine !== token) return;
      const p = ms ? Math.min(1, (now - t0) / ms) : 1;
      window.scrollTo({ top: from + (to - from) * ease(p), behavior: 'instant' });
      if (p < 1) requestAnimationFrame(step);
      else dest = null;
    })(t0);
  }

  // where one scroll in this direction should land (counting from where a
  // glide in progress is heading), or null to scroll normally
  function target(dir) {
    const s = stops(), v = view(), y = dest ?? scrollY;
    if (keysOnly) {   // straight to the next or last section, however tall
      const to = dir > 0 ? s.find(t => t > y + 2) : [...s].reverse().find(t => t < y - 2);
      return to === undefined ? null : to;
    }
    if (dir > 0) {
      const next = s.find(t => t > y + 2);
      if (next === undefined) return null;
      const hidden = next - (y + v);                       // how much of this section is still below the screen
      if (hidden <= v * 0.2) return next;                  // (a little more than a screen: not worth two scrolls)
      return y + Math.min(hidden, v * 0.85);               // a tall section: the next page of it
    }
    const here = [...s].reverse().find(t => t <= y + 2);
    if (here === undefined) return null;
    if (y > here + 2) return y - here <= v * 0.85 ? here : y - v * 0.85;   // inside a section: its top, or the page above
    const prev = [...s].reverse().find(t => t < here - 2);
    if (prev === undefined) return null;
    // the section above: its top when it's only a little taller than the screen, else its last page
    return here - v - prev < v * 0.2 ? prev : here - v;
  }

  function scrollsItself(el, dir) {
    for (; el && el !== document.body; el = el.parentElement) {
      const oy = getComputedStyle(el).overflowY;
      if ((oy === 'auto' || oy === 'scroll') && el.scrollHeight > el.clientHeight + 1) {
        if (dir > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0) return true;
      }
    }
    return false;
  }

  // A mouse wheel sends whole notches (100 or 120 a click); a trackpad sends a
  // stream of small, uneven pushes that fades out. Either way, one spin is one
  // move: more of the same spin is swallowed while the page glides, and after
  // it lands until the wheel has been quiet for PAUSE ms.
  const PAUSE = 200;
  let lastWheel = 0, lastAbs = 0, spin = 0;   // spin: the direction of the spin already acted on
  const isNotch = e => e.deltaMode === 1 || (e.deltaMode === 0 && Number.isInteger(e.deltaY) && Math.abs(e.deltaY) >= 100 && (Math.abs(e.deltaY) % 100 === 0 || Math.abs(e.deltaY) % 120 === 0));

  function onWheel(e) {
    if (e.defaultPrevented || e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
    const dir = Math.sign(e.deltaY);
    if (!dir || scrollsItself(e.target, dir)) return;
    const now = performance.now(), gap = now - lastWheel, abs = Math.abs(e.deltaY), before = lastAbs;
    lastWheel = now; lastAbs = abs;
    if (spin === dir && (dest !== null || gap < PAUSE)) {
      // (a trackpad pushed again while the last flick's momentum is still fading
      // jumps back up: after landing, that is a new flick)
      if (isNotch(e) || dest !== null || abs <= before * 1.5 + 8) { e.preventDefault(); return; }
    }
    spin = 0;
    // (slow, gentle trackpad scrolling, under 4 a push, scrolls as it likes)
    if (!isNotch(e) && abs < 4) return;
    const to = target(dir);
    if (to === null) return;
    e.preventDefault();
    spin = dir;
    glide(to);
  }
  if (!keysOnly) addEventListener('wheel', onWheel, { passive: false });

  // A wheel over an embed goes to the embed, so same-site embeds hand on the
  // scrolls they don't use themselves (the timeline, the workflow map)
  function watchFrame(f) {
    try {
      const w = f.contentWindow, d = f.contentDocument;
      if (!w || !d || w.__slideScroll) return;
      w.__slideScroll = true;
      w.addEventListener('wheel', e => {
        const se = d.scrollingElement || d.documentElement, dir = Math.sign(e.deltaY);
        const frameScrolls = dir > 0 ? se.scrollTop + w.innerHeight < se.scrollHeight - 1 : se.scrollTop > 0;
        if (frameScrolls && getComputedStyle(d.body).overflowY !== 'hidden' && f.getAttribute('scrolling') !== 'no') return;
        onWheel(e);
      }, { passive: false });
    } catch (err) { /* another site's embed: leave it alone */ }
  }
  if (!keysOnly) document.querySelectorAll('iframe').forEach(f => { watchFrame(f); f.addEventListener('load', () => watchFrame(f)); });

  // (a page's own use of a key, like Waipo's comic pages, calls preventDefault first)
  addEventListener('keydown', e => {
    if (e.defaultPrevented || e.altKey || e.ctrlKey || e.metaKey || root.classList.contains('zoom-open')) return;
    if (e.target.closest('input, textarea, select, [contenteditable], [role="tablist"], [role="slider"]')) return;
    const keys = keysOnly ? { ArrowDown: 1, ArrowRight: 1, ArrowUp: -1, ArrowLeft: -1 }
                          : { ArrowDown: 1, ArrowRight: 1, PageDown: 1, ' ': e.shiftKey ? -1 : 1, ArrowUp: -1, ArrowLeft: -1, PageUp: -1 };
    const dir = keys[e.key];
    if (!dir) return;
    if (dest !== null) { e.preventDefault(); return; }   // (a held key moves on only once the page has landed)
    const to = target(dir);
    if (to === null) return;
    e.preventDefault();
    glide(to);
  });

  // in-page links use the same eased move
  if (!keysOnly) document.addEventListener('click', e => {
    const a = e.target.closest('a[href^="#"]');
    const el = a && a.getAttribute('href').length > 1 && document.getElementById(a.getAttribute('href').slice(1));
    if (!el) return;
    e.preventDefault();
    glide(el.getBoundingClientRect().top + scrollY - barH());
    history.replaceState(null, '', a.getAttribute('href'));
  });
}

/* ══════════════════════════════════
   FAST WHEEL
   Pages without slides (the resume, the design system, the deck) scroll
   about two and a half times as far for each mouse-wheel notch, eased, so
   long pages take fewer scrolls. Trackpads, touch screens, phones, reduced
   motion, zoom, iframes and scrollable boxes keep their normal scrolling.
   Runs from initBar, and stands down on pages that have slide scroll.
══════════════════════════════════ */
function initFastWheel() {
  if (prefersStill || !matchMedia('(min-width: 961px) and (pointer: fine)').matches) return;
  const root = document.documentElement;
  if (root.classList.contains('slide-scroll')) return;
  const BOOST = 2.5;
  let goal = null, token = 0;
  const scrollsItself = (el, dir) => {
    for (; el && el !== document.body; el = el.parentElement) {
      const oy = getComputedStyle(el).overflowY;
      if ((oy === 'auto' || oy === 'scroll') && el.scrollHeight > el.clientHeight + 1) {
        if (dir > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0) return true;
      }
    }
    return false;
  };
  addEventListener('wheel', e => {
    if (root.classList.contains('slide-scroll') || e.defaultPrevented || e.ctrlKey || Math.abs(e.deltaY) < Math.abs(e.deltaX)) return;
    const abs = Math.abs(e.deltaY);
    // only a mouse wheel (whole notches): a trackpad is quick enough already
    if (!(e.deltaMode === 0 && Number.isInteger(e.deltaY) && abs >= 100 && (abs % 100 === 0 || abs % 120 === 0))) return;
    const dir = Math.sign(e.deltaY);
    if (scrollsItself(e.target, dir)) return;
    const max = root.scrollHeight - innerHeight;
    const from = scrollY, to = Math.max(0, Math.min(max, (goal ?? from) + e.deltaY * BOOST));
    if (to === from || (goal === null && ((dir > 0 && from >= max) || (dir < 0 && from <= 0)))) return;
    e.preventDefault();
    goal = to;
    const mine = ++token, t0 = performance.now(), ms = 260;
    (function step(now) {
      if (mine !== token) return;
      const p = Math.min(1, (now - t0) / ms);
      window.scrollTo({ top: from + (goal - from) * (1 - Math.pow(1 - p, 3)), behavior: 'instant' });
      if (p < 1) requestAnimationFrame(step); else goal = null;
    })(t0);
  }, { passive: false });
}

/* ══════════════════════════════════
   REVEAL ON SCROLL
══════════════════════════════════ */
function initReveal() {
  const els = document.querySelectorAll('.reveal');
  // With Motion: a spring rise, staggered when several arrive together.
  // reveal-d1/d2/d3 still add their extra delay.
  if (motion) {
    document.documentElement.classList.add('has-motion');
    const extra = el => el.classList.contains('reveal-d3') ? 0.32 : el.classList.contains('reveal-d2') ? 0.2 : el.classList.contains('reveal-d1') ? 0.1 : 0;
    let batch = 0, batchTimer = null;
    motion.inView(els, entry => {
      const el = entry.target || entry;
      const order = batch++;
      clearTimeout(batchTimer);
      batchTimer = setTimeout(() => { batch = 0; }, 60);
      motion.animate(el, { opacity: [0, 1], y: [32, 0] },
        { type: 'spring', bounce: 0.18, duration: 0.9, delay: extra(el) + Math.min(order, 6) * 0.06 })
        .then(() => el.classList.add('in'));
    }, { amount: 0.1, margin: '0px 0px -6% 0px' });
    return;
  }
  const io = new IntersectionObserver(entries => {
    entries.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    });
  }, { threshold: 0.1, rootMargin: '0px 0px -6% 0px' });
  els.forEach(el => io.observe(el));
}

/* ══════════════════════════════════
   NO ORPHANS
   Glues each block's last two words with a non-breaking space, so a
   paragraph never ends on one word alone. Backs up text-wrap: pretty in
   shared.css, which some browsers skip. Runs on every page with this file.
══════════════════════════════════ */
function noOrphans(root = document) {
  root.querySelectorAll('p, li, dd, figcaption, blockquote, .stat-lbl, .o-lbl').forEach(el => {
    if (el.dataset.orphans || el.querySelector('p, li, br')) return;
    el.dataset.orphans = '1';
    const walk = document.createTreeWalker(el, NodeFilter.SHOW_TEXT);
    const nodes = []; for (let n; (n = walk.nextNode());) nodes.push(n);
    // find the space before the last word, even when the word sits in a <b> or <a>
    let inWord = false;
    for (let i = nodes.length - 1; i >= 0; i--) {
      const t = inWord ? nodes[i].data : nodes[i].data.replace(/\s+$/, '');
      if (!/\S/.test(t) && !inWord) continue;
      const m = /\s+(?=\S*$)/.exec(t);
      if (m) { nodes[i].data = t.slice(0, m.index) + ' ' + nodes[i].data.slice(m.index + m[0].length); return; }
      inWord = true;
    }
  });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => noOrphans());
else noOrphans();

/* ══════════════════════════════════
   CLICK TO EXPAND (Chloe, 2 Dec 2026)
   Every screenshot in a case study opens full size over the page; Esc or a
   click outside the picture closes it. Pictures that are links, hero art,
   up-next cards, the prototype poster and anything marked data-no-zoom are
   left alone, and a page with its own viewer (Waipo's #lb-img) keeps it.
══════════════════════════════════ */
function markZoomable() {
  if (document.getElementById('lb-img')) return;
  const can = img => img.closest('section') && !img.closest('a, #hero, #upnext, .proto__frame, [data-no-zoom], footer');
  document.querySelectorAll('section img').forEach(img => { if (can(img)) img.classList.add('zoomable'); });
}
let zoomReady = false;
function initZoom() {
  if (document.getElementById('lb-img') || zoomReady) return;
  zoomReady = true;
  markZoomable();
  let box = null, back = null;
  const close = () => {
    if (!box) return;
    box.remove(); box = null;
    document.documentElement.classList.remove('zoom-open');
    if (back) back.focus({ preventScroll: true });
  };
  document.addEventListener('click', e => {
    const img = e.target.closest && e.target.closest('img.zoomable');
    if (!img || box || img.getBoundingClientRect().width < 120) return;
    back = img;
    box = document.createElement('div');
    box.className = 'zoom';
    box.setAttribute('role', 'dialog');
    box.setAttribute('aria-modal', 'true');
    box.setAttribute('aria-label', (img.alt || 'Picture') + '. Press Escape or click outside to close.');
    box.tabIndex = -1;
    const big = document.createElement('img');
    big.src = img.currentSrc || img.src;
    big.alt = img.alt || '';
    box.appendChild(big);
    box.addEventListener('click', ev => { if (ev.target !== big) close(); });
    document.body.appendChild(box);
    document.documentElement.classList.add('zoom-open');
    box.focus({ preventScroll: true });
  });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') close(); });
}
if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', () => keep(initZoom));
else keep(initZoom);

/* ══════════════════════════════════
   CASE STUDY SWITCH (Chloe's pick B, 8 Dec 2026)
   Picking another study in the switcher keeps the page: the top bar and the
   switcher stay put, and only what differs comes in. The next study is
   fetched (on the live site it is decrypted with the password already given
   this visit), its hero and sections slide in from the side of its tab, its
   page styles replace the last one's and its own script runs in its own
   scope. The address bar follows, so Back and Forward step through studies.
   Anything unexpected (no saved password, an old browser, a failed fetch)
   falls back to an ordinary page load.
══════════════════════════════════ */
const caseFile = href => new URL(href, location.href).pathname.split('/').pop() || 'index.html';
const hexBytes = hex => { const b = new Uint8Array(hex.length / 2); for (let i = 0; i < hex.length; i += 2) b[i / 2] = parseInt(hex.slice(i, i + 2), 16); return b; };
async function loadCasePage(href) {
  const res = await fetch(href, { credentials: 'same-origin' });
  if (!res.ok) throw new Error('fetch ' + res.status);
  const text = await res.text();
  const m = text.match(/staticryptConfig\s*=\s*(\{[^\n]*?\})\s*[;,\n]/);
  if (!m) return text;                                   // not encrypted (a local preview)
  const signed = JSON.parse(m[1]).staticryptEncryptedMsgUniqueVariableName;
  const pass = localStorage.getItem('staticrypt_passphrase');
  if (!signed || !pass) throw new Error('locked');
  const subtle = crypto.subtle, msg = signed.slice(64);
  const mac = await subtle.importKey('raw', hexBytes(pass), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const sig = [...new Uint8Array(await subtle.sign('HMAC', mac, new TextEncoder().encode(msg)))].map(b => b.toString(16).padStart(2, '0')).join('');
  if (sig !== signed.slice(0, 64)) throw new Error('wrong key');
  const key = await subtle.importKey('raw', hexBytes(pass), 'AES-CBC', false, ['decrypt']);
  const out = await subtle.decrypt({ name: 'AES-CBC', iv: hexBytes(msg.slice(0, 32)) }, key, hexBytes(msg.slice(32)));
  return new TextDecoder().decode(out);
}
let caseSwapping = false;
async function swapCase(href, { push = true } = {}) {
  if (caseSwapping) return;
  caseSwapping = true;
  const to = caseFile(href), from = caseFile(location.href);
  let doc;
  try {
    doc = new DOMParser().parseFromString(await loadCasePage(href), 'text/html');
    if (!doc.getElementById('hero')) throw new Error('not a case study');
  } catch (err) { location.href = href; return; }
  const order = f => CASE_STUDIES.findIndex(c => c.href === f);
  const back = order(to) < order(from);
  const root = document.documentElement;
  const strip = document.querySelector('.case-switch-bar');
  const barH = () => parseFloat(getComputedStyle(root).getPropertyValue('--bar-h')) || 0;
  // where the switcher just sticks: keep it right where it is if it was stuck
  const stuckAt = () => { strip.style.position = 'static'; const y = strip.getBoundingClientRect().top + scrollY - barH(); strip.style.position = ''; return y; };
  const wasY = scrollY, wasStuck = wasY >= stuckAt() - 1;
  const update = () => {
    pageScope.ac.abort();
    pageScope.ac = new AbortController();
    document.title = doc.title;
    const desc = doc.querySelector('meta[name="description"]');
    if (desc) document.querySelector('meta[name="description"]')?.setAttribute('content', desc.content);
    document.head.querySelectorAll('style').forEach(s => s.remove());
    doc.head.querySelectorAll('style').forEach(s => document.head.appendChild(document.importNode(s, true)));
    const have = new Set([...document.head.querySelectorAll('link[rel="stylesheet"]')].map(l => l.href));
    doc.head.querySelectorAll('link[rel="stylesheet"]').forEach(l => { const n = document.importNode(l, true); if (!have.has(n.href)) document.head.appendChild(n); });
    const bar = document.querySelector('header.site-bar'), foot = document.querySelector('footer.site-footer');
    const stay = new Set([bar, strip, foot].filter(Boolean));
    [...document.body.children].forEach(el => { if (!stay.has(el)) el.remove(); });
    document.body.className = doc.body.className;
    if (bar) document.body.classList.add('has-bar');
    // the new page in its own order: what came before its hero goes above the switcher
    let before = true;
    [...doc.body.childNodes].forEach(n => {
      if (n.nodeName === 'SCRIPT') return;
      if (n.nodeType === 1 && n.id === 'hero') before = false;
      document.body.insertBefore(document.importNode(n, true), before ? strip : foot);
    });
    if (push) history.pushState({ cs: ((history.state && history.state.cs) || 0) + 1 }, '', to);
    // its own script, scoped so its names can't clash with the last page's
    doc.body.querySelectorAll('script:not([src])').forEach(s => { try { new Function(s.textContent)(); } catch (err) { console.error(err); } });
    markZoomable(); keep(initZoom); noOrphans();
    root.style.scrollBehavior = 'auto';
    scrollTo(0, wasStuck ? stuckAt() : Math.min(wasY, stuckAt()));
    root.style.scrollBehavior = '';
  };
  const done = () => { root.classList.remove('case-swap', 'case-swap--back'); caseSwapping = false; };
  if (document.startViewTransition && !prefersStill) {
    root.classList.add('case-swap');
    root.classList.toggle('case-swap--back', back);
    const vt = document.startViewTransition(update);
    vt.finished.then(done, done);
  } else { update(); done(); }
}
// Back and Forward between swapped studies swap again; anything else loads normally
keep(() => {
  if (CASE_STUDIES.some(c => c.href === caseFile(location.href)) && !(history.state && 'cs' in history.state)) {
    try { history.replaceState({ ...(history.state || {}), cs: 0 }, ''); } catch (e) {}
  }
  addEventListener('popstate', e => {
    if (!(e.state && 'cs' in e.state) || !document.querySelector('.case-switch-bar')) return;
    if (CASE_STUDIES.some(c => c.href === caseFile(location.href))) swapCase(location.href, { push: false });
    else location.reload();
  });
});
