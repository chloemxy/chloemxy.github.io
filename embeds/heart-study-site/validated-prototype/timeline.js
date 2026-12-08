/* The timeline above the phone. Each stop is a day of the study: the phone
   opens on that day's app with nothing done, works as the real app does, and
   the next stop moves it on to a later day. Coming back to a day starts it
   afresh. */
(function () {
  /* every image comes with the page (app/images.js): swapped in as each one
     appears, before it paints, so nothing waits on the network mid-session */
  var pack = window.PP_IMAGES || {};
  var swap = function (img) {
    var m = /(theme-demo\/.*|assets\/.*)$/.exec(img.getAttribute('src') || '');
    if (m && pack[m[1]]) img.src = pack[m[1]];
  };
  /* a photo from outside the site: if it can't load, the avatar shows an initial */
  document.addEventListener('error', function (e) {
    var img = e.target;
    if (!img.matches || !img.matches('img') || !/^http/.test(img.getAttribute('src') || '') || /localhost|\/app\/|\/assets\//.test(img.src)) return;
    var a = document.createElement('span');
    a.className = img.className;
    a.textContent = (img.getAttribute('data-initial') || 'D');
    a.style.cssText = 'display:grid;place-items:center;background:#CAF2EE;color:#0F766E;font-weight:600;font-size:11px;border-radius:50%';
    img.replaceWith(a);
  }, true);
  var sweep = function (root) {
    if (root.matches && root.matches('img')) swap(root);
    if (root.querySelectorAll) [].forEach.call(root.querySelectorAll('img'), swap);
  };
  new MutationObserver(function (changes) {
    changes.forEach(function (c) {
      if (c.type === 'attributes') swap(c.target);
      else [].forEach.call(c.addedNodes, sweep);
    });
  }).observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['src'] });
  sweep(document.body);

  var STOPS = [
    { day: 1, at: 'welcome', when: '9:58 AM', line: 'Your study kit arrived. You open the app for the first time.' },
    { day: 2, at: 'ck-1', draw: 2, when: '8:00 AM', line: 'The morning after you set up your devices.' },
    { day: 6, at: 'ck-2-0', when: '7:30 AM', line: 'Patch week. You open the app before work.' },
    /* a peaceful day: the morning's reading is already in, so nothing is due */
    { day: 15, at: 'ck-3', when: '8:00 AM', line: 'Week three. The study has become part of your routine.', pre: [/^Blood pressure/], doneAt: '7:45 AM' },
    /* the check-in's already done when you arrive: the report is what's new today */
    { day: 30, at: 'ck-4-0', when: '9:00 AM', line: 'Your first check-in is done. Your month 1 report is ready.', pre: [/^Final blood pressure/, /^Check-in questionnaire/] },
    { day: 85, at: '9D', draw: 85, when: '8:00 AM', line: 'Your next cycle is coming up.' },
    { day: 90, at: '9D', draw: 90, when: '9:00 AM', line: 'The last day of your 90 days.' },
  ];
  var PARTS = ['Setup', 'First week', 'Routine', 'Check-ins and wrap-up'];
  /* the part each stop opens: its label heads that stop in the side list */
  var PART_AT = { 0: 0, 1: 1, 3: 2, 4: 3 };
  /* the screen that finishes a task, and the task it finishes */
  var ENDS = {
    'q-done': /^(First q|Q)uestionnaire/, '10B-done': /^(Second b|B)lood pressure$/, 'rd-bp-done': /^(Second b|B)lood pressure$/,
    'rd-sc-done': /^Blood pressure/, 'rd30-done': /^Final blood pressure/, '12A': /^Check-in questionnaire/,
  };
  var PASSIVE = /^(Bracelet|Patch)/;
  var done = [], dayDone = false, cuffDone = false, setupDone = false;
  var opensTo = function (name) { return /^Check-in/.test(name) ? 'view:12A' : ckGo(name); };
  var iconOf = function (name) {
    return /question/i.test(name) ? cQ : /^Patch/.test(name) ? gPatch : /^Bracelet/.test(name) ? cBand : cBp;
  };
  var el = function (html) { var t = document.createElement('template'); t.innerHTML = html.trim(); return t.content.firstElementChild; };

  /* Today as this morning left it, day 1 from the end of setup: the devices syncing on their
     own, every task open, and what's been finished since ticked and counted */
  function today(html) {
    var t = document.createElement('template');
    t.innerHTML = html;
    var list = t.content.querySelector('.j-cks--ring');
    /* an unfinished setup keeps its own list: its tasks wait until setup is done */
    if (!list || list.classList.contains('j-cks--setup')) return html;
    setupDone = true;
    var head = list.querySelector('.j-cks__k');
    var others = [].filter.call(list.children, function (c) { return c !== head && !c.matches('.j-ck') && !c.querySelector('.j-ck'); });
    var rows = [].map.call(list.querySelectorAll('.j-ck'), function (r) {
      var name = r.querySelector('b').textContent;
      return { r: r, name: name, issue: /^Bracelet/.test(name) && syncIssue(STOPS[now].day), fixed: /^Bracelet/.test(name) && STOPS[now].day === 2 && window.ptSyncFixed, passive: now > 0 && PASSIVE.test(name), meta: (r.querySelector('em') || {}).textContent || '',
        was: r.classList.contains('is-done'), did: done.some(function (m) { return m.test(name); }) };
    });
    /* setup's order on Day 1: the patch came first */
    if (now === 0) {
      var bi = rows.findIndex(function (x) { return x.name === 'Bracelet'; }), pi = rows.findIndex(function (x) { return x.name === 'Patch'; });
      if (bi >= 0 && pi >= 0) {
        var be = rows[bi].r.querySelector('em'), pe = rows[pi].r.querySelector('em'), bt = be.textContent;
        be.textContent = pe.textContent; pe.textContent = bt;
        var t0 = rows[bi]; rows[bi] = rows[pi]; rows[pi] = t0;
      }
    }
    /* a task due another day doesn't hold today open */
    var ahead = function (x) { return !x.passive && !x.was && !x.did && /^(Tomorrow|Day \d|(Mon|Tues|Wednes|Thurs|Fri|Satur|Sun)day)/.test(x.meta); };
    var settled = rows.every(function (x) { return x.passive || x.was || x.did || ahead(x); });
    dayDone = settled;
    rows.forEach(function (x) {
      x.ok = x.passive ? settled && !x.issue : x.was || x.did;
      if (x.ok && !x.was) x.r = el(ckItem(iconOf(x.name), x.name.replace(/^First q/, 'Q').replace(/^Blood pressure and weight$/, 'BP and weight'), x.passive ? 'Synced' : STOPS[now].doneAt || 'Completed', 'done'));
      if (!x.ok && x.passive) x.r = el(ckItem(iconOf(x.name), x.name, x.issue ? 'Last synced 9:12 PM' : x.fixed ? 'Synced 8:14 AM' : 'Syncs every day', 'later'));
      /* the bracelet's row goes to the same fix as the card's band */
      if (x.issue && !x.ok) { x.r.classList.add('is-tap'); x.r.setAttribute('data-tap', 'view:ts-1'); }
      if (!x.ok && !x.r.getAttribute('data-tap') && opensTo(x.name)) {
        x.r.classList.add('is-tap');
        x.r.setAttribute('data-tap', opensTo(x.name));
      }
      x.r.classList.remove('is-later1');
    });
    /* with nothing left to do now, the next task due today becomes the task card */
    var live = function (x) { return !x.ok && !x.r.classList.contains('is-later'); };
    var due = rows.filter(function (x) { return !x.ok && !x.passive && !ahead(x); })[0];
    if (!rows.some(live) && due) {
      var at = opensTo(due.name);
      /* time first: the themed card lifts "40 seconds, " onto its button and leaves "8 PM", no stray comma */
      due.r = el(ckItem(iconOf(due.name), due.name, /pressure/.test(due.name) ? '40 seconds, ' + due.meta : due.meta, 'now', '', at));
    }
    var of = function (test) { return rows.filter(test).map(function (x) { return x.r; }); };
    /* today's first, what runs by itself after; other days sit apart, uncounted */
    var waiting = rows.filter(function (x) { return !x.ok && x.r.classList.contains('is-later'); });
    var later = waiting.filter(function (x) { return !ahead(x); })
      .sort(function (a, b) { return a.passive - b.passive || b.issue - a.issue; }).map(function (x) { return x.r; });
    var away = waiting.filter(ahead).map(function (x) { return x.r; });
    if (later.length) {
      later[0].classList.add('is-later1');
      if (!head) head = el('<p class="j-cks__k">Later today</p>');
      head.textContent = 'Later today';
    }
    if (away.length) away[0].classList.add('is-later1');
    /* what's still to do comes first; what's done drops to the end of the
       list, under its own heading when anything sits above it */
    var finished = of(function (x) { return x.ok && x.was; }).concat(of(function (x) { return x.ok && !x.was; }));
    var todo = of(function (x) { return !x.ok && !x.r.classList.contains('is-later'); })
      .concat(others.filter(function (c) { return c.matches('.j-new--after'); }))
      .concat(later.length ? [head] : [], later)
      .concat(away.length ? [el('<p class="j-cks__k">Later this week</p>')] : [], away);
    finished.forEach(function (r) { r.classList.remove('is-later1'); });
    if (finished.length && todo.length) finished[0].classList.add('is-later1');
    list.replaceChildren.apply(list, todo
      .concat(finished.length && todo.length ? [el('<p class="j-cks__k">Done today</p>')] : [], finished)
      .concat(others.filter(function (c) { return !c.matches('.j-new--after'); })));
    /* blood pressure and weight are one card but two tasks */
    var both = function (x) { return / and weight$/.test(x.name); };
    var tally = function (test) { return rows.filter(test).reduce(function (n, x) { return n + (both(x) ? 2 : 1); }, 0); };
    var ring = t.content.querySelector('.j-ckr'), next = rows.filter(function (x) { return !x.ok && !x.passive && x.r.classList.contains('is-later'); })[0];
    if (ring) ring.replaceWith(el(ckRing(tally(function (x) { return x.ok; }) + (cuffDone && rows.some(function (x) { return both(x) && !x.ok; }) ? 1 : 0), tally(function (x) { return !ahead(x); }), next ? next.name + ', ' + next.meta : '')));
    /* the streak shows every day: the day before's count until today's tasks are done */
    var nav = t.content.querySelector('.u-nav');
    if (nav) {
      var d = STOPS[now].day, streak = settled ? streakBy(d) : streakBefore(d), sk = nav.querySelector('.j-skchip');
      if (!sk) {
        var slot = [].filter.call(nav.children, function (c) { return c.matches('span') && !c.children.length && !c.textContent; })[0];
        var chip = el('<span class="j-navr"><span class="j-skchip" data-tap="view:res.v2-3-streak-full">' + mFlame + '</span></span>');
        if (slot) slot.replaceWith(chip); else nav.appendChild(chip);
        sk = chip.firstChild;
        sk.appendChild(document.createTextNode(''));
      }
      sk.lastChild.textContent = streak;
      sk.setAttribute('aria-label', streak + '-day streak');
      sk.toggleAttribute('data-open', !settled);
    }
    return t.innerHTML;
  }
  /* finding a device runs by itself here (5.NOV.2026): 10 seconds on Finding,
     so there's time to read the step, then 5 on Connecting. Connected waits
     for Next. A tap still skips ahead */
  function autoConnect(html) {
    return html.replace(/role="status"\s+data-tap="view:(1B-s\dc)"/g, 'role="status" data-auto="view:$1;10000" data-tap="view:$1"')
      .replace(/data-step="morph:cn\.\w+\.ok"/g, '$& data-auto="step;5000"');
  }
  /* a sheet stops the wait, so closing it starts the wait again */
  var phoneEl = document.getElementById('pt-phone');
  if (phoneEl) new MutationObserver(function (changes) {
    var closed = changes.some(function (c) { return [].some.call(c.removedNodes, function (n) { return n.classList && n.classList.contains('j-ov'); }); });
    var a = closed && !phoneEl.querySelector('.j-ov') && phoneEl.querySelector('[data-auto^="view:1B-s"], [data-auto="step;5000"]');
    if (!a) return;
    var v = a.getAttribute('data-auto').split(';');
    setTimeout(function () { if (a.isConnected && !phoneEl.querySelector('.j-ov')) window.ptTap(v[0]); }, +v[1]);
  }).observe(phoneEl, { childList: true, subtree: true });
  /* during setup the bracelet, cuff and scale have no connect screens (6.NOV.2026):
     Finding moves on to the next step by itself, and whatever led back to one
     goes to its step. The patch keeps its own */
  var NO_CONNECT = { '1B-s3c': '1B-s4', '1B-s4c': '1B-s5', '1B-s5c': '1B-s6a' };
  function skipConnect(id, html) {
    html = html.replace(/view:(1B-s[345]c)(;10000)?" data-tap="view:1B-s[345]c"/g, function (m, c, t) { return 'view:' + NO_CONNECT[c] + (t || '') + '" data-tap="view:' + NO_CONNECT[c] + '"'; })
      .replace(/view:1B-s([345])c/g, 'view:1B-s$1');
    /* one part left on these steps, so no dots */
    return /^1B-s[345]$/.test(id) ? html.replace(/<p class="j-parts"[\s\S]*?<\/p>/, '') : html;
  }
  /* the patch comes before the bracelet here (6.NOV.2026), icons too: step 2 is
     the patch and step 3 the bracelet, so a step's number still says how far
     setup got when someone leaves and comes back */
  (function patchFirst() {
    var swap = function (a, i, j) { var t = a[i]; a[i] = a[j]; a[j] = t; };
    swap(SETUP_STEPS, 1, 2);
    swap(SETUP_MIN, 1, 2);
    var step = function (html, n, left) {
      var bar = [1, 2, 3, 4, 5, 6].map(function (k) { return '<i class="' + (k < n ? 'is-on' : k === n ? 'is-now' : '') + '"></i>'; }).join('');
      return html.replace(/Step \d of 6/, 'Step ' + n + ' of 6').replace(/(<div class="j-seg j-seg--6">)[\s\S]*?(<\/div>)/, '$1' + bar + '$2')
        .replace(/About \d+ minutes left\./, 'About ' + left + ' minutes left.');
    };
    var patch = UI2['1B-s3'], patchOn = UI2['1B-s3c'], band = UI2['1B-s2'], bandOn = UI2['1B-s2c'];
    UI2['1B-s2'] = step(patch, 2, 19).replace('view:1B-s2c', 'view:1B-s1').replace('view:1B-s3c', 'view:1B-s2c');
    UI2['1B-s2c'] = step(patchOn, 2, 15).replace(/view:1B-s3"/g, 'view:1B-s2"').replace(/view:1B-s4"/g, 'view:1B-s3"');
    UI2['1B-s3'] = step(band, 3, 12).replace('view:1B-s2c', 'view:1B-s3c').replace('view:1B-s1', 'view:1B-s2c');
    UI2['1B-s3c'] = step(bandOn, 3, 8);
    UI2['cn-band-err'] = UI2['cn-band-err'].replace(/view:1B-s2c?"/g, 'view:1B-s3"');
    /* the overview's list, the kit, and the last screen's devices */
    UI2['1B'] = UI2['1B'].replace(/(<ol class="j-steps6[^>]*>)[\s\S]*?(<\/ol>)/, function (m, a, z) {
      return a + SETUP_STEPS.map(function (t, k) { return '<li class="' + (k ? '' : 'is-now') + '"><b>' + (k + 1) + '</b><span>' + t + '</span><em>' + SETUP_MIN[k] + ' min</em></li>'; }).join('') + z;
    });
    UI2['1B-s1'] = UI2['1B-s1'].replace(/(<span>(?:(?!<\/span>)[\s\S])*Bracelet<\/span>)(<span>(?:(?!<\/span>)[\s\S])*Patch<\/span>)/, '$2$1');
    UI2['1B-s6'] = UI2['1B-s6'].replace(/(<span>(?:(?!<\/span>)[\s\S])*<em>Bracelet<\/em>(?:(?!<\/span>)[\s\S])*<\/span>)(\s*)(<span>(?:(?!<\/span>)[\s\S])*<em>Patch<\/em>(?:(?!<\/span>)[\s\S])*<\/span>)/, '$3$2$1');
    var kit = [[gPatch, 'Patch'], [cBand, 'Bracelet'], [cBp, 'BP cuff'], [cWeight, 'Scale']];
    UI2X['cn.patch.ok'] = UI2X['cn.patch.ok'].replace(/<div class="j-kitbar"[\s\S]*?<\/div>/, '<div class="j-kitbar" aria-label="1 of 4 devices connected">' +
      kit.map(function (d, k) { return '<span class="' + (k < 1 ? 'is-on' : '') + '">' + d[0] + '<em>' + d[1] + '</em></span>'; }).join('') + '</div>');
    /* leaving setup partway: Today lists the devices in the same order, the
       patch first, and only the bracelet brings a heart rate */
    var left = function (html) {
      var t = document.createElement('template');
      t.innerHTML = html;
      var rows = [].slice.call(t.content.querySelectorAll('.j-ck')), find = function (n) { return rows.filter(function (r) { var b = r.querySelector('b'); return b && b.textContent === n; })[0]; };
      var b = find('Bracelet'), p = find('Patch');
      if (!b || !p) return html;
      /* each row keeps its place and state; the device in it changes */
      var bi = b.querySelector('svg'), pi = p.querySelector('svg'), mark = document.createElement('i');
      bi.replaceWith(mark); pi.replaceWith(bi); mark.replaceWith(pi);
      b.querySelector('b').textContent = 'Patch';
      p.querySelector('b').textContent = 'Bracelet';
      return t.innerHTML;
    };
    ['ck-1-resume', 'ck-1-resume@0', 'ck-1-resume@1', 'ck-1-resume@2', 'ck-1-resume@3', 'ck-1-resume@4'].forEach(function (id) { if (UI2[id]) UI2[id] = left(UI2[id]); });
    UI2['ck-1-resume@1'] = UI2['ck-1-resume@1'].replace('Setup: Put on your bracelet', 'Setup: Put on your patch');
    UI2['ck-1-resume@2'] = UI2['ck-1-resume@2'].replace('Setup: Put on your patch', 'Setup: Put on your bracelet').replace('About 16 minutes', 'About 12 minutes')
      .replace(/<div class="j-wk__v"[\s\S]*?<\/p>/, /<div class="j-wk__v"[\s\S]*?<\/p>/.exec(setupCard(1))[0]);
  })();
  /* once a check-in's blood pressure is in, the report waits in the readings
     card's band, with View; the big report card isn't used (6.NOV.2026) */
  var REPORTS = { 1: '15D', 2: '14A', 3: 'rp-90' };
  function reportBand(html) {
    var d = STOPS[now].day, m = d / 30;
    if (!REPORTS[m] || !done.some(function (x) { return x.test('Final blood pressure') || x.test('Blood pressure and weight'); })) return html;
    return html.replace(/<div class="j-wk__band is-pend[^"]*">[\s\S]*?<\/div>/, '<div class="j-wk__band is-pend no-ic"><span><b>Month ' + m + ' report</b><em>Ready to read</em></span><s role="button" data-tap="view:' + REPORTS[m] + '">View</s></div>')
      .replace(/<span class="is-off">(<i>(?:(?!<\/i>)[\s\S])*<\/i>)<b>8 PM<\/b><em>BP<\/em>/, '<span data-tap="view:tr-bp">$1<b>' + vd('sys', d) + '/' + vd('dia', d) + '</b><em>BP</em>');
  }
  /* blood pressure's trend as the report draws it: a soft band between two
     lines, each from the reading's own numbers, on a round axis. Replaces the
     bars, which merged into a block by 30 readings (6.NOV.2026) */
  function bpBand(html) {
    var t = document.createElement('template');
    t.innerHTML = html;
    var plot = t.content.querySelector('.j-trv__plot.is-two');
    if (!plot) return html;
    var pts = JSON.parse(decodeURIComponent(plot.getAttribute('data-pts')));
    var nums = pts.map(function (q) { return String(q[1]).match(/(\d+)\s*\/\s*(\d+)/); });
    if (nums.some(function (n) { return !n; })) return html;
    var sys = nums.map(function (n) { return +n[1]; }), dia = nums.map(function (n) { return +n[2]; });
    var lo = Math.floor(Math.min.apply(null, dia) / 10) * 10, hi = Math.ceil(Math.max.apply(null, sys) / 10) * 10;
    var y = function (v) { return 4 + 92 * (v - lo) / (hi - lo); };
    var xy = function (v, i) { return (pts[i][2] * 2).toFixed(1) + ',' + (100 - y(v)).toFixed(1); };
    var top = sys.map(xy), bot = dia.map(xy), line = function (p, c) {
      return '<polyline points="' + p.join(' ') + '" style="fill:none;stroke:' + c + ';stroke-width:1.6;vector-effect:non-scaling-stroke;stroke-linejoin:round"></polyline>';
    };
    var last = pts.length - 1, end = function (v, c) { return '<i style="position:absolute;left:100%;bottom:' + y(v).toFixed(1) + '%;width:7px;height:7px;margin:0 0 -3.5px -3.5px;border-radius:50%;background:' + c + '"></i>'; };
    var lab = function (v, name, cls) { return '<b class="j-trv__lab' + cls + '" style="right:-42px !important;white-space:nowrap;bottom:' + y(v).toFixed(1) + '%">' + name + ' ' + v + '</b>'; };
    pts.forEach(function (q, i) { q[3] = +y(sys[i]).toFixed(2); q[4] = +y(dia[i]).toFixed(2); });
    plot.setAttribute('data-pts', encodeURIComponent(JSON.stringify(pts)));
    plot.classList.remove('is-two');
    plot.style.marginRight = '38px';
    [].forEach.call(plot.querySelectorAll('.j-bpb, .j-trv__lab'), function (n) { n.remove(); });
    var grid = plot.querySelectorAll('.j-trv__grid');
    if (grid[0]) grid[0].style.bottom = y(hi) + '%';
    if (grid[1]) grid[1].style.bottom = y(lo) + '%';
    plot.insertAdjacentHTML('beforeend', '<svg viewBox="0 0 200 100" preserveAspectRatio="none" aria-hidden="true" style="position:absolute;inset:0;width:100%;height:100%;overflow:visible">' +
      '<polygon points="' + top.concat(bot.slice().reverse()).join(' ') + '" style="fill:#C6F5F1;stroke:none"></polygon>' + line(top, '#17544F') + line(bot, '#27C7BA') + '</svg>' +
      end(sys[last], '#17544F') + end(dia[last], '#27C7BA') + lab(sys[last], 'Sys', '') + lab(dia[last], 'Dia', ' is-dia'));
    var ax = t.content.querySelectorAll('.j-trv__y span');
    if (ax[0]) { ax[0].textContent = hi; ax[0].style.bottom = y(hi) + '%'; }
    if (ax[1]) { ax[1].textContent = lo; ax[1].style.bottom = y(lo) + '%'; }
    return t.innerHTML;
  }
  /* 18.NOV.2026: Today as the Figma final prototype draws it (section 02,
     Today and roadmap): the streak and points under the day, the report or
     renewal card first, Today's tasks with no ring, what's done under
     Completed tasks without times, the readings under Sent to study team
     with words and a green dot when in range, Question of the day, and
     Refer a friend at the foot. The bracelet and patch run by themselves,
     so they aren't tasks */
  var STAR = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="m12 3.5 2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8-4.3-4.1 5.9-.9z"/></svg>';
  var RENEW_GETS = ['Paid for each month you take part', 'Another chance to keep the phone', 'A new patch sent to you', 'You keep your devices'];
  function figmaToday(html) {
    var t = document.createElement('template');
    t.innerHTML = html;
    var c = t.content, list = c.querySelector('.j-cks--ring');
    if (!list || list.classList.contains('j-cks--setup')) return html;
    var d = STOPS[now].day, body = c.querySelector('.u-body');
    if (!body || body.querySelector('.fg-chips')) return html;
    /* the streak and points, as chips under the day */
    var sk = c.querySelector('.j-skchip'), streak = sk ? sk.textContent.trim() : '0';
    var navr = sk && sk.closest('.j-navr');
    var pts = pointsBy(d);
    var chips = el('<div class="fg-chips"><span class="j-skchip fg-chip"' + (sk && sk.hasAttribute('data-open') ? ' data-open' : '') + ' role="button" data-tap="view:res.v2-3-streak-full">' + streak + '-day streak</span>' +
      '<span class="fg-chip" role="button" data-tap="tab:1">' + STAR + fmtPts(pts) + ' points' + (d >= 10 && d < 60 && nextTier(pts) ? ' · ' + toNext(pts) : '') + '</span></div>');
    if (navr) navr.remove(); else if (sk) sk.remove();
    var hd = body.querySelector('.j-hd');
    if (hd) hd.after(chips); else body.prepend(chips);
    var anchor = chips;
    /* the month's report, ready: its own card at the top */
    var band = c.querySelector('.j-wk__band');
    var rep = band && /Month (\d+) report/.exec(band.textContent), view = band && band.querySelector('[data-tap]');
    if (rep && view) {
      var card = el('<div class="fg-report" data-tap="' + view.getAttribute('data-tap') + '" role="button"><b>Your month ' + rep[1] + ' report is ready</b><p>Built from ' + (+rep[1] * 30) + ' days of your own readings.</p><span class="fg-report__btn">Open report</span></div>');
      anchor.after(card); anchor = card;
    }
    /* a device not syncing: a red card at the top with Fix it (Figma 20b) */
    if (band && band.classList.contains('is-warn')) {
      var fix = band.querySelector('[data-tap]'), since = (band.querySelector('em') || {}).textContent || '';
      var err = el('<div class="fg-err"><i aria-hidden="true">' + cBand + '</i><span><b>Bracelet not syncing</b><em>Last synced ' + since.replace(/^Since /, '').toLowerCase() + '. Nothing is lost yet.</em></span>' +
        '<s role="button" data-tap="' + (fix ? fix.getAttribute('data-tap') : 'view:ts-1') + '">Fix it</s></div>');
      anchor.after(err); anchor = err;
    }
    if (band) { band.remove(); var wk0 = c.querySelector('.j-wk'); if (wk0) wk0.classList.remove('has-band'); }
    /* the renewal question: what continuing gets you, and who to ask */
    var rnw = c.querySelector('.j-rnw');
    if (rnw) {
      var ask = rnw.querySelector('[data-s="ask"] .j-rnw__n');
      if (ask && !rnw.querySelector('.fg-gets')) ask.insertAdjacentHTML('afterend', '<div class="fg-gets"><b>What you get for continuing</b>' +
        RENEW_GETS.map(function (g) { return '<span>' + g + '</span>'; }).join('') + '</div>');
      var p = rnw.querySelector('[data-s="ask"] .j-rnw__p');
      if (p && !rnw.querySelector('.fg-ask')) p.insertAdjacentHTML('afterend', '<p class="fg-ask" role="button" data-tap="sheet:help3">Questions? Message the study team</p>');
      var host = rnw.closest('.u-card') || rnw;
      if (host.parentNode === body) { anchor.after(host); anchor = host; }
    }
    /* the ring goes; the list gets its heading */
    [].forEach.call(c.querySelectorAll('.j-ckr'), function (r) { r.remove(); });
    list.before(el('<p class="fg-h">Today’s tasks</p>'));
    /* the bracelet and patch aren't tasks; no Later headings; done rows
       under Completed tasks, with their values and no times */
    [].forEach.call(list.querySelectorAll('.j-ck'), function (r) {
      var b = r.querySelector('b');
      if (b && /^(Bracelet|Patch)\b/.test(b.textContent)) r.remove();
    });
    var done = [].filter.call(list.querySelectorAll('.j-ck.is-done'), function () { return true; });
    [].forEach.call(list.querySelectorAll('.j-cks__k'), function (k) { k.remove(); });
    done.forEach(function (r) {
      var em = r.querySelector('em');
      if (em && /^\d{1,2}:\d\d ?[AP]M$|^Completed$|^Synced/.test(em.textContent.trim())) em.textContent = '';
      r.classList.remove('is-later1');
      list.appendChild(r);
    });
    if (done.length) {
      var firstDone = done[0];
      var dh = el('<p class="fg-h fg-h--sub">Completed tasks</p>');
      if (list.firstElementChild === firstDone) list.before(dh); else firstDone.before(dh);
      if (list.firstElementChild === firstDone && !list.querySelector('.j-ck:not(.is-done)')) {
        /* nothing left today: no Today's tasks heading over an empty list */
        var th = list.previousElementSibling && list.previousElementSibling.previousElementSibling;
        if (th && th.classList && th.classList.contains('fg-h') && !th.classList.contains('fg-h--sub')) th.remove();
      }
    }
    /* the readings, after the list, under Sent to study team */
    var wk = c.querySelector('.j-wk'), foot = c.querySelector('.j-wk__f');
    if (wk) {
      var warn = foot && foot.classList.contains('is-warn');
      var time = foot && !warn ? ((/(\d{1,2}:\d\d [AP]M)$/.exec(foot.textContent) || [])[1] || '') : '';
      var head = el('<p class="fg-h fg-h--row"><span>Sent to study team</span><em>' + time + '</em></p>');
      var NAME = { HR: ['Heart rate', 'bpm'], BP: ['BP', 'mmHg'], lb: ['Weight', 'lb'], ECG: ['Heart rhythm', 'bpm'] };
      [].forEach.call(wk.querySelectorAll('.j-wk__v > span'), function (s) {
        var em = s.querySelector('em'), b = s.querySelector('b'), k = em && em.textContent.trim(), n = NAME[k];
        if (!n || !b) return;
        var v = b.textContent.trim(), ok = false;
        var bp = /^(\d+)\/(\d+)$/.exec(v);
        if (k === 'BP' && bp) ok = +bp[1] < 120 && +bp[2] < 80;
        if (k === 'HR' && /^\d+$/.test(v)) ok = +v >= 50 && +v <= 100;
        if (k === 'HR' && !/^\d/.test(v)) { b.textContent = '—'; em.innerHTML = '<span class="fg-bad">Not syncing</span>'; return; }
        if (/^\d/.test(v)) b.innerHTML = v + '<small>' + n[1] + '</small>';
        em.innerHTML = (ok ? '<s class="fg-dot" aria-hidden="true"></s>' : '') + n[0];
      });
      var after = list;
      after.after(head); head.after(wk);
      if (foot) foot.remove();
    }
    /* Question of the day, then Refer a friend, at the foot */
    var tv = c.querySelector('.j-tvc');
    var last = wk || list;
    if (tv) { last.after(tv); last = tv; }
    var refer = el('<div class="fg-refer" role="button" data-tap="view:res.v2-4-share-study"><i aria-hidden="true">' + (typeof gRefer !== 'undefined' ? gRefer : '') + '</i><span><b>Know someone with a heart condition?</b><em>Send them the study page by email</em></span><u aria-hidden="true"><svg class="j-chev" viewBox="0 0 10 10" aria-hidden="true"><path d="M3.6 1.8 6.8 5 3.6 8.2"></path></svg></u></div>');
    body.appendChild(refer);
    /* what's new and what's coming, from the old Today, aren't in the design */
    [].forEach.call(c.querySelectorAll('.u-body > .j-new, .j-cks .j-new'), function (n) { n.remove(); });
    return t.innerHTML;
  }

  window.ptScreen = function (id, html) {
    if (typeof html === 'string' && html.indexOf('j-bpb') >= 0) html = bpBand(html);
    if (typeof html === 'string') html = skipConnect(id, autoConnect(html));
    /* a check-in day's report waits on the reading, not on a time (6.NOV.2026) */
    if (typeof html === 'string') html = reportBand(html).replace(/(<b>Month \d+ report<\/b><em>)8 PM(<\/em>)/g, '$1Opens after today’s blood pressure$2')
      .replace('<b>8 PM</b><em>BP</em>', '<b>–</b><em>BP</em>');
    /* a questionnaire finished on another day has that day in its id */
    var ends = ENDS[id.replace(/@\d+$/, '')];
    if (ends && done.indexOf(ends) < 0) done.push(ends);
    /* its Done opens the finished day: here, Today as this morning left it */
    if (id === 'ck-2' && STOPS[now].at === 'ck-2-0') html = UI2['ck-2-0'];
    if (id === 'rd-bp-done') cuffDone = true;
    /* a finished task comes back to the day it was opened on */
    if (ENDS[id]) html = html.replace('view:ck-2', 'home');
    /* day 1's second reading: nothing yet to compare it with */
    if (id === '10B-done' && now === 0) {
      var t = document.createElement('template');
      t.innerHTML = html.replace('your <b>6th</b> this week', 'your <b>2nd</b> today');
      var yd = t.content.querySelector('.j-yd');
      if (yd) (yd.closest('.j-spot') || yd).remove();
      return t.innerHTML;
    }
    if (ENDS[id]) return html;
    /* day 1 in Library: the streak arrives with the last task */
    if (now === 0 && dayDone && typeof html === 'string') html = html.replace('<span class="j-lib__st is-none"><b>No streak yet</b></span>',
      '<span class="j-lib__st" data-tap="view:res.v2-3-streak-full">' + mFlame + '<b>1-day streak</b></span>');
    return typeof html === 'string' ? figmaToday(today(html)) : html;
  };

  var bar = document.getElementById('pp-time'), now = 0;

  /* what Notifications can show at this moment: up to the stop's clock, and
     day 1's messages once setup is done */
  window.ptNotifAt = function () { return { clock: notifMin(STOPS[now].when), setup: setupDone || now > 0 }; };

  var weekday = function (d) { return dateOf(d).toLocaleDateString('en-US', { weekday: 'long' }); };
  var title = function (s) { return 'Day ' + s.day + ' · ' + weekday(s.day) + ', ' + s.when; };

  function draw() {
    var s = STOPS[now], prev = STOPS[now - 1], next = STOPS[now + 1];
    document.documentElement.style.setProperty('--pp-clock', '"' + s.when.replace(/ [AP]M$/, '') + '"');
    bar.innerHTML =
      '<div class="pp-time__top"><b>' + title(s) + '</b><span>' + (now + 1) + ' of ' + STOPS.length + '</span></div>' +
      '<div class="pp-time__track" style="--at:' + now / (STOPS.length - 1) + '">' + STOPS.map(function (t, k) {
        return '<button type="button" data-k="' + k + '" class="' + (k < now ? 'is-past' : k === now ? 'is-now' : '') + '"' +
          (k === now ? ' aria-current="step"' : '') + ' aria-label="Day ' + t.day + '"><i></i><span>' + (k ? '' : 'Day ') + t.day + '</span></button>';
      }).join('') + '</div>' +
      '<div class="pp-time__parts">' + PARTS.map(function (p) { return '<span>' + p + '</span>'; }).join('') + '</div>' +
      /* the same stops as a list down the side, for a window wide enough to
         put the timeline beside the phone (site.css shows one or the other) */
      '<div class="pp-time__list">' + STOPS.map(function (t, k) {
        return (k in PART_AT ? '<p class="pp-time__ph">' + PARTS[PART_AT[k]] + '</p>' : '') +
          '<button type="button" data-k="' + k + '" class="pp-time__stop' + (k < now ? ' is-past' : k === now ? ' is-now' : '') + '"' +
          (k === now ? ' aria-current="step"' : '') + '><i></i><b>Day ' + t.day + '</b><span>' + weekday(t.day).slice(0, 3) + ', ' + t.when + '</span></button>' +
          (k === now ? '<p class="pp-time__desc">' + t.line + '</p>' : '') +
          /* day 1: the kit as it arrives, phone and all */
          (k === now && k === 0 ? '<img class="pp-time__kit" src="assets/study-kit.webp" alt="The study kit, opened: a bracelet, a patch, a scale, a blood pressure cuff and monitor, and the phone showing the app.">' : '');
      }).join('') + '</div>' +
      '<p class="pp-time__line">' + s.line + '</p>' +
      '<div class="pp-time__go">' +
        (prev ? '<button type="button" data-k="' + (now - 1) + '">‹ Day ' + prev.day + '</button>' : '<span></span>') +
        (next ? '<button type="button" data-k="' + (now + 1) + '">Day ' + next.day + ' ›</button>' : '<span></span>') +
      '</div>';
  }
  function go(k) {
    now = k;
    done = (STOPS[k].pre || []).slice();
    dayDone = false;
    cuffDone = false;
    setupDone = false;
    window.ptAnchor(STOPS[k].at, STOPS[k].draw);
    draw();
  }
  bar.addEventListener('click', function (e) {
    var b = e.target.closest('[data-k]');
    if (b) go(+b.getAttribute('data-k'));
  });
  draw();
  // A comment deep link restores the day in the timeline as well as the phone.
  document.addEventListener('pr-feedback-open-screen', function (event) {
    var day = Number(String(event.detail && event.detail.screen || '').split(':')[3]);
    var k = STOPS.findIndex(function (s) { return s.day === day; });
    if (k < 0 || k === now) return;
    now = k; done = []; dayDone = false; cuffDone = false; draw();
  }, true);

  /* the page shows once the themed phone is up, with the plain one gone */
  var from = Date.now();
  (function ready() {
    var up = document.querySelector('.td-ph .u-scr'), plain = document.getElementById('pt-phone');
    if ((up && getComputedStyle(plain).display === 'none') || Date.now() - from > 3000) document.body.classList.remove('is-loading');
    else setTimeout(ready, 16);
  })();
})();
