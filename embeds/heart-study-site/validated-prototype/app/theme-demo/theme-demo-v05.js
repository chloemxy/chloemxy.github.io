

(function () {
  var phone = document.getElementById('pt-phone');
  if (!phone) return;
  var stage = phone.parentNode;


  window.prLogos = { p: 'study-wordmark.svg', w: 'study-wordmark-w.svg', nt: false, off: true, tbarAll: true };


  var eyebrow = document.getElementById('pt-eyebrow');
  var wanted = function () { return document.getElementById('pt').open &&

    !document.getElementById('pt').classList.contains('is-map'); };

  var labB = document.createElement('p');
  labB.className = 'td-lab td-lab--b';
  labB.innerHTML = 'Before <em>Prototype v03</em>';
  var twin = document.createElement('div');
  twin.className = 'td-twin pr';
  twin.innerHTML = '<p class="td-lab">After <em>R1 interviews</em></p><div class="cn-ph pt__phone td-ph" aria-hidden="true"></div>';
  var tph = twin.querySelector('.td-ph');

  var bodyOf = function (root) { return root.querySelector('.u-body'); };

  var shown = '', lastIn = null, inAt = 0, lastMode = '', sharedKeys = null, newSeen = '';
  var todayTop = {};
  function atEnd(b) { return b && b.scrollTop + b.clientHeight >= b.scrollHeight - 4; }
  function gateTwin() {
    if (!atEnd(bodyOf(tph))) return;
    tph.querySelectorAll('[data-gate="end"].is-gated').forEach(function (g) { g.classList.remove('is-gated'); });
  }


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
    setTimeout(fitCompare, 120);
  }

  function fitCompare() {
    var box = document.getElementById('pt-cmp'), rows = [box, cmpTwin.querySelector('.pt__cmp')];
    if (!box || !rows[1] || !stage.classList.contains('td-cmp-on')) return;
    rows.forEach(function (r) { r.style.removeProperty('--s'); });
    var s = parseFloat(getComputedStyle(box).getPropertyValue('--s')) || .47;

    var pager = dlg.querySelector('.pt__pager');
    var tooBig = function () {
      return dlg.scrollHeight > dlg.clientHeight + 1 ||
        (pager && cmpTwin.getBoundingClientRect().bottom > pager.getBoundingClientRect().top - 8);
    };
    while (tooBig() && s > .42) {
      s -= .01;
      rows.forEach(function (r) { r.style.setProperty('--s', s.toFixed(2)); });
    }
  }
  window.addEventListener('resize', function () { setTimeout(fitCompare, 50); });

  var queued = false;

  var TBI = {
    help: 'Help',
    bell: '<svg viewBox="0 0 24 24"><path d="M12 22c1.1 0 2-.9 2-2h-4c0 1.1.9 2 2 2zm6-6v-5c0-3.07-1.63-5.64-4.5-6.32V4c0-.83-.67-1.5-1.5-1.5s-1.5.67-1.5 1.5v.68C7.64 5.36 6 7.92 6 11v5l-2 2v1h16v-1l-2-2zm-2 1H8v-6c0-2.48 1.51-4.5 4-4.5s4 2.02 4 4.5v6z"/></svg>',
    gear: '<svg viewBox="0 0 24 24"><path d="M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.48.48 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96a.49.49 0 0 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6c-1.98 0-3.6-1.62-3.6-3.6s1.62-3.6 3.6-3.6 3.6 1.62 3.6 3.6-1.62 3.6-3.6 3.6z"/></svg>'
  };
  var skipOnce = false, shownSheet = '';

  function preSetup() {
    var at = window.ptNotifAt && window.ptNotifAt(), nav = phone.querySelector('.u-nav b');
    if (at) return !at.setup;
    return !!phone.querySelector('.j-cks--setup') || /^Step \d of 6/.test(nav ? nav.textContent : '');
  }
  function greyTopBar() {
    var early = preSetup();
    tph.querySelectorAll('.pr-tbar').forEach(function (bar) {
      if (typeof gInfo !== 'undefined' && !tph.querySelector('.j-info:not(.j-ov .j-info)')) {
        bar.insertAdjacentHTML('afterbegin', '<i class="pr-tbar__i j-info is-off" aria-label="About this screen" aria-disabled="true">' + gInfo + '</i>');
      }
      bar.querySelectorAll('[aria-label="Notifications"], [aria-label="Settings"]').forEach(function (i) {
        i.classList.toggle('is-off', early);
        i.setAttribute('aria-disabled', String(early));
      });
    });
    tph.querySelectorAll('.j-info:not([data-tap])').forEach(function (i) { i.classList.add('is-off'); });
  }
  function mirror() {
    queued = false;

    if (skipOnce) { skipOnce = false; return; }

    if (window.ptModBusy && window.ptModBusy()) return;
    compareRow();
    var on = wanted() && !dlg.classList.contains('is-compare');
    stage.classList.toggle('td-on', on);
    if (!on) { if (twin.parentNode) { twin.remove(); labB.remove(); } return; }
    if (!twin.parentNode) { stage.insertBefore(labB, phone); stage.appendChild(twin); }

    var nav = phone.querySelector('.u-nav b');
    var key = eyebrow.textContent + '|' + (nav ? nav.textContent : phone.querySelector('.u-scr') && phone.querySelector('.u-scr').className);
    var old = bodyOf(tph), top = old && key === shown ? old.scrollTop : 0;

    if (old && key !== shown && tph.querySelector('.j-cks')) todayTop[shown] = old.scrollTop;
    if (key !== shown && phone.querySelector('.j-cks') && todayTop[key]) top = todayTop[key];
    shown = key;

    if (window.tsApply) window.tsApply(phone, 'before');

    var before = window.ptSmart ? window.ptSmart.snap(tph) : null;

    var realSh = phone.querySelector('.j-ov:not(.is-out) .j-sh'), shKey = realSh ? realSh.textContent : '';
    var shStill = shKey && shKey === shownSheet, oldSh = tph.querySelector('.j-ov:not(.is-out) .j-sh'), shTop = oldSh ? oldSh.scrollTop : 0;
    shownSheet = shKey;
    tph.innerHTML = phone.innerHTML;
    var newOv = shStill && tph.querySelector('.j-ov:not(.is-out)');
    if (newOv) newOv.classList.add('is-still');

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

    if (window.prTransform) window.prTransform(tph);

    tph.querySelectorAll('.j-rd__top').forEach(function (top) {
      if (top.querySelector('.j-rdbar')) return;
      var rd = top.closest('.j-rd') || top.parentNode;

      var q = top.querySelector('.j-rd__q'), tap = q && q.getAttribute('data-tap');
      if (q) q.remove();

      var title = rd.querySelector('.j-rd__art') || rd.querySelector('.j-rd__t');
      if (tap && title && !title.querySelector('.j-rdinfo')) title.insertAdjacentHTML('beforeend', '<span class="j-info j-rdinfo" role="button" aria-label="How to take this reading" data-tap="' + tap + '">' + (typeof gInfo !== 'undefined' ? gInfo : 'i') + '</span>');

      top.insertAdjacentHTML('afterbegin', '<div class="j-rdbar pr-tbrow"><span class="j-rdbar__bk" data-tap="rdback" role="button" aria-label="Back"><svg viewBox="0 0 10 10" aria-hidden="true"><path d="M6.4 1.8 3.2 5l3.2 3.2"/></svg></span>' +
        '<span class="pr-tbar"><i class="pr-tbar__i" data-tap="sheet:help3" aria-label="Help">' + TBI.help + '</i>' +
        '<i class="pr-tbar__i" aria-label="Notifications">' + TBI.bell + '</i><i class="pr-tbar__i" aria-label="Settings">' + TBI.gear + '</i></span></div>');
    });
    greyTopBar();

    tph.querySelectorAll('.u-scr').forEach(function (scr) {
      var bs = [].filter.call(scr.querySelectorAll('.j-back, .u-back, .j-rdbar__bk, .j-trv__bk'), function (b) { return !b.closest('.j-ov'); });
      if (bs.length < 2) return;
      var keep = bs.filter(function (b) { return b.closest('.pr-tbrow') || b.matches('.pr-tbrow'); })[0] || bs[0];
      bs.forEach(function (b) { if (b !== keep && !b.contains(keep) && !keep.contains(b)) b.remove(); });
    });

    tph.querySelectorAll('.j-mods').forEach(modArrange);

    tph.querySelectorAll('.j-ck.is-now:not(.pr-card--q)').forEach(function (c) {
      var em = c.querySelector('.j-ck__t em'), go = c.querySelector('.pr-go, .j-ck__go');
      var m = em && /(\d+)\s*(min|sec)/i.exec(em.textContent);
      if (!go || !m) return;
      go.textContent = go.textContent.replace(/\s*·.*$/, '').trim() + ' · ' + m[1] + ' ' + m[2].toLowerCase();
      var rest = em.textContent.replace(/(about\s*)?\d+\s*(minutes?|mins?|seconds?|secs?)\s*,?\s*/i, '').trim();
      if (!rest) em.remove(); else em.textContent = rest.charAt(0).toUpperCase() + rest.slice(1);
    });

    tph.querySelectorAll('.j-ck.pr-card--q').forEach(function (c) {
      var em = c.querySelector('.j-ck__t em'), go = c.querySelector('.pr-go');
      var m = em && /(\d+)\s*min/i.exec(em.textContent);
      if (go && /^view:q\d/.test(c.getAttribute('data-tap'))) go.textContent = 'Continue';
      else if (go && m) go.textContent = 'Start · ' + m[1] + ' min';
      if (em) em.remove();

      var nm = c.querySelector('.j-ck__t b');
      if (nm) nm.textContent = nm.textContent.replace(/^First (\w)/, function (x, l) { return l.toUpperCase(); });

      var ex = c.querySelector('.pr-exp');
      if (ex) { ex.classList.add('pr-exp--row'); ex.innerHTML = ex.textContent.replace(/^\s*Expires at\s*/i, 'Due '); }
    });
    fitBoth();
    var b = bodyOf(tph);
    if (b) b.scrollTop = top;
    if (newOv && newOv.querySelector('.j-sh')) newOv.querySelector('.j-sh').scrollTop = shTop;

    var nw = tph.querySelector('[data-new]');
    if (b && nw && nw.getAttribute('data-new') !== newSeen) {
      newSeen = nw.getAttribute('data-new');

      setTimeout(function () {
        var bb = bodyOf(tph);
        if (!bb || !tph.querySelector('.j-blink') || !window.ptNewTop) return;
        var to = window.ptNewTop(bb);
        if (window.ptGlide) window.ptGlide(bb, to); else bb.scrollTop = to;
      }, 120);
    }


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


  function fitBoth() {
    if (!stage.classList.contains('td-on')) return;
    var dlg = document.getElementById('pt');
    var wide = window.innerWidth > 860;

    var room = (wide ? dlg.clientWidth - 64 - 340 - 210 - 16 : dlg.clientWidth - 40) - 36;
    var cap = Math.max(.6, room / ((dlg.classList.contains('td-hide-before') ? 1 : 2) * 250));
    var z = Math.min(+phone.style.zoom || 1, cap).toFixed(3);
    if (phone.style.zoom !== z) phone.style.zoom = z;
    if (tph.style.zoom !== z) tph.style.zoom = z;
  }
  window.addEventListener('resize', function () { setTimeout(fitBoth, 0); });
  function queue() { if (!queued) { queued = true; setTimeout(mirror, 0); } }

  new MutationObserver(queue).observe(phone, { childList: true, subtree: true, attributes: true, characterData: true });

  new MutationObserver(fitBoth).observe(phone, { attributes: true, attributeFilter: ['style'] });

  queue();
  window.addEventListener('load', queue);

  tph.addEventListener('scroll', gateTwin, true);


  var modState = null, arranging = false, drag = null, hold = null, eatClick = false;
  var SIZES = ['s', 'w', 't', 'l'], SIZE_NAME = { s: 'Small', w: 'Wide', t: 'Tall', l: 'Large' };

  var COLORS = ['grey', 'lav', 'sky', 'mint', 'peach'];
  window.ptModBusy = function () { return !!drag; };
  function tileOf(n) { return n && n.closest('.j-mods > .j-mod, .j-mods > .j-spot'); }
  function modName(t) { var m = t.matches('.j-mod') ? t : t.querySelector('.j-mod'); return m ? m.getAttribute('data-name') : ''; }
  function defSize(t) { var m = t.matches('.j-mod') ? t : t.querySelector('.j-mod');
    return !m ? 's' : m.classList.contains('is-lead') ? (m.classList.contains('is-wide') ? 'w' : 't') : m.classList.contains('is-wide') ? 'w' : 's'; }
  function modArrange(box) {
    var kids = [].slice.call(box.children).filter(function (c) { return c.matches('.j-mod, .j-spot'); });
    if (modState) {
      var at = function (c) { var i = modState.order.indexOf(modName(c)); return i < 0 ? 999 + kids.indexOf(c) : i; };
      kids.sort(function (a, b) { return at(a) - at(b); }).forEach(function (c) { box.insertBefore(c, box.querySelector('.j-mods__end')); });
    }
    kids.forEach(function (c) {
      c.setAttribute('data-size', (modState && modState.size[modName(c)]) || defSize(c));
      if (!c.querySelector('.j-mods__sz')) {
        var b = document.createElement('span'); b.className = 'j-mods__sz'; b.setAttribute('role', 'button');
        (c.matches('.j-mod') ? c : c.querySelector('.j-mod')).appendChild(b);
      }
      c.querySelector('.j-mods__sz').textContent = SIZE_NAME[c.getAttribute('data-size')];
      var col = modState && modState.color[modName(c)];
      if (col) c.setAttribute('data-color', col); else c.removeAttribute('data-color');
      if (!c.querySelector('.j-mods__col')) {
        var d = document.createElement('span'); d.className = 'j-mods__col'; d.setAttribute('role', 'button'); d.setAttribute('aria-label', 'Colour');
        (c.matches('.j-mod') ? c : c.querySelector('.j-mod')).appendChild(d);
      }
    });
    box.classList.toggle('is-arranging', arranging);
    var hint = box.parentNode.querySelector('.j-mods__hint');

    if (hint && !hint.hasAttribute('data-idle') && !hint.querySelector('.j-mods__done')) hint.setAttribute('data-idle', hint.innerHTML);
    if (hint) hint.innerHTML = arranging ? '<span class="j-mods__done" role="button">Done</span>' : hint.getAttribute('data-idle') || '';
  }
  function saveState(box) {
    var kids = [].filter.call(box.children, function (c) { return c.matches('.j-mod, .j-spot'); });
    modState = { order: kids.map(modName), size: {}, color: {} };
    kids.forEach(function (c) { modState.size[modName(c)] = c.getAttribute('data-size'); if (c.getAttribute('data-color')) modState.color[modName(c)] = c.getAttribute('data-color'); });
  }
  function setArranging(on) {
    arranging = on;
    [].forEach.call(tph.querySelectorAll('.j-mods'), function (b) { saveState(b); modArrange(b); });
  }
  tph.addEventListener('pointerdown', function (e) {
    var t = tileOf(e.target); if (!t || !tph.contains(t)) return;
    var box = t.parentNode, z = parseFloat(tph.style.zoom) || 1;
    var start = function () {
      var br = box.getBoundingClientRect();
      drag = { t: t, box: box, z: z, gx: (e.clientX - br.left) / z - t.offsetLeft, gy: (e.clientY - br.top) / z - t.offsetTop, id: e.pointerId };
      t.classList.add('is-lifted');
      try { tph.setPointerCapture(e.pointerId); } catch (er) {  }
    };
    if (e.target.closest('.j-mods__sz, .j-mods__col')) return;
    if (arranging) { eatClick = true; start(); return; }
    var x0 = e.clientX, y0 = e.clientY;
    hold = { x0: x0, y0: y0, t: setTimeout(function () { hold = null; eatClick = true; setArranging(true); t = tileOf(document.elementFromPoint(x0, y0)) || [].filter.call(box.children, function (c) { return modName(c) === modName(t); })[0] || t; start(); }, 450) };
  });
  tph.addEventListener('pointermove', function (e) {
    if (hold && Math.abs(e.clientX - hold.x0) + Math.abs(e.clientY - hold.y0) > 8) { clearTimeout(hold.t); hold = null; }
    if (!drag) return;
    e.preventDefault();
    var box = drag.box, br = box.getBoundingClientRect(), px = (e.clientX - br.left) / drag.z, py = (e.clientY - br.top) / drag.z;

    var over = [].filter.call(box.children, function (c) {
      return c !== drag.t && c.matches('.j-mod, .j-spot') && px >= c.offsetLeft && px <= c.offsetLeft + c.offsetWidth && py >= c.offsetTop && py <= c.offsetTop + c.offsetHeight;
    })[0];
    if (over) {
      var kids = [].slice.call(box.children);
      box.insertBefore(drag.t, kids.indexOf(over) > kids.indexOf(drag.t) ? over.nextSibling : over);
    }
    drag.t.style.transform = 'translate(' + (px - drag.gx - drag.t.offsetLeft) + 'px,' + (py - drag.gy - drag.t.offsetTop) + 'px) scale(1.04)';
  });
  function letGo() {
    if (hold) { clearTimeout(hold.t); hold = null; }
    if (!drag) return;
    drag.t.style.transform = ''; drag.t.classList.remove('is-lifted');
    saveState(drag.box); drag = null;
    queue();
  }
  tph.addEventListener('pointerup', letGo);
  tph.addEventListener('pointercancel', letGo);
  tph.addEventListener('click', function (e) {
    var sz = e.target.closest('.j-mods__sz');
    if (sz && arranging) {
      var t = tileOf(sz), cur = t.getAttribute('data-size');
      t.setAttribute('data-size', SIZES[(SIZES.indexOf(cur) + 1) % SIZES.length]);
      saveState(t.parentNode); modArrange(t.parentNode);
      e.stopImmediatePropagation(); e.preventDefault(); return;
    }
    var co = e.target.closest('.j-mods__col');
    if (co && arranging) {
      var tc = tileOf(co), now = tc.getAttribute('data-color') || (tc.querySelector('.is-lead') || tc.matches('.is-lead') ? 'lav' : 'grey');
      tc.setAttribute('data-color', COLORS[(COLORS.indexOf(now) + 1) % COLORS.length]);
      saveState(tc.parentNode); modArrange(tc.parentNode);
      e.stopImmediatePropagation(); e.preventDefault(); return;
    }
    if (e.target.closest('.j-mods__done') || (arranging && !e.target.closest('.j-mods'))) {
      setArranging(false); e.stopImmediatePropagation(); e.preventDefault(); return;
    }

    if (eatClick || (arranging && e.target.closest('.j-mods'))) { eatClick = false; e.stopImmediatePropagation(); e.preventDefault(); }
  }, true);
  tph.addEventListener('contextmenu', function (e) { if (e.target.closest('.j-mods')) e.preventDefault(); });

  var scrollDrag = null, eatDragClick = false;
  function scrollerOf(n) {
    for (; n && n !== tph; n = n.parentElement) {
      var oy = getComputedStyle(n).overflowY;
      if ((oy === 'auto' || oy === 'scroll') && n.scrollHeight > n.clientHeight + 1) return n;
    }
    return null;
  }
  tph.addEventListener('pointerdown', function (e) {
    scrollDrag = null;
    if (e.pointerType !== 'mouse' || e.button !== 0 || arranging) return;
    if (e.target.closest('.j-trv__plot, .j-mods, input, select, textarea, [data-tstep]')) return;
    var box = scrollerOf(e.target);
    if (box) scrollDrag = { box: box, x: e.clientX, y: e.clientY, top: box.scrollTop, on: false, id: e.pointerId };
  });
  tph.addEventListener('pointermove', function (e) {
    var d = scrollDrag;
    if (!d || e.pointerId !== d.id) return;
    if (!(e.buttons & 1) || !d.box.isConnected) { scrollDrag = null; return; }
    var dx = e.clientX - d.x, dy = e.clientY - d.y;
    if (!d.on) {

      if (Math.abs(dy) < 6 || Math.abs(dy) < Math.abs(dx)) return;
      d.on = true;
      tph.classList.add('is-dragscroll');
    }

    var z = parseFloat(getComputedStyle(tph).zoom) || 1;
    d.box.scrollTop = d.top - dy / z;
    e.preventDefault();
  });
  function endDrag() {
    if (scrollDrag && scrollDrag.on) { eatDragClick = true; setTimeout(function () { eatDragClick = false; }, 300); }
    scrollDrag = null;
    tph.classList.remove('is-dragscroll');
  }
  window.addEventListener('pointerup', endDrag);
  window.addEventListener('pointercancel', endDrag);

  tph.addEventListener('click', function (e) { if (eatDragClick) { eatDragClick = false; e.stopImmediatePropagation(); e.preventDefault(); } }, true);



  function readAt(plot, cx) {
    var pts = plot._pts || (plot._pts = JSON.parse(decodeURIComponent(plot.getAttribute('data-pts') || '%5B%5D')));
    if (!pts.length) return;
    var r = plot.getBoundingClientRect(), f = Math.max(0, Math.min(1, (cx - r.left) / r.width));
    var q = pts[Math.round(f * (pts.length - 1))];
    var g = plot.querySelector('.j-trv__guide') || plot.appendChild(document.createElement('i'));
    var d = plot.querySelector('.j-trv__hit:not(.is-dia)') || plot.appendChild(document.createElement('i'));
    var t = plot.querySelector('.j-trv__tip') || plot.appendChild(document.createElement('span'));
    g.className = 'j-trv__guide'; d.className = 'j-trv__hit'; t.className = 'j-trv__tip';
    g.style.left = d.style.left = q[2] + '%'; d.style.bottom = q[3] + '%';

    var d2 = plot.querySelector('.j-trv__hit.is-dia');
    if (q[4] != null) { if (!d2) { d2 = plot.appendChild(document.createElement('i')); d2.className = 'j-trv__hit is-dia'; } d2.style.left = q[2] + '%'; d2.style.bottom = q[4] + '%'; }
    t.innerHTML = q[0] + '<b>' + q[1] + '</b>';

    var w = t.offsetWidth, px = q[2] / 100 * plot.offsetWidth;
    t.style.left = Math.max(w / 2, Math.min(plot.offsetWidth - w / 2, px)) + 'px';
    plot.classList.add('is-reading');

    var idx = pts.indexOf(q);
    [].forEach.call(plot.querySelectorAll('.j-bpb'), function (b) { b.classList.toggle('is-hit', +b.getAttribute('data-i') === idx); });
  }
  function readOff(plot) {
    [].forEach.call(plot.querySelectorAll('.j-trv__guide, .j-trv__hit, .j-trv__tip'), function (n) { n.remove(); });
    [].forEach.call(plot.querySelectorAll('.j-bpb.is-hit'), function (n) { n.classList.remove('is-hit'); });
    plot.classList.remove('is-reading');
  }
  tph.addEventListener('pointerdown', function (e) { var p = e.target.closest('.j-trv__plot'); if (p) { readAt(p, e.clientX); try { p.setPointerCapture(e.pointerId); } catch (er) {  } } });
  tph.addEventListener('pointermove', function (e) { var p = e.target.closest('.j-trv__plot'); if (p && (e.buttons || e.pointerType === 'mouse')) readAt(p, e.clientX); });
  tph.addEventListener('pointerleave', function (e) { if (e.target.matches && e.target.matches('.j-trv__plot')) readOff(e.target); }, true);
  tph.addEventListener('pointerup', function (e) { var p = e.target.closest('.j-trv__plot'); if (p && e.pointerType !== 'mouse') readOff(p); });



  if (window.ptSwipe) window.ptSwipe(tph);

  tph.addEventListener('change', function (e) {
    var t = e.target.closest('[data-set]');
    if (!t || !window.ptSet) return;
    var key = t.getAttribute('data-set'), real = phone.querySelector('[data-set="' + key + '"]');
    window.ptSet(key, t.value);
    if (real) { skipOnce = true; real.value = t.value; if (real.tagName === 'INPUT') real.setAttribute('value', t.value); }
  });

  tph.addEventListener('input', function (e) {
    var s = e.target.closest('.j-lib__s input'), box = s && tph.querySelector('.j-mods');
    if (!box) return;
    var q = s.value.trim().toLowerCase(), hits = 0;
    box.classList.toggle('is-search', !!q);
    [].forEach.call(box.querySelectorAll('.j-mod'), function (m) {
      var hit = !q || (m.getAttribute('data-name') + ' ' + m.getAttribute('data-kw') + ' ' + m.textContent).toLowerCase().indexOf(q) >= 0;
      (m.closest('.j-spot') || m).hidden = !hit;
      if (hit) hits++;
    });
    tph.querySelector('.j-lib__none').hidden = !q || hits > 0;
  });
  tph.addEventListener('click', function (e) {

    if (e.target.closest('.pr-tbar__i.is-off')) return;

    var ts = e.target.closest('[data-tstep]');
    if (ts && window.ptTimeTap) {
      var tv = window.ptTimeTap(ts), realT = phone.querySelector('[data-tset="' + tv.key + '"]');
      if (realT) { skipOnce = true; window.ptTimePaint(realT, tv.v); }
      return;
    }

    var dsT = e.target.closest('[data-dstep]');
    if (dsT && window.ptDaysTap) {
      var dv = window.ptDaysTap(dsT), realD = phone.querySelector('[data-dset="' + dv.key + '"]');
      if (realD) { skipOnce = true; window.ptDaysPaint(realD, dv.at); }
      return;
    }

    if (e.target.closest('[data-set], .j-lib__s')) return;


    var near = e.target.closest('[data-tap]'), tg = near && near.getAttribute('data-tap') === 'toggle' ? near : null;
    if (tg && tph.contains(tg)) {
      var mineT = [].slice.call(tph.querySelectorAll('[data-tap="toggle"]')), theirsT = phone.querySelectorAll('[data-tap="toggle"]');
      var on = tg.classList.toggle('is-open');
      if (tg.getAttribute('role') === 'switch') tg.setAttribute('aria-checked', String(on));
      var real = theirsT[mineT.indexOf(tg)];
      if (real) { skipOnce = true; real.classList.toggle('is-open', on); if (real.getAttribute('role') === 'switch') real.setAttribute('aria-checked', String(on)); }
      return;
    }

    var tb = e.target.closest('.pr-tbar__i, .pr-menu');
    if (tb && tph.contains(tb) && window.ptTap) {
      var act = tb.classList.contains('pr-menu') ? 'sheet:views'
        : tb.getAttribute('data-tap') || ({ Help: 'sheet:help3', Notifications: 'sheet:notifs3', Settings: 'sheet:settings3' })[tb.getAttribute('aria-label')];
      if (act) { window.ptTap(act); return; }
    }

    var sk = e.target.closest('.pr-skip');
    if (sk && tph.contains(sk) && window.ptSkipTask) {
      var cards = [].slice.call(tph.querySelectorAll('.pr-card--q'));
      var real = [].filter.call(phone.querySelectorAll('.j-ck.is-now'), function (r) { return /question/i.test(r.textContent); });
      window.ptSkipTask(real[cards.indexOf(sk.closest('.pr-card--q'))] || real[0]);
      return;
    }
    var m = null, t = e.target.closest('[data-tap]');

    if (!t && e.target.closest('.j-sh') && !e.target.closest('.u-x, .is-gated')) return;

    if (t && tph.contains(t) && t.getAttribute('data-tap') === 'rdback' && window.ptTap) { window.ptTap('rdback'); return; }
    if (t && tph.contains(t)) {
      var v = t.getAttribute('data-tap');
      var mine = [].filter.call(tph.querySelectorAll('[data-tap]'), function (x) { return x.getAttribute('data-tap') === v; });
      var theirs = [].filter.call(phone.querySelectorAll('[data-tap]'), function (x) { return x.getAttribute('data-tap') === v; });
      m = theirs[Math.max(0, mine.indexOf(t))] || null;

      if (m && t.matches('[data-gate="end"]:not(.is-gated)')) m.classList.remove('is-gated');
    } else {
      var path = [], n = e.target;
      while (n && n !== tph) { path.unshift([].indexOf.call(n.parentNode.children, n)); n = n.parentNode; }
      m = phone;
      for (var k = 0; k < path.length && m; k++) m = m.children[path[k]];
    }

    var hit = m || phone;
    if (typeof hit.click === 'function') hit.click(); else hit.dispatchEvent(new MouseEvent('click', { bubbles: true, cancelable: true }));
  });



  var KEY = 'td-show-before';
  var hidden = true;
  try { hidden = localStorage.getItem(KEY) !== '1'; } catch (e) {}
  var tools = document.querySelector('.pt__tools');
  var btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'pt__re td-toggle';
  function applyHidden() {
    dlg.classList.toggle('td-hide-before', hidden);
    btn.textContent = hidden ? 'Show before' : 'Hide before';
    btn.setAttribute('aria-pressed', String(hidden));
    btn.title = hidden ? 'Show prototype v03 beside the version after R1 interviews' : 'Show only the version after R1 interviews';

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
