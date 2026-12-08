/* The final key screens (Figma "Final key screens · Design system", 8 Dec 2026),
   laid over the validated prototype: each screen's HTML passes through here
   after timeline.js has had it. Points only, never the price version. */
(function () {
  var prev = window.ptScreen || function (id, h) { return h; };

  var css = document.createElement('style');
  css.textContent = [
    /* the voicemail line wraps on the phone's width, as in Figma */
    '#pt#pt .pr .j-cop .j-cop__alt, #pt#pt .j-cop__alt { white-space: normal !important; }',
    '.j-bt { grid-template-columns: minmax(0, 1fr); }',
    /* on the error screen the study group card sits in a box (07, 20) */
    '#pt .j-bt .j-tm { grid-template-columns: minmax(0, 1fr); margin-left: -8px; margin-right: -8px; border: 1px solid var(--line, #E5E5EA); border-radius: 14px; padding: 0 8px 8px; }',
    '#pt .j-bt .j-tm .j-co--help { border-top: 0 !important; }',
    '#pt .j-co--help div em { white-space: normal !important; }',
    /* contact cards: Message without the chat icon, so each line fits on one row (Chloe, 8 Dec 2026) */
    '#pt .j-co--help .j-co__msg svg { display: none !important; }',
    /* readings tiles: the unit smaller than the value with a space before
       it, and air between icon, value and label (Chloe, 8 Dec 2026) */
    '#pt .j-wk__v > span { row-gap: 3px !important; }',
    '#pt .j-wk__v > span b small { font-size: 8px !important; font-weight: 400 !important; color: var(--ink-2) !important; margin-left: 3px !important; }',
    '#pt .j-wk__v > span em .fg-dot { margin-right: 4px !important; }',
    /* Vitals tiles: name on top, value, time, status (Figma 21, 20c) */
    '#pt .fg-db__k { display: block; grid-column: 1 / -1; font-style: normal; font-size: 10px; font-weight: 600; color: var(--ink); margin-bottom: 2px; }',
    '#pt .fg-db__st { display: flex; align-items: center; gap: 4px; grid-column: 1 / -1; text-decoration: none; font-size: 9px; color: #1E7A3C; margin-top: 4px; }',
    '#pt .fg-db__st--bad { color: #C62828; font-weight: 600; cursor: pointer; }',
    '#pt .fg-db__st--bad s { width: 6px; height: 6px; border-radius: 50%; background: #C62828; flex: none; }',
    '#pt#pt .j-db.fg-bad-tile { background: #FDECEC !important; box-shadow: inset 0 0 0 1px #F2B8B5 !important; }',
    '#pt .fg-dbs .j-db__ic { top: 26px !important; }',
    '#pt .fg-dbs .fg-db__k { white-space: normal !important; font-size: 9.5px !important; line-height: 1.25 !important; }',
    '#pt .fg-dbs .j-db--ecg .j-db__ic { top: 36px !important; }',
    '#pt#pt#pt .j-dbs > .j-db > i { white-space: normal !important; overflow: visible !important; }',
    '#pt#pt .fg-dbs .j-db > i, #pt#pt .fg-dbs .fg-db__st { overflow: visible !important; text-overflow: clip !important; }',
    '#pt#pt .fg-dbs .j-db > i, #pt .fg-dbs .fg-db__st { white-space: normal !important; font-size: 8px !important; line-height: 1.3 !important; }',
    '#pt .fg-vsub { margin: 2px 0 10px; }',
    /* blood pressure: the status pill, the threshold, the week's average */
    '#pt .fg-pill { display: inline-flex; align-items: center; gap: 4px; padding: 2px 8px; border-radius: 99px; background: #E3F4E8; color: #1E7A3C; font-size: 9.5px; font-weight: 600; white-space: nowrap; }',
    '#pt .fg-pill s { width: 5px; height: 5px; border-radius: 50%; background: currentColor; }',
    '#pt .fg-pill.is-warn { background: #FDF0DC; color: #9A5B0B; }',
    '#pt .fg-bpok { margin: 10px 0 4px; padding: 10px 12px; border-radius: 10px; background: var(--lavender-soft, #E6F4F1); text-align: center; display: grid; gap: 6px; }',
    '#pt .fg-bpok p { margin: 0; display: flex; align-items: center; justify-content: center; gap: 6px; font-size: 9.5px; color: var(--ink-2); }',
    '#pt .fg-bpok em { font-style: normal; white-space: nowrap; }',
    '#pt#pt .j-rn2__c { flex-wrap: wrap !important; overflow: visible !important; row-gap: 5px !important; }',
    '#pt .fg-bpok b { color: var(--ink); }',
    '#pt .fg-band { margin: 10px 0 2px; }',
    '#pt .fg-band__bar { position: relative; display: grid; grid-template-columns: 55fr 25fr 20fr; gap: 2px; height: 5px; }',
    '#pt .fg-band__bar i { border-radius: 3px; }',
    '#pt .fg-band__bar i:nth-child(1) { background: #2E9E55; } #pt .fg-band__bar i:nth-child(2) { background: #E39A2D; } #pt .fg-band__bar i:nth-child(3) { background: #D23F3F; }',
    '#pt .fg-band__bar b { position: absolute; top: 50%; width: 10px; height: 10px; margin: -5px 0 0 -5px; border-radius: 50%; background: #fff; box-shadow: 0 0 0 2px var(--ink); }',
    '#pt .fg-band__k { display: grid; grid-template-columns: 55fr 25fr 20fr; margin: 4px 0 0; font-size: 8px; color: var(--ink-2); text-align: center; }',
    '#pt .fg-band__t { margin: 4px 0 0; font-size: 9px; color: var(--ink-2); }',
    '#pt .fg-seg { display: grid; grid-template-columns: repeat(3, 1fr); padding: 2px; margin: 10px 0 6px; border-radius: 99px; background: #F1F0EE; font-size: 9px; text-align: center; }',
    '#pt .fg-seg span { padding: 4px 0; border-radius: 99px; color: var(--ink-2); cursor: pointer; }',
    '#pt .fg-seg span.is-on { background: #fff; color: var(--purple, #0F766E); font-weight: 600; }',
    '#pt .fg-tag { display: block; width: max-content; margin-top: 2px; padding: 1px 6px; border-radius: 99px; background: var(--lavender-soft, #E6F4F1); color: var(--purple, #0F766E); font-size: 8px; }',
    '#pt .fg-trhd { margin-bottom: 4px; }',
    /* month report: the summary and Share with your doctor */
    '#pt .fg-sum { margin: 10px 0 8px; padding: 10px 12px; border-radius: 10px; background: var(--lavender-soft, #E6F4F1); }',
    '#pt .fg-sum b { display: block; font-size: 10.5px; font-weight: 600; color: var(--ink); margin-bottom: 3px; }',
    '#pt .fg-sum p { margin: 0; font-size: 9.5px; line-height: 1.45; color: var(--ink-2); }',
    '#pt .fg-share { margin: 0 0 10px; text-align: center; }',
    '#pt .fg-share__b { display: flex; justify-content: center; width: 100%; box-sizing: border-box; }',
    '#pt .fg-share p { margin: 4px 0 0; font-size: 8.5px; color: var(--ink-2); }',
    '#pt .j-rps .fg-db__st { margin-top: 2px; }',
    '#pt#pt .j-rps__t > em { white-space: normal !important; overflow: visible !important; text-overflow: clip !important; }',
    /* Day 85: the impact line, and the month 3 banner over the readings */
    '#pt .fg-impact { display: flex; align-items: center; gap: 8px; margin: 12px 0 4px; font-size: 10px; color: var(--ink-2); }',
    '#pt .fg-impact i { width: 14px; height: 14px; flex: none; display: grid; }',
    '#pt .fg-impact svg { width: 14px; height: 14px; fill: var(--ink-2); }',
    '#pt .fg-m3 { display: flex; align-items: center; gap: 8px; padding: 8px 10px; border-radius: 12px 12px 0 0; background: var(--lavender-soft, #E6F4F1); }',
    '#pt .fg-m3 + .j-wk { border-top-left-radius: 0 !important; border-top-right-radius: 0 !important; margin-top: 0 !important; }',
    '#pt .fg-m3 span { flex: 1; min-width: 0; }',
    '#pt .fg-m3 b { display: block; font-size: 10.5px; font-weight: 600; color: var(--purple, #0F766E); }',
    '#pt .fg-m3 em { display: block; font-style: normal; font-size: 9.5px; color: var(--ink-2); }',
    '#pt .fg-m3 s { text-decoration: none; font-size: 9.5px; font-weight: 600; color: var(--purple, #0F766E); white-space: nowrap; cursor: pointer; }',
    '#pt .fg-m3 u { text-decoration: none; margin-left: 3px; }',
    '#pt#pt .fg-m3 s, #pt#pt .fg-m3 s u { font-size: 9px !important; }',
    '#pt#pt .fg-m3 b { white-space: nowrap; }',
    /* the renewal card's outline, as in Figma */
    '#pt .j-rnw { border: 1px solid #E8A33D !important; border-radius: 14px; }',
    /* Roadmap folds: week 1 closes to its line, the others open on a tap */
    '#pt .j-st.fg-fold { cursor: pointer; }',
    '#pt .j-st.fg-fold:not(.is-open) .j-st__note, #pt .j-st.fg-wk1:not(.is-open) .j-st__tasks { display: none !important; }',
    '#pt .j-st.fg-fold.is-open .j-chev.is-down { transform: rotate(-90deg); }',
    /* roadmap rows: a narrower icon column and padding, so the task name
       and its minutes never run into each other */
    '#pt .j-st__tasks > span { grid-template-columns: 20px minmax(0, 1fr) auto !important; column-gap: 4px !important; padding-left: 5px !important; }',
    '#pt .j-st__tasks > span:not(.is-tap) { padding-right: 5px !important; }',
    '#pt .j-st__tasks > span > b { white-space: nowrap; }',
    /* week 1, closed: a plain row, as in Figma 13b */
    '#pt .j-st.fg-wk1:not(.is-open) { background: none !important; box-shadow: none !important; }',
    /* weeks 2 to 4, open: the same box as week 1 */
    '#pt .j-st.fg-wk24.is-open { background: #FAFAF9; border-radius: 12px; padding: 10px 16px 12px; margin: 4px -16px; box-shadow: inset 0 0 0 1px #A8DDD3; }',
    '#pt .j-st.fg-wk24 .j-st__tasks span { background: var(--white); }',
    /* the step count under the bar, where the title was */
    '.j-step__t.fg-count { font-weight: 600 !important; color: var(--ink) !important; }'
  ].join('\n');
  document.head.appendChild(css);

  function edit(html, fn) {
    var t = document.createElement('template');
    t.innerHTML = html;
    fn(t.content);
    return t.innerHTML;
  }
  function el(h) { var t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; }

  /* 02 First month preview: one sentence for the time, what you wear apart
     from what you do, and the bracelet worn every day */
  function preview(c) {
    var chart = c.querySelector('.j-efc');
    var spot = chart && (chart.closest('.j-spot') || chart);
    var hd = c.querySelector('.u-body > .j-hd');
    if (hd && !c.querySelector('.fg-time')) hd.insertAdjacentElement('afterend', el('<p class="j-sub fg-time">Week 1 takes about 40 minutes in total. After that, about 20 minutes a week.</p>'));
    if (spot) spot.remove();
    var list = c.querySelector('.j-crs--rcpt'), k = c.querySelector('p.j-helps__k');
    if (!list || !k) return;
    var rows = [].slice.call(list.querySelectorAll('.j-cr'));
    var wear = el('<div class="j-crs j-crs--rcpt fg-wearlist"></div>');
    rows.forEach(function (r) {
      var name = r.querySelector('.j-cr__t b');
      if (!name || !/^(Patch|Bracelet)$/.test(name.textContent.trim())) return;
      if (name.textContent.trim() === 'Bracelet') {
        var em = r.querySelector('em');
        if (em) { em.textContent = 'Every day'; em.classList.add('fg-every'); }
      }
      wear.appendChild(r);
    });
    var tip = c.querySelector('.j-efn__tip');
    if (tip) {
      var info = tip.querySelector('.j-info');
      if (info) info.remove();
      var b = tip.querySelector('b');
      if (b) b.textContent = 'Keep the study phone by your bed at night so your data can sync.';
      tip.classList.add('fg-tip');
      wear.appendChild(tip);
    }
    k.insertAdjacentElement('beforebegin', el('<p class="j-helps__k fg-wear">What you’ll wear</p>'));
    k.insertAdjacentElement('beforebegin', wear);
  }

  /* 03 Setup overview: the study group card, as in Help */
  function overview(c) {
    var dr = c.querySelector('.u-thumb .j-co--help');
    if (!dr || /Dana/.test(dr.textContent)) return;
    var alt = dr.nextElementSibling && dr.nextElementSibling.classList.contains('j-cop') ? dr.nextElementSibling : null;
    var w = document.createElement('div');
    w.innerHTML = groupCard();
    if (alt) alt.remove();
    var kids = [].slice.call(w.children);
    kids.forEach(function (k) { dr.parentNode.insertBefore(k, dr); });
    dr.remove();
  }

  /* 04–07: what to do is the large title, the step count sits under the bar */
  function step(c) {
    var nav = c.querySelector('.u-nav b'), t = c.querySelector('.j-step__t');
    if (!nav || !t || !/^Step \d of 6$/.test(nav.textContent.trim())) return;
    var what = t.textContent.trim(), count = nav.textContent.trim();
    nav.textContent = what;
    nav.classList.add('fg-steptitle');
    t.textContent = count;
    t.classList.remove('u-lead');
    t.classList.add('fg-count');
  }

  /* 09–12 Today: one blood pressure a day, so the second one goes; on the
     renewal day, Impact is a line, not a task, and the month 3 banner links
     to the earlier reports */
  var IMPACT = '<svg viewBox="0 -960 960 960" aria-hidden="true"><path d="M640-440 474-602q-31-30-52.5-66.5T400-748q0-55 38.5-93.5T532-880q32 0 60 13.5t48 36.5q20-23 48-36.5t60-13.5q55 0 93.5 38.5T880-748q0 43-21 79.5T807-602L640-440Zm0-112 109-107q19-19 35-40.5t16-48.5q0-22-15-37t-37-15q-14 0-26.5 5.5T700-778l-60 72-60-72q-9-11-21.5-16.5T532-800q-22 0-37 15t-15 37q0 27 16 48.5t35 40.5l109 107ZM280-220l278 76 238-74q-5-9-14.5-15.5T760-240H558q-27 0-43-2t-33-8l-93-31 22-78 81 27q17 5 40 8t68 4q0-11-6.5-21T578-354l-234-86h-64v220ZM40-80v-440h304q7 0 14 1.5t13 3.5l235 87q33 12 53.5 42t20.5 66h80q50 0 85 33t35 87v40L560-60l-280-78v58H40Zm80-80h80v-280h-80v280Z"/></svg>';
  function today(c) {
    [].forEach.call(c.querySelectorAll('.j-ck'), function (r) {
      var b = r.querySelector('b');
      if (b && /^Second blood pressure/.test(b.textContent.trim())) r.remove();
    });
    /* completed rows show the value only, no time (Figma 09) */
    [].forEach.call(c.querySelectorAll('.j-ck.is-done em'), function (e) { e.textContent = e.textContent.replace(/,\s*\d{1,2}:\d\d\s?[AP]M$/, ''); });
    /* parts the notes point at */
    var h = c.querySelector('p.fg-h'); if (h && /Today/.test(h.textContent)) h.classList.add('fg-tasks');
    [].forEach.call(c.querySelectorAll('.fg-chip'), function (p) { if (/ to [A-Z]/.test(p.textContent)) p.classList.add('fg-pts'); });
    var q = c.querySelector('.j-tvc .j-ch__t b'); if (q) q.classList.add('fg-qotd');
    if (!c.querySelector('.j-rnw') || c.querySelector('.fg-impact')) return;
    var list = c.querySelector('.j-cks--ring');
    if (list) list.insertAdjacentElement('afterend', el('<p class="fg-impact"><i>' + IMPACT + '</i>Your impact report opens in 5 days.</p>'));
    var wk = c.querySelector('.j-wk');
    if (wk) wk.insertAdjacentElement('beforebegin', el('<div class="fg-m3"><span><b>Month 3 report</b><em>Ready in 5 days, from your own readings</em></span>' +
      '<s role="button" data-tap="view:15D">See months 1 and 2<u aria-hidden="true">›</u></s></div>'));
  }

  /* 13 Roadmap: every stage with more to it folds, with a ⌄; weeks 2 to 4
     open on what carries on after week 1 (13b) */
  var CHEV = '<svg class="j-chev is-down" viewBox="0 0 10 10" aria-hidden="true"><path d="M3.6 1.8 6.8 5 3.6 8.2"></path></svg>';
  function roadmap(c) {
    var st = [].slice.call(c.querySelectorAll('.j-road2 > .j-st'));
    var dc = c.querySelector('.j-day'); if (dc) dc.classList.add('fg-day');
    var wk1 = st.filter(function (s) { return s.classList.contains('is-now'); })[0];
    var tasks = wk1 && wk1.querySelector('.j-st__tasks');
    function fold(s, open, own) {
      s.classList.add('fg-fold');
      if (!own) s.classList.add('is-fold');
      if (open) s.classList.add('is-open');
      s.setAttribute('data-tap', 'toggle');
      s.setAttribute('role', 'button');
      var m = s.querySelector('.j-st__m');
      if (m && !m.querySelector('.j-chev')) m.innerHTML = CHEV;
    }
    st.forEach(function (s) {
      var name = (s.querySelector('.j-st__t b') || {}).textContent || '';
      if (s === wk1) { fold(s, true, true); s.classList.add('fg-wk1'); }
      if (s === wk1) [].forEach.call(s.querySelectorAll('.j-st__tasks em'), function (e) { if (/day 7/.test(e.textContent)) e.classList.add('fg-patchrow'); });
      else if (name === 'Weeks 2 to 4' && tasks && !s.querySelector('.j-st__tasks')) {
        var box = tasks.cloneNode(true);
        [].forEach.call(box.querySelectorAll('span'), function (sp) {
          var b = sp.querySelector(':scope > b');
          if (b && /^(Patch|Your heart rhythm)/.test(b.textContent)) sp.remove();
        });
        s.appendChild(el('<p class="j-st__note">Every week, days 8 to 28</p>'));
        s.appendChild(box);
        fold(s, false);
        s.classList.add('fg-wk24');
      }
      else if (name === 'Your report' && !s.querySelector('.j-st__tasks')) {
        s.appendChild(el('<div class="j-st__tasks"><span><b>Your month 1 report</b><i></i><em>About 3 minutes to read</em></span></div>'));
        fold(s, false);
      }
    });
  }

  /* 21 Vitals: each tile named, with a green dot when in range; the ECG
     says where it comes from; a day-by-day history row. 20c: on day 2,
     while the bracelet isn't syncing, the heart-rate tile turns red */
  function day() { var s = document.querySelector('.pp-time__stop[aria-current]'); return s ? +s.getAttribute('data-k') : -1; }
  function vitals(c) {
    var dbs = c.querySelector('.j-dbs');
    if (!dbs || dbs.classList.contains('fg-dbs')) return;
    dbs.classList.add('fg-dbs');
    var hd = c.querySelector('.u-body > .j-hd');
    if (hd) hd.insertAdjacentElement('afterend', el('<p class="j-sub fg-vsub">Showing all 90 days. Tap a tile to see its history.</p>'));
    var NAME = { 'Blood pressure': 'Blood pressure', 'Weight': 'Weight', 'Resting HR': 'Heart rate' };
    var warn = day() === 1 && !window.ptSyncFixed;
    [].forEach.call(dbs.querySelectorAll('.j-db'), function (t) {
      var lab = t.getAttribute('aria-label') || '', b = t.querySelector('b'), i = t.querySelector('i');
      var name = NAME[lab] || (/^Heart rhythm/.test(lab) ? 'Heart rhythm (ECG)' : '');
      if (name) t.insertBefore(el('<em class="fg-db__k">' + name + '</em>'), t.firstChild);
      var v = b ? b.firstChild && b.firstChild.nodeType === 3 ? b.firstChild.textContent.trim() : '' : '';
      var bp = /^(\d+)\/(\d+)$/.exec(v), ok = false;
      if (lab === 'Blood pressure' && bp) ok = +bp[1] < 120 && +bp[2] < 80;
      if (lab === 'Resting HR' && /^\d+$/.test(v)) ok = +v >= 50 && +v <= 100;
      if (lab === 'Resting HR' && warn) {
        t.classList.add('fg-bad-tile');
        if (b && b.firstChild && b.firstChild.nodeType === 3) b.firstChild.textContent = '—';
        if (i) i.textContent = 'Last synced 8 hours ago';
        t.appendChild(el('<u class="fg-db__st fg-db__st--bad" role="button" data-tap="view:ts-1"><s></s>Not syncing · Fix it ›</u>'));
        return;
      }
      if (ok) t.appendChild(el('<u class="fg-db__st fg-db__ok"><s class="fg-dot" aria-hidden="true"></s>Normal</u>'));
      if (/^Heart rhythm/.test(lab) && i) i.textContent = i.textContent.replace(/^Ready on day (\d+)$/, 'From your patch, ready on day $1');
    });
    var rl = c.querySelector('.j-rcpt__l');
    if (rl && !rl.querySelector('.fg-hist')) rl.insertBefore(el('<div class="j-rcpt__r fg-hist" role="button" data-tap="view:res.v2-3-streak-full"><span>Day-by-day history</span><b>See any day</b></div>'), rl.firstChild);
  }

  /* where a blood pressure sits: Normal below 120/80, Slightly high to
     129/80, High above */
  function bpBand(s, d) { return s < 120 && d < 80 ? 'Normal' : s < 130 && d < 80 ? 'Slightly high' : 'High'; }

  /* 15 Blood pressure · Done: a Normal pill with the threshold and this
     week's average, in place of the change since yesterday; chips without
     emoji */
  function bpDone(c) {
    var g = c.querySelector('.j-gauge__v'), yd = c.querySelector('.j-yd');
    if (!g || !yd) return;
    var n = [].map.call(g.querySelectorAll('p b'), function (b) { return +b.textContent; });
    var band = bpBand(n[0], n[1]);
    var l = c.querySelector('.j-rd__l'); if (l) l.textContent = 'Recorded, your 6th this week.';
    yd.replaceWith(el('<div class="fg-bpok"><p><span class="fg-pill' + (band === 'Normal' ? '' : ' is-warn') + '"><s></s>' + band + '</span><em>Normal is below 120/80</em></p>' +
      '<p class="fg-bpok__avg">Your average this week: <b>120/78</b></p></div>'));
    [].forEach.call(c.querySelectorAll('.j-rn2__chip > i'), function (i) { i.remove(); });
  }

  /* 22 Vitals · Blood pressure: the top bar with Help; the latest reading
     on a Normal / Slightly high / High bar; Week, Month, 3 months; what you
     were doing beside a reading */
  function bpTrend(c) {
    var top = c.querySelector('.j-trv__top');
    if (!top || c.querySelector('.fg-band')) return;
    var v = (top.querySelector('.j-trv__n') || {}).textContent || '', m = /(\d+)\s*\/\s*(\d+)/.exec(v);
    if (!m) return;
    var s = +m[1], d = +m[2], band = bpBand(s, d);
    var vs = top.querySelector('.j-trv__vs');
    if (vs) vs.replaceWith(el('<span class="fg-pill' + (band === 'Normal' ? '' : ' is-warn') + '"><s></s>' + band + '</span>'));
    /* the marker: Normal fills the first half of the bar (to 120), Slightly
       high to 130, High the rest (to 150) */
    var pos = Math.max(2, Math.min(98, s < 120 ? (s - 90) / 30 * 55 : s < 130 ? 55 + (s - 120) / 10 * 25 : 80 + (s - 130) / 20 * 20));
    var rng = c.querySelector('.j-trv__rng');
    var bar = el('<div class="fg-band"><div class="fg-band__bar"><i></i><i></i><i></i><b style="left:' + pos.toFixed(1) + '%"></b></div>' +
      '<p class="fg-band__k"><span>Normal</span><span>Slightly high</span><span>High</span></p>' +
      '<p class="fg-band__t">Normal is below 120/80. ' + (band === 'Normal' ? 'Yours is within it.' : 'Yours is just above it.') + '</p></div>');
    if (rng) rng.replaceWith(bar); else top.after(bar);
    var ch = c.querySelector('.j-trv__ch');
    if (ch) ch.before(el('<div class="fg-seg" role="tablist"><span class="is-on" role="tab" onclick="this.parentNode.querySelectorAll(\'span\').forEach(function(x){x.classList.toggle(\'is-on\',x===this)},this)">Week</span>' +
      '<span role="tab" onclick="this.parentNode.querySelectorAll(\'span\').forEach(function(x){x.classList.toggle(\'is-on\',x===this)},this)">Month</span>' +
      '<span role="tab" onclick="this.parentNode.querySelectorAll(\'span\').forEach(function(x){x.classList.toggle(\'is-on\',x===this)},this)">3 months</span></div>'));
    var TAGS = ['Stressed', 'Had coffee', '', 'Just moved'];
    [].forEach.call(c.querySelectorAll('.j-raw tbody tr'), function (tr, k) {
      var td = tr.querySelector('td'); if (td && TAGS[k]) td.appendChild(el('<span class="fg-tag">' + TAGS[k] + '</span>'));
    });
  }

  /* every reading history (tr-*) gets the top bar with Help (Figma 02 top
     bar, 22) */
  function trHead(c) {
    var nav = c.querySelector('.u-body > .j-trv__nav'), un = c.querySelector('.u-body > .u-nav');
    if (!nav || !un || c.querySelector('.fg-trhd')) return;
    var hd = el('<div class="j-hd fg-trhd"></div>');
    nav.before(hd); hd.appendChild(nav); hd.appendChild(un);
    nav.classList.add('j-back');
    var acts = nav.querySelector('.j-trv__acts'); if (acts) acts.remove();
    un.appendChild(el('<span class="j-help" data-tap="sheet:help3">Help</span>'));
  }

  /* 23 Month report: a written summary first, Share with your doctor, the
     four measures as averages with their usual range and a green dot when
     normal, and What we collected at the bottom */
  var KEEP = ['Blood pressure', 'Weight', 'Resting heart rate', 'Highest heart rate'];
  function report(c) {
    var rps = c.querySelector('.j-rps'), rpad = c.querySelector('.j-rpad');
    if (!rps || !rpad || c.querySelector('.fg-sum')) return;
    var val = {};
    [].forEach.call(rps.querySelectorAll('.j-rps__t'), function (t) {
      var k = (t.querySelector('em') || {}).textContent || '', b = t.querySelector('b'), i = t.querySelector('i');
      if (KEEP.indexOf(k) < 0) { t.remove(); return; }
      var v = b && b.firstChild && b.firstChild.nodeType === 3 ? b.firstChild.textContent.trim() : '';
      val[k] = v;
      t.querySelector('em').textContent = k + ' · average';
      if (i) i.textContent = 'Usual range ' + i.textContent.trim();
      var bp = /^(\d+)\/(\d+)$/.exec(v), ok = false;
      if (k === 'Blood pressure' && bp) ok = +bp[1] < 120 && +bp[2] < 80;
      if (k === 'Resting heart rate' && /^\d+$/.test(v)) ok = +v >= 50 && +v <= 100;
      if (ok) t.appendChild(el('<u class="fg-db__st fg-db__ok"><s class="fg-dot" aria-hidden="true"></s>Normal</u>'));
    });
    [].forEach.call(c.querySelectorAll('.j-rpm'), function (m) {
      var k = (m.querySelector('.j-rpm__h b') || {}).textContent || '';
      if (KEEP.indexOf(k) < 0) m.remove();
    });
    var felt = c.querySelector('.j-rpq2'); if (felt) felt.remove();
    var who = c.querySelector('.j-rpwho');
    var tip = who && who.nextElementSibling && who.nextElementSibling.classList.contains('j-spot__tip') ? who.nextElementSibling : who;
    var m = (c.querySelector('.u-nav b') || {}).textContent || '', n = (/Month (\d+)/.exec(m) || [])[1] || '1';
    var wt = parseFloat(val['Weight']) || 0, bpOk = /^(\d+)\/(\d+)$/.exec(val['Blood pressure'] || '');
    var sum = el('<div class="fg-sum"><b>Your ' + (n === '1' ? 'first' : n === '2' ? 'second' : 'third') + ' month</b><p>You finished the month without missing a day. Your blood pressure averaged ' + (val['Blood pressure'] || '') +
      (bpOk && +bpOk[1] < 120 && +bpOk[2] < 80 ? ', which is in the normal range,' : ',') + ' and your weight held steady at about ' + Math.round(wt) + ' lb. Your resting heart rate averaged ' + (val['Resting heart rate'] || '') + ' bpm.' +
      (n === '3' ? '' : ' Next month’s report will show how these change over time.') + '</p></div>');
    var share = el('<div class="fg-share"><span class="u-btn u-btn--ghost fg-share__b" role="button" data-tap="sheet:rp.share">Share with your doctor</span><p>You choose exactly who gets it. Print or send to MyChart.</p></div>');
    if (tip) { tip.after(sum); sum.after(share); }
    var k = c.querySelector('.j-rpk'), ft = c.querySelector('.j-rpft');
    if (k && ft) { ft.before(k); ft.before(rpad); }
    var sh = c.querySelector('.j-rpsh'); if (sh) { var st = sh.nextElementSibling; sh.remove(); }
    var ico = c.querySelector('.j-rp__sh'); if (ico) ico.remove();
  }

  window.ptScreen = function (id, html) {
    html = prev(id, html);
    if (typeof html !== 'string') return html;
    var base = String(id).replace(/@\d+$/, '');
    if (base === '2A') html = edit(html, preview);
    if (base === '1B') html = edit(html, overview);
    if (html.indexOf('j-step__t') >= 0) html = edit(html, step);
    if (html.indexOf('j-cks--ring') >= 0) html = edit(html, today);
    if (html.indexOf('j-road2') >= 0) html = edit(html, roadmap);
    if (html.indexOf('j-dbs') >= 0) html = edit(html, vitals);
    if (html.indexOf('j-yd__ts') >= 0) html = edit(html, bpDone);
    if (html.indexOf('j-rpad') >= 0) html = edit(html, report);
    if (/^tr-/.test(base)) html = edit(html, trHead);
    if (base === 'tr-bp') html = edit(html, bpTrend);
    return html;
  };
})();
