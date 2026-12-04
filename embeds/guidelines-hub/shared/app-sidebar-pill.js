/* ══════════════════════════════════════════════════════════════
   app-sidebar-pill.js — sliding hover indicator for the
   authenticated app sidebar
   ──────────────────────────────────────────────────────────────
   Adds a single absolutely-positioned "pill" inside .sidebar-content
   that animates between rows on hover. The pill renders the hover
   highlight; the rows themselves keep their plain `:hover { background }`
   rule as a no-JS fallback (overridden to transparent once the pill
   mounts so the two don't both flash at the same time).

   Why a single moving pill instead of independent per-row hover?
   Per-row transitions read as "this fades out, that fades in" — two
   independent animations. A single pill that slides between bounds
   reads as one continuous motion, which is the feel the user asked for.

   Mounts automatically on every page that includes:
     <script src="<path>/shared/app-sidebar-pill.js" defer></script>

   Idempotent: only mounts once per .sidebar-content element. Respects
   prefers-reduced-motion (no slide, just snaps).
   ══════════════════════════════════════════════════════════════ */
(function () {
  'use strict';

  var STYLE_ID = 'app-sidebar-pill-style';
  var CSS = [
    /* Stacking context for the absolutely-positioned pill. */
    '.sidebar-content{position:relative}',
    /* The pill itself — sits behind the rows, slides between bounds. */
    '.sidebar-hover-pill{position:absolute;top:0;left:0;width:0;height:0;background:var(--ghost-bg-hover,#f2efe9);border-radius:var(--r-4,4px);pointer-events:none;z-index:0;opacity:0;transform:translate3d(0,0,0);transition:transform .26s cubic-bezier(.4,0,.2,1),width .26s cubic-bezier(.4,0,.2,1),height .26s cubic-bezier(.4,0,.2,1),opacity .18s ease;will-change:transform,width,height}',
    '.sidebar-hover-pill.is-visible{opacity:1}',
    /* Rows + new-chat link sit on top of the pill so their text reads
       through. Suppress their own hover background — the pill renders
       it now — but keep .active backgrounds so the current-page chip
       still shows even when the cursor wanders off the sidebar. */
    '.sidebar-content .nav-row,.sidebar-content .new-chat{position:relative;z-index:1}',
    '.sidebar-content .nav-row:hover,.sidebar-content .new-chat:hover{background:transparent}',
    /* Reduced motion — skip the slide entirely. */
    '@media (prefers-reduced-motion: reduce){.sidebar-hover-pill{transition:opacity .12s ease}}'
  ].join('');

  function injectStyle() {
    if (document.getElementById(STYLE_ID)) return;
    var style = document.createElement('style');
    style.id = STYLE_ID;
    style.textContent = CSS;
    document.head.appendChild(style);
  }

  function mount(host) {
    if (!host || host.getAttribute('data-pill-mounted')) return;
    host.setAttribute('data-pill-mounted', 'true');

    var pill = document.createElement('div');
    pill.className = 'sidebar-hover-pill';
    pill.setAttribute('aria-hidden', 'true');
    /* Insert as first child so it stays behind everything else. */
    host.insertBefore(pill, host.firstChild);

    var prefersReduced = window.matchMedia
      && window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    var ROW_SELECTOR = '.nav-row, .new-chat';
    var lastRow = null;

    function position(row, snap) {
      var hostRect = host.getBoundingClientRect();
      var rect = row.getBoundingClientRect();
      var left   = Math.round(rect.left - hostRect.left);
      var top    = Math.round(rect.top  - hostRect.top + host.scrollTop);
      var width  = Math.round(rect.width);
      var height = Math.round(rect.height);

      if (snap || prefersReduced) {
        /* First placement of the hover — disable the slide so the pill
           doesn't shoot in from (0,0). Restore after a forced reflow. */
        var prev = pill.style.transition;
        pill.style.transition = 'none';
        pill.style.transform = 'translate3d(' + left + 'px,' + top + 'px,0)';
        pill.style.width = width + 'px';
        pill.style.height = height + 'px';
        /* eslint-disable-next-line no-unused-expressions */
        pill.offsetWidth;
        pill.style.transition = prev;
      } else {
        pill.style.transform = 'translate3d(' + left + 'px,' + top + 'px,0)';
        pill.style.width = width + 'px';
        pill.style.height = height + 'px';
      }
      pill.classList.add('is-visible');
    }
    function hide() {
      pill.classList.remove('is-visible');
      lastRow = null;
    }

    /* Delegated mouseover so we don't have to reattach when rows are
       re-rendered (e.g. when chat.html updates the greeting). */
    host.addEventListener('mouseover', function (e) {
      var row = e.target && e.target.closest(ROW_SELECTOR);
      if (!row || !host.contains(row)) return;
      if (row === lastRow) return;
      /* Snap for the very first hover after entering the sidebar so the
         pill doesn't appear to glide from off-canvas. Subsequent moves
         use the smooth transition. */
      position(row, !lastRow);
      lastRow = row;
    });
    /* Hide on leaving the whole sidebar pane. mouseleave (not mouseout)
       so child mouseouts inside the sidebar don't keep clearing it. */
    host.addEventListener('mouseleave', hide);

    /* Re-snap on resize/scroll within the sidebar so the pill keeps up
       with row position when widths change (fonts loading, etc.). */
    function refresh() { if (lastRow) position(lastRow, true); }
    window.addEventListener('resize', refresh);
    host.addEventListener('scroll', refresh, { passive: true });
    if (document.fonts && document.fonts.ready && document.fonts.ready.then) {
      document.fonts.ready.then(refresh);
    }
  }

  function mountAll() {
    injectStyle();
    var hosts = document.querySelectorAll('.sidebar-content');
    Array.prototype.forEach.call(hosts, mount);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', mountAll);
  } else {
    mountAll();
  }
  window.AppSidebarPill = { mount: mountAll };
})();
