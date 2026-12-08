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

  window.ptScreen = function (id, html) {
    html = prev(id, html);
    if (typeof html !== 'string') return html;
    var base = String(id).replace(/@\d+$/, '');
    if (base === '2A') html = edit(html, preview);
    if (base === '1B') html = edit(html, overview);
    if (html.indexOf('j-step__t') >= 0) html = edit(html, step);
    if (html.indexOf('j-cks--ring') >= 0) html = edit(html, today);
    if (html.indexOf('j-road2') >= 0) html = edit(html, roadmap);
    return html;
  };
})();
