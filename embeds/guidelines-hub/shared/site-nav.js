/* ══════════════════════════════════════════════════════════════
   site-nav.js — shared top navigation
   ──────────────────────────────────────────────────────────────
   Single source of truth for the Guideline Library top nav across
   every prototype. Any update here propagates to every page that
   loads this script.

   Usage on a page:
     <div data-site-nav></div>
     <script src="<path>/shared/site-nav.js"></script>

   The mount point is auto-detected on DOMContentLoaded. The script
   injects: (a) a <style> block with nav CSS, (b) the nav HTML, and
   (c) wires the Resources dropdown (click to open, outside-click +
   Escape to close).

   Design system tokens (--teal, --cream, --n900, --serif, …) are
   expected to be defined on each host page's :root.
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  /* Derive base path from the script's own URL so the "Guidelines"
     dropdown link always points to the canonical guidelines-browse
     page regardless of which prototype loaded the script.
     Script lives at <root>/shared/site-nav.js → base is <root>/. */
  function getBasePath() {
    var script = document.currentScript
      || document.querySelector('script[src*="site-nav.js"]');
    if (!script) return '';
    var src = script.getAttribute('src') || '';
    return src.replace(/shared\/site-nav\.js.*$/, '');
  }
  var BASE = getBasePath();
  var GUIDELINES_HREF = BASE + 'prototypes/guidelines-browse/index.html';

  var CSS = [
    /* Placeholder is display:contents so the injected <nav> participates
       directly in the host page's layout. Otherwise the placeholder
       becomes a 64px-tall containing block and the sticky nav unsticks
       (its containing block scrolls past) almost immediately. */
    '[data-site-nav]{display:contents}',
    '.lp-nav{background:var(--white);border-bottom:1px solid var(--cream-200);padding:0 clamp(18px,2.6vw,32px);height:64px;display:grid;grid-template-columns:auto 1fr auto;align-items:center;gap:0;position:sticky;top:0;z-index:50}',
    '.lp-nav .nav-logo{display:flex;align-items:center;gap:8px;text-decoration:none;flex-shrink:0}',
    '.lp-nav .nav-logo svg{display:block}',
    '.lp-nav .nav-logo-text{font-family:var(--serif);font-size:20px;font-weight:600;color:var(--n900);letter-spacing:-.01em}',
    '.lp-nav .nav-main-links{display:flex;align-items:center;justify-content:center;gap:28px}',
    '.lp-nav .nav-link{font-size:16px;color:var(--n800);text-decoration:none;font-weight:600;display:flex;align-items:center;gap:4px;padding:12px 20px;border-radius:8px;transition:background .12s,color .12s}',
    '.lp-nav .nav-link:hover{background:var(--n50);color:var(--n900)}',
    '.lp-nav .nav-link.active{color:var(--teal)}',
    '.lp-nav .nav-item{position:relative}',
    '.lp-nav .nav-link.is-open .nav-chev{transform:rotate(180deg)}',
    '.lp-nav .nav-chev{transition:transform .15s ease}',
    '.lp-nav .nav-dropdown{position:absolute;top:calc(100% + 6px);left:0;min-width:240px;background:var(--white);border:1px solid var(--border-secondary);border-radius:16px;box-shadow:0 12px 32px rgba(8,50,72,0.12);padding:8px;z-index:60;opacity:0;transform:translateY(-4px);pointer-events:none;transition:opacity .15s ease,transform .15s ease}',
    '.lp-nav .nav-dropdown.open{opacity:1;transform:translateY(0);pointer-events:auto}',
    '.lp-nav .nav-dropdown-item{display:flex;align-items:center;gap:10px;padding:10px 14px;font-family:var(--sans);font-size:14px;font-weight:600;color:var(--n900);text-decoration:none;border-radius:8px;transition:background .12s,color .12s}',
    '.lp-nav .nav-dropdown-item:hover,.lp-nav .nav-dropdown-item:focus-visible{background:var(--cream-200);color:var(--navy);outline:none}',
    '.lp-nav .nav-ctas{display:flex;align-items:center;gap:12px;flex-shrink:0}',
    '.lp-nav .nav-login{font-size:14px;font-weight:600;color:var(--n800);text-decoration:none;padding:10px 20px;border-radius:6px;transition:background .12s}',
    '.lp-nav .nav-login:hover{background:var(--n50)}',
    '.lp-nav .nav-cta{background:var(--teal);color:var(--white);padding:10px 20px;border-radius:6px;font-size:14px;font-weight:600;text-decoration:none;transition:background .12s}',
    '.lp-nav .nav-cta:hover{background:var(--teal-hov)}',
    '.lp-nav .nav-hamburger{display:none;flex-direction:column;gap:4px;cursor:pointer;padding:4px}',
    '.lp-nav .nav-hamburger span{display:block;width:20px;height:2px;background:var(--n700);border-radius:2px}',
    '@media (max-width:768px){',
    '  .lp-nav{grid-template-columns:1fr auto;height:56px;padding:0 20px}',
    '  .lp-nav .nav-main-links{display:none}',
    '  .lp-nav .nav-ctas{display:none}',
    '  .lp-nav .nav-hamburger{display:flex;justify-self:end;margin-left:auto}',
    '}'
  ].join('');

  var LOGO_SVG = '<svg width="23" height="24" viewBox="0 0 37 39" fill="none" xmlns="http://www.w3.org/2000/svg"><circle cx="18.5" cy="19.5" r="14" fill="none" stroke="#006778" stroke-width="6"/></svg>';

  var CHEV_SVG = '<svg class="nav-chev" width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2"><path d="M6 9l6 6 6-6"/></svg>';

  function buildHTML(activeKey) {
    var isResourcesActive = activeKey === 'resources';
    return ''
      + '<nav class="lp-nav" aria-label="Main navigation">'
      +   '<a href="' + BASE + 'landing-page-concept.html" class="nav-logo" aria-label="Guideline Library home">'
      +     LOGO_SVG
      +     '<span class="nav-logo-text">Guideline Library</span>'
      +   '</a>'
      +   '<div class="nav-main-links">'
      +     '<div class="nav-item" data-nav-resources>'
      +       '<a href="#" class="nav-link' + (isResourcesActive ? ' active' : '') + '" data-nav-resources-trigger aria-haspopup="menu" aria-expanded="false">'
      +         'Resources' + CHEV_SVG
      +       '</a>'
      +       '<div class="nav-dropdown" data-nav-resources-menu role="menu" aria-label="Resources">'
      +         '<a href="' + GUIDELINES_HREF + '" class="nav-dropdown-item" role="menuitem">Guidelines</a>'
      +         '<a href="#" class="nav-dropdown-item" role="menuitem">Quizzes &amp; CME</a>'
      +         '<a href="#" class="nav-dropdown-item" role="menuitem">Calculators</a>'
      +         '<a href="#" class="nav-dropdown-item" role="menuitem">Medications</a>'
      +         '<a href="#" class="nav-dropdown-item" role="menuitem">USPSTF</a>'
      +         '<a href="#" class="nav-dropdown-item" role="menuitem">PubMed</a>'
      +         '<a href="#" class="nav-dropdown-item" role="menuitem">Clinical Trials</a>'
      +       '</div>'
      +     '</div>'
      +     '<a href="#" class="nav-link' + (activeKey === 'insights' ? ' active' : '') + '">InSights</a>'
      +     '<a href="#" class="nav-link' + (activeKey === 'solutions' ? ' active' : '') + '">Solutions</a>'
      +   '</div>'
      +   '<div class="nav-ctas">'
      +     '<a href="#" class="nav-login" id="nav-login-btn">Log In</a>'
      /* signup-trigger + data-signup-step="2" — clicks are wired in
         shared/site-auth.js, which is auto-loaded below. */
      +     '<a href="#" class="nav-cta signup-trigger" data-signup-step="2">Create Account</a>'
      +   '</div>'
      +   '<div class="nav-hamburger" aria-label="Menu"><span></span><span></span><span></span></div>'
      + '</nav>';
  }

  function injectStyle() {
    if (document.getElementById('site-nav-style')) return;
    var style = document.createElement('style');
    style.id = 'site-nav-style';
    style.textContent = CSS;
    /* Insert at the END of <head> so host-page styles still win on shared
       selectors like .nav-link / .nav-logo (specificity tie → later wins). */
    document.head.appendChild(style);
  }

  function wireDropdown(root) {
    var item = root.querySelector('[data-nav-resources]');
    if (!item) return;
    var trigger = item.querySelector('[data-nav-resources-trigger]');
    var menu = item.querySelector('[data-nav-resources-menu]');
    if (!trigger || !menu) return;

    function open() {
      menu.classList.add('open');
      trigger.classList.add('is-open');
      trigger.setAttribute('aria-expanded', 'true');
    }
    function close() {
      menu.classList.remove('open');
      trigger.classList.remove('is-open');
      trigger.setAttribute('aria-expanded', 'false');
    }
    function toggle() {
      if (menu.classList.contains('open')) close(); else open();
    }

    trigger.addEventListener('click', function (e) {
      e.preventDefault();
      toggle();
    });
    document.addEventListener('click', function (e) {
      if (!item.contains(e.target)) close();
    });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && menu.classList.contains('open')) {
        close();
        trigger.focus();
      }
    });
  }

  function mountAll() {
    injectStyle();
    /* Idempotent: skip placeholders we've already filled so re-calling
       mountAll() (e.g. once during HTML parse, again on DOMContentLoaded)
       doesn't double-wire dropdown listeners. */
    var hosts = document.querySelectorAll('[data-site-nav]:not([data-site-nav-mounted])');
    hosts.forEach(function (host) {
      var activeKey = host.getAttribute('data-active') || '';
      host.innerHTML = buildHTML(activeKey);
      host.setAttribute('data-site-nav-mounted', 'true');
      wireDropdown(host);
    });
  }

  /* Mount immediately when the script runs — if the placeholder div is
     already in the DOM (script tag placed AFTER it), the nav is live by
     the time any subsequent inline script executes, so existing bindings
     like document.querySelectorAll('.signup-trigger') / '.nav-login'
     find the freshly-injected buttons. */
  mountAll();
  /* Also run on DOMContentLoaded for placeholders added later in the
     document, or for pages that include the script in <head>. */
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountAll);
  }

  /* Expose for manual remount if a host page swaps content later. */
  window.SiteNav = { mount: mountAll };

  /* ── Pull in shared login + signup modals so every prototype that
     mounts the nav also gets the Log In / Create Account modals.
     site-auth.js is idempotent (bails if #login-panel already exists,
     i.e. on landing-page-concept.html). ── */
  (function loadAuthScript() {
    if (document.getElementById('site-nav-auth-loader')) return;
    var existing = document.querySelector('script[src*="site-auth.js"]');
    if (existing) return;
    var s = document.createElement('script');
    s.id = 'site-nav-auth-loader';
    s.src = BASE + 'shared/site-auth.js';
    s.defer = true;
    document.head.appendChild(s);
  })();
})();
