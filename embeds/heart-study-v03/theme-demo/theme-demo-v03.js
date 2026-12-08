/* ==========================================================================
   Theme demo (local only): beside the prototype phone, a second phone shows
   the same screen in the Heart Study PMA+BYOD theme (study-theme.css, scoped
   to .pr). For every concept, Setup to Wrap-up.

   The twin mirrors the real phone: every change to #pt-phone is copied
   across, and a tap on the twin is passed to the same element on the real
   phone, so journey.js runs it. Each phone scrolls on its own.
   ========================================================================== */
(function () {
  var phone = document.getElementById('pt-phone');
  if (!phone) return;
  var stage = phone.parentNode;
  /* v03 (22.OCT.2026): no logos in the prototype; the app reads as Heart Study by
     name, not by an OCORO or brand mark */
  window.prLogos = { p: 'study-wordmark.svg', w: 'study-wordmark-w.svg', nt: false, off: true, tbarAll: true };

  /* v03 (forked 19.OCT.2026): one app, so every moment of the stream gets a
     twin; the eyebrow still keys the redraw */
  var eyebrow = document.getElementById('pt-eyebrow');
  var wanted = function () { return document.getElementById('pt').open &&
    /* a map step is a diagram, not a screen: nothing to theme */
    !document.getElementById('pt').classList.contains('is-map'); };

  var labB = document.createElement('p');
  labB.className = 'td-lab td-lab--b';
  labB.innerHTML = 'Before <em>Prototype v03</em>';
  var twin = document.createElement('div');
  twin.className = 'td-twin pr';
  twin.innerHTML = '<p class="td-lab">After <em>R1 interviews</em></p><div class="cn-ph pt__phone td-ph" aria-hidden="true"></div>';
  var tph = twin.querySelector('.td-ph');

  var bodyOf = function (root) { return root.querySelector('.u-body'); };
  /* each phone scrolls on its own. The twin keeps its own place when the
     real phone changes, and its "scroll to the end" gate opens from its own
     scroll, not the real phone's */
  var shown = '', lastIn = null, inAt = 0, lastMode = '', sharedKeys = null, newSeen = '', anchorSeen = '';
  function atEnd(b) { return b && b.scrollTop + b.clientHeight >= b.scrollHeight - 4; }
  function gateTwin() {
    if (!atEnd(bodyOf(tph))) return;
    tph.querySelectorAll('[data-gate="end"].is-gated').forEach(function (g) { g.classList.remove('is-gated'); });
  }

  /* a compare step (several small screens instead of the phone): an
     "After" row of the same screens under the "Before" row */
  var dlg = document.getElementById('pt');
  var cmpTwin = document.createElement('div');
  cmpTwin.className = 'td-cmp pr';
  var cmpLab = document.createElement('p');
  cmpLab.className = 'td-lab td-lab--cmp';
  cmpLab.innerHTML = 'Before <em>Prototype v03</em>';
  function compareRow() {
    var box = document.getElementById('pt-cmp');
    var on = wanted() && dlg.classList.contains('is-compare') && box && box.innerHTML;
    stage.classList.toggle('td-cmp-on', !!on);
    if (!on) { cmpTwin.remove(); cmpLab.remove(); return; }
    if (cmpTwin.previousElementSibling !== box) { box.before(cmpLab); box.after(cmpTwin); }
    if (window.tsApply) window.tsApply(box, 'before');
    cmpTwin.innerHTML = '<p class="td-lab">After <em>R1 interviews</em></p><div class="pt__cmp">' + box.innerHTML + '</div>';
    cmpTwin.querySelectorAll('.pt__phone').forEach(function (ph) { if (window.prTransform) window.prTransform(ph); });
    fitCompare();
    setTimeout(fitCompare, 120);   /* again once fit() has sized the modal */
  }
  /* two rows of screens are twice as tall: shrink both rows together until
     the modal fits again, so the arrows and progress dots stay in view */
  function fitCompare() {
    var box = document.getElementById('pt-cmp'), rows = [box, cmpTwin.querySelector('.pt__cmp')];
    if (!box || !rows[1] || !stage.classList.contains('td-cmp-on')) return;
    rows.forEach(function (r) { r.style.removeProperty('--s'); });
    var s = parseFloat(getComputedStyle(box).getPropertyValue('--s')) || .47;
    /* too big while the modal scrolls, or the After row runs under the
       arrows and dots */
    var pager = dlg.querySelector('.pt__pager');
    var tooBig = function () {
      return dlg.scrollHeight > dlg.clientHeight + 1 ||
        (pager && cmpTwin.getBoundingClientRect().bottom > pager.getBoundingClientRect().top - 8);
    };
    while (tooBig() && s > .42) {   /* below this the screens are too small to read; the modal scrolls instead */
      s -= .01;
      rows.forEach(function (r) { r.style.setProperty('--s', s.toFixed(2)); });
    }
  }
  window.addEventListener('resize', function () { setTimeout(fitCompare, 50); });

  var queued = false;
  function mirror() {
    queued = false;
    compareRow();
    var on = wanted() && !dlg.classList.contains('is-compare');
    stage.classList.toggle('td-on', on);
    if (!on) { if (twin.parentNode) { twin.remove(); labB.remove(); } return; }
    if (!twin.parentNode) { stage.insertBefore(labB, phone); stage.appendChild(twin); }
    /* the same screen keeps its scroll; a new one starts at the top */
    var nav = phone.querySelector('.u-nav b');
    var key = eyebrow.textContent + '|' + (nav ? nav.textContent : phone.querySelector('.u-scr') && phone.querySelector('.u-scr').className);
    var old = bodyOf(tph), top = old && key === shown ? old.scrollTop : 0;
    shown = key;
    /* the v02 screen on its 8-style scale first (type-scale.js), then the copy */
    if (window.tsApply) window.tsApply(phone, 'before');
    /* smart animate: where everything sits now, moving or not (journey-v03.js) */
    var before = window.ptSmart ? window.ptSmart.snap(tph) : null;
    tph.innerHTML = phone.innerHTML;
    /* v03 motion: a screen's entrance plays once; a redraw of the same
       screen (a sheet, a stage in place) doesn't replay it. A redraw within
       its first 0.7s, as follows every new screen, carries it on from where
       it was instead of starting over */
    var sIn = tph.querySelector('.u-scr[data-in]'), fresh = false, el = 0;
    if (sIn) {
      if (sIn.getAttribute('data-in') !== lastIn) { lastIn = sIn.getAttribute('data-in'); inAt = Date.now(); fresh = true; }
      el = Date.now() - inAt;
      if (!fresh && el > 700) sIn.removeAttribute('data-enter');
      else if (!fresh) {
        sIn.style.setProperty('--el', el + 'ms');
        if (lastMode === 'smart') sIn.setAttribute('data-enter', 'smart');
      }
    }
    /* rebuild the copy into the library's components (pr-transform.js) */
    if (window.prTransform) window.prTransform(tph);
    fitBoth();
    var b = bodyOf(tph);
    if (b) b.scrollTop = top;
    /* a Resources section picked on the app map (journey-v03.js resAnchor):
       its heading brought up under the title, once */
    var an = tph.querySelector('[data-anchor]');
    if (b && an && an.getAttribute('data-anchor') !== anchorSeen) {
      anchorSeen = an.getAttribute('data-anchor');
      setTimeout(function () {
        var bb = bodyOf(tph), el = tph.querySelector('[data-anchor="' + anchorSeen + '"]');
        if (!bb || !el || !window.ptSecTop) return;
        var to = window.ptSecTop(bb, el);
        if (window.ptGlide) window.ptGlide(bb, to); else bb.scrollTop = to;
      }, 120);
    }
    /* rows just opened (journey-v03.js litNew): scroll to them once */
    var nw = tph.querySelector('[data-new]');
    if (b && nw && nw.getAttribute('data-new') !== newSeen) {
      newSeen = nw.getAttribute('data-new');
      /* looked up again when it runs: a redraw in between replaces the copy */
      setTimeout(function () {
        var bb = bodyOf(tph);
        if (!bb || !tph.querySelector('.j-blink') || !window.ptNewTop) return;
        var to = window.ptNewTop(bb);
        if (window.ptGlide) window.ptGlide(bb, to); else bb.scrollTop = to;
      }, 120);
    }
    /* what was on screen before glides to where it is now; on a new screen
       with enough already there, nothing slides and only the new parts rise */
    /* a tab switch has its own motion (journey-v03.css), no glide */
    if (before && sIn && (fresh || el < 450) && !/^tab/.test(sIn.getAttribute('data-enter') || '')) {
      var res = window.ptSmart.play(tph, before, fresh ? 380 : Math.max(140, 380 - el), fresh ? null : sharedKeys);
      if (fresh) {
        sharedKeys = res.keys;
        lastMode = res.ratio >= window.ptSmart.SMART ? 'smart' : sIn.getAttribute('data-enter');
        if (lastMode === 'smart') sIn.setAttribute('data-enter', 'smart');
      }
    }
    gateTwin();
  }

  /* fit() sizes one phone to the modal's height; with two side by side,
     also cap the size so both fit across the modal */
  function fitBoth() {
    if (!stage.classList.contains('td-on')) return;
    var dlg = document.getElementById('pt');
    var wide = window.innerWidth > 860;
    /* desktop: the modal's middle column, between the 340px text column on
       the left and 210px on the right for the highlight notes (the
       columns are set to match in study-theme.css) */
    var room = (wide ? dlg.clientWidth - 64 - 340 - 210 - 16 : dlg.clientWidth - 40) - 36;
    var cap = Math.max(.6, room / ((dlg.classList.contains('td-hide-before') ? 1 : 2) * 250));
    var z = Math.min(+phone.style.zoom || 1, cap).toFixed(3);
    if (phone.style.zoom !== z) phone.style.zoom = z;
    if (tph.style.zoom !== z) tph.style.zoom = z;
  }
  window.addEventListener('resize', function () { setTimeout(fitBoth, 0); });
  function queue() { if (!queued) { queued = true; setTimeout(mirror, 0); } }

  new MutationObserver(queue).observe(phone, { childList: true, subtree: true, attributes: true, characterData: true });
  /* fit() sets the zoom on resize and open */
  new MutationObserver(fitBoth).observe(phone, { attributes: true, attributeFilter: ['style'] });

  tph.addEventListener('scroll', gateTwin, true);

  /* a tap on the twin runs on the real phone. The copy is rebuilt into the
     library's components, so match by what the tap does: the same data-tap
     (the nth of its kind), else the same position, else the phone itself */
  /* v03: a touch swipe up on the welcome starts, as on the real phone */
  if (window.ptSwipe) window.ptSwipe(tph);
  tph.addEventListener('click', function (e) {
    /* v03: the top bar only the twin has (pr-transform.js) does what it
       shows: ☰ the views, ? help (or the screen's own help), the bell and
       the gear their sheets */
    var tb = e.target.closest('.pr-tbar__i, .pr-menu');
    if (tb && tph.contains(tb) && window.ptTap) {
      var act = tb.classList.contains('pr-menu') ? 'sheet:views'
        : tb.getAttribute('data-tap') || ({ Help: 'sheet:help3', Notifications: 'sheet:notifs3', Settings: 'sheet:settings3' })[tb.getAttribute('aria-label')];
      if (act) { window.ptTap(act); return; }
    }
    /* v03: Skip on a questionnaire card (only the twin draws it) skips
       that task on the real phone, instead of opening the card behind it */
    var sk = e.target.closest('.pr-skip');
    if (sk && tph.contains(sk) && window.ptSkipTask) {
      var cards = [].slice.call(tph.querySelectorAll('.pr-card--q'));
      var real = [].filter.call(phone.querySelectorAll('.j-ck.is-now'), function (r) { return /question/i.test(r.textContent); });
      window.ptSkipTask(real[cards.indexOf(sk.closest('.pr-card--q'))] || real[0]);
      return;
    }
    var m = null, t = e.target.closest('[data-tap]');
    if (t && tph.contains(t)) {
      var v = t.getAttribute('data-tap');
      var mine = [].filter.call(tph.querySelectorAll('[data-tap]'), function (x) { return x.getAttribute('data-tap') === v; });
      var theirs = [].filter.call(phone.querySelectorAll('[data-tap]'), function (x) { return x.getAttribute('data-tap') === v; });
      m = theirs[Math.max(0, mine.indexOf(t))] || null;
      /* the twin was scrolled to the end itself, so its gated button is
         open: open the real one too before passing the tap on */
      if (m && t.matches('[data-gate="end"]:not(.is-gated)')) m.classList.remove('is-gated');
    } else {
      var path = [], n = e.target;
      while (n && n !== tph) { path.unshift([].indexOf.call(n.parentNode.children, n)); n = n.parentNode; }
      m = phone;
      for (var k = 0; k < path.length && m; k++) m = m.children[path[k]];
    }
    (m || phone).click();
  });

  /* Show / Hide before: one switch for every concept that has an After
     phone, across stages. Hidden, the real phone stays in the page (it runs
     the prototype; taps on the After phone still reach it), just unseen.
     The choice is this viewer's, kept in their browser */
  /* hidden by default: the After phone stands alone until a viewer chooses
     Show before (a new key, so earlier choices don't hold the old default) */
  var KEY = 'td-show-before';
  /* v03 (26.OCT.2026): the Before phone stays hidden and Show before isn't
     offered; the button is kept in the code, unadded, to bring back */
  var hidden = true;
  var tools = null;
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'pt__re td-toggle';
  function applyHidden() {
    dlg.classList.toggle('td-hide-before', hidden);
    btn.textContent = hidden ? 'Show before' : 'Hide before';
    btn.setAttribute('aria-pressed', String(hidden));
    btn.title = hidden ? 'Show prototype v03 beside the version after R1 interviews' : 'Show only the version after R1 interviews';
    /* let the modal re-size its phones for one column or two */
    window.dispatchEvent(new Event('resize'));
    setTimeout(fitCompare, 60);
  }
  btn.addEventListener('click', function () {
    hidden = !hidden;
    try { localStorage.setItem(KEY, hidden ? '0' : '1'); } catch (e) {}
    applyHidden();
  });
  if (tools) tools.insertBefore(btn, tools.firstChild);
  applyHidden();
})();
