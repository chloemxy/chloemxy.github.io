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

  window.ptScreen = function (id, html) {
    html = prev(id, html);
    if (typeof html !== 'string') return html;
    var base = String(id).replace(/@\d+$/, '');
    if (base === '2A') html = edit(html, preview);
    if (base === '1B') html = edit(html, overview);
    if (html.indexOf('j-step__t') >= 0) html = edit(html, step);
    return html;
  };
})();
