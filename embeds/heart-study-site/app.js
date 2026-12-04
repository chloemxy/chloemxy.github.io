/* ==========================================================================
   Rendering only. All content lives in data.js. Edit that, not this.
   ========================================================================== */
(function () {
  'use strict';

  var $ = function (id) { return document.getElementById(id); };
  var esc = function (s) {
    return String(s).replace(/[&<>"]/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c];
    });
  };

  /* Status vocabulary → label + chip modifier. Keep in step with data.js.
     Three states only: not started, in progress, delivered. Any item with an
     href shows a button instead of a chip: "View deliverable" once it is
     delivered, "View draft" while it is still in progress. `cta` overrides
     the label; an embed always reads "View deliverable". */
  var STATUS = {
    'not-started': ['Not started', 'neutral'],
    'in-progress': ['In progress', 'active'],
    'delivered':   ['Delivered',   'done'],
  };
  function chip(status) {
    var s = STATUS[status] || STATUS['not-started'];
    return '<span class="chip chip--' + s[1] + '">' + s[0] + '</span>';
  }
  function statusCell(d) {
    /* an embed opens in the modal at the foot of this page; an href is an
       ordinary link to a page on this site */
    if (d.embed) {
      return '<button type="button" class="btn-view" data-n="' + esc(d.n) + '" data-embed="' + esc(d.embed) + '"' +
        ' data-embed-title="' + esc(d.name) + '"' +
        ' data-embed-note="' + esc(d.embedNote || '') + '"' +
        ' data-embed-href="' + esc(d.embedHref || '') + '">View deliverable</button>';
    }
    if (!d.href) return chip(d.status);
    var ext = /^https?:/.test(d.href) ? ' target="_blank" rel="noopener"' : '';
    return '<a class="btn-view" href="' + esc(d.href) + '"' + ext + '>' +
      esc(d.cta || (d.status === 'delivered' ? 'View deliverable' : 'View draft')) + '</a>';
  }
  /* Unset values render as visible gaps, never as invented content. */
  function fill(v, placeholder) {
    return v ? esc(v) : '<span class="blank">' + (placeholder || '·') + '</span>';
  }

  var N = PROJECT.totalWeeks;
  var now = PROJECT.currentWeek;

  /* ------------------------------- hero ------------------------------- */
  $('weekpill').textContent = now ? 'Week ' + now + ' / ' + N : 'Not started';

  $('hero-lede').innerHTML = fill(PROJECT.lede, 'Project summary not set');

  if ($('team') && typeof TEAM !== 'undefined') {
    $('team').innerHTML = TEAM.map(function (m) {
      return '<li class="team__m">' +
        '<img class="team__photo" src="' + esc(m.photo) + '" alt="" width="40" height="40">' +
        '<span class="team__txt"><span class="team__name">' + esc(m.name) + '</span>' +
        '<span class="team__role">' + esc(m.role) + '</span></span>' +
      '</li>';
    }).join('');
  }

  $('stats').innerHTML = STATS.map(function (s) {
    return '<div class="stat">' +
      '<div class="stat__k">' + esc(s.k) + '</div>' +
      '<div class="stat__v' + (s.v === '·' ? ' is-empty' : '') + '">' + esc(s.v) +
        (s.unit ? ' <small>' + esc(s.unit) + '</small>' : '') + '</div>' +
      '<div class="stat__n">' + esc(s.note || '') + '</div>' +
    '</div>';
  }).join('');

  /* ----------------------------- timeline ----------------------------- */
  $('schedule-title').textContent = 'Project timeline';
  $('schedule-dek').textContent = PROJECT.scheduleIsDraft
    ? 'Draft schedule. The phase split below is a placeholder until the SOW is signed, ' +
      'then this chart follows its week-by-week schedule table.'
    : (PROJECT.scheduleDek || '');

  (function timeline() {
    var out = [];
    $('timeline').style.setProperty('--weeks', N);

    /* week ruler */
    var ruler = ['<div class="tl__rowlabel">Week</div>'];
    var MON = ['JAN','FEB','MAR','APR','MAY','JUN','JUL','AUG','SEP','OCT','NOV','DEC'];
    var start = PROJECT.startDate ? new Date(PROJECT.startDate + 'T12:00:00') : null;
    for (var w = 1; w <= N; w++) {
      var date = '';
      if (start) {
        var d = new Date(start.getTime() + (w - 1) * 7 * 864e5);
        date = '<small>' + ('0' + d.getDate()).slice(-2) + ' ' + MON[d.getMonth()] + '</small>';
      }
      ruler.push('<div class="tl__wk' + (w === now ? ' is-now' : '') + '">' + w + date + '</div>');
    }
    out.push('<div class="tl__ruler">' + ruler.join('') + '</div>');

    /* one bar row per phase, plus an SOW-stated range as a hatched ghost if it differs */
    PHASES.forEach(function (p) {
      var cells = [
        '<div class="tl__rowlabel"><b>Phase ' + p.n + '</b>' + fill(p.name) + '</div>',
        '<div class="tl__bar tl__bar--' + p.id + '" style="grid-column:' +
          (p.weeks[0] + 1) + '/' + (p.weeks[1] + 2) + '">' +
          'Weeks ' + p.weeks[0] + '–' + p.weeks[1] + '</div>',
      ];
      if (p.sowWeeks && (p.sowWeeks[0] !== p.weeks[0] || p.sowWeeks[1] !== p.weeks[1])) {
        cells.push('<div class="tl__bar tl__bar--ghost" style="grid-column:' +
          (p.sowWeeks[0] + 1) + '/' + (p.sowWeeks[1] + 2) +
          ';align-self:end"><b>SOW Timeline section: weeks ' +
          p.sowWeeks[0] + '–' + p.sowWeeks[1] + '</b></div>');
      }
      out.push('<div class="tl__row">' + cells.join('') + '</div>');
    });

    /* activity blocks */
    if (WEEK_BLOCKS.length) {
      var acts = ['<div class="tl__rowlabel" style="align-self:start;padding-top:12px">' +
                  '<b>Activities</b>per the project timeline</div>'];
      WEEK_BLOCKS.forEach(function (b) {
        acts.push('<div class="tl__act" style="grid-column:' +
          (b.weeks[0] + 1) + '/' + (b.weeks[1] + 2) + '">' +
          '<b>WK ' + b.weeks[0] + '–' + b.weeks[1] + '</b>' + b.items.map(function (it) {
            if (typeof it === 'string') return esc(it);
            var t = it[1];
            /* a number jumps to that deliverable's row, a *.html target opens
               that page, anything else is a section id on this page */
            var href = typeof t === 'number' ? '#deliv-' + t
                     : /\.html($|#)/.test(t) ? t
                     : '#' + t;
            return '<a class="tl__link" href="' + esc(href) + '">' + esc(it[0]) + '</a>';
          }).join('. ') + '</div>');
      });
      out.push('<div class="tl__row" style="align-items:stretch;margin-top:18px">' + acts.join('') + '</div>');
    }

    /* "you are here" line through the middle of the current week.
       160px is the fixed row-label column; the rest is N equal weeks. */
    if (now) {
      out.push('<div class="tl__now" style="left:calc(160px + (100% - 160px) * ' +
               ((now - 0.5) / N) + ')"><span>Week ' + now + '</span></div>');
    }

    $('timeline').innerHTML = out.join('');

    var legend = [
      '<span><i style="background:var(--indigo)"></i>Phase 1' + (PHASES[0].name ? ' · ' + esc(PHASES[0].name.split(' ')[0]) : '') + '</span>',
      '<span><i style="background:var(--purple)"></i>Phase 2' + (PHASES[1].name ? ' · ' + esc(PHASES[1].name.split(' ')[0]) : '') + '</span>',
      '<span><i style="background:var(--purple-light)"></i>Phase 3' + (PHASES[2].name ? ' · ' + esc(PHASES[2].name.split(' ')[0]) : '') + '</span>',
    ];
    if (PHASES.some(function (p) { return p.sowWeeks; })) {
      legend.push('<span><i style="background:repeating-linear-gradient(45deg,var(--lavender) 0 4px,transparent 4px 8px);border:1px solid var(--lavender)"></i>Phase range as stated in the SOW Timeline section</span>');
    }
    $('timeline-legend').innerHTML = legend.join('');
  })();

  /* ------------------------------ phases ------------------------------ */
  /* The Phases section was removed from index.html on 24.SEP.2026. PHASES is
     kept in data.js because the timeline bars are built from it. */
  if ($('phases-dek')) $('phases-dek').textContent = PROJECT.researchQuestion
    ? 'Research question: ' + PROJECT.researchQuestion
    : 'Research question and phase objectives land here once the SOW is final.';

  if ($('phases-grid')) $('phases-grid').innerHTML = PHASES.map(function (p) {
    var acts = p.activities.length
      ? p.activities.map(function (a) { return '<li>' + esc(a) + '</li>'; }).join('')
      : '<li class="is-blank">Activities not set</li>';
    return '<div class="card">' +
      '<div class="card__hd"><h3>' + p.n + '. ' + esc(p.name) + '</h3>' + chip(p.status) + '</div>' +
      '<p class="card__obj">' + fill(p.objective, 'Objective not set') + '</p>' +
      '<ul class="card__list">' + acts + '</ul>' +
      '<div class="card__foot">Weeks ' + p.weeks[0] + '–' + p.weeks[1] +
        (p.deliverables.length ? ' · ' + p.deliverables.length + ' deliverables' : '') + '</div>' +
    '</div>';
  }).join('');

  /* ---------------------------- interviews ---------------------------- */
  /* Inline **bold** is the only markup interviews.js strings may carry. */
  var rich = function (s) { return esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>'); };

  if (typeof R1 !== 'undefined') {
    $('r1-title').textContent = R1.title;
    $('r1-dek').textContent = R1.dek;

    $('r1-objs').innerHTML = R1.objectives.map(function (o) {
      return '<li><b>' + esc(o.title) + '</b><span>' + esc(o.note) + '</span></li>';
    }).join('');

    $('r1-people').innerHTML = R1_PARTICIPANTS.map(function (p, i) {
      var demo = [p.age, p.gender, p.income].filter(Boolean).join(', ');
      return '<a class="card card--link" href="interview.html#' + esc(p.slug) + '">' +
        '<div class="card__hd"><h3>' + esc(p.name) + '</h3>' +
          '<span class="card__idx">S' + (i + 1) + '</span></div>' +
        '<p class="card__meta">' + fill(demo, 'Demographics not recorded') +
          (p.handle && p.handle !== p.name ? '<br>' + esc(p.handle) : '') +
          (p.pid ? ' (' + esc(p.pid) + ')' : '') + '</p>' +
        '<p class="card__obj">' + rich(p.headline) + '</p>' +
        '<div class="card__tags">' + p.tags.map(function (t) {
          return '<span class="tag">' + esc(t) + '</span>'; }).join('') + '</div>' +
        '<div class="card__foot">Read notes →</div>' +
      '</a>';
    }).join('');

    $('r1-themes').innerHTML = R1_THEMES.map(function (t, i) {
      return '<div class="theme"><span class="theme__n">' + (i + 1 < 10 ? '0' : '') + (i + 1) + '</span>' +
        '<div><h4>' + esc(t.title) + '</h4><p>' + rich(t.body) + '</p></div></div>';
    }).join('');
  }

  /* --------------------------- deliverables --------------------------- */
  $('deliv-body').innerHTML = DELIVERABLES.length
    ? DELIVERABLES.map(function (d) {
        return '<tr id="deliv-' + d.n + '">' +
          '<td class="num">' + d.n + '</td>' +
          '<td class="nm">' + fill(d.name, 'Deliverable not set') + (d.note ? '<small>' + esc(d.note) + '</small>' : '') + '</td>' +
          '<td class="dim">' + fill(d.phase) + '</td>' +
          '<td>' + statusCell(d) + '</td>' +
          '<td>' + fill(d.due, 'not set') + '</td>' +
        '</tr>';
      }).join('')
    : '<tr><td class="empty" colspan="5">Contracted deliverables will be listed here once the SOW is signed.</td></tr>';

  /* --------------------- deliverable embed modal ---------------------- */
  /* The frame's src is only set when the modal opens and is cleared when it
     closes, so a heavy Figma frame never loads on page view and stops when
     dismissed. <dialog> gives us Esc, focus trapping and the backdrop. */
  (function embedModal() {
    var dlg = $('dvm');
    if (!dlg) return;
    var frame = $('dvm-iframe');

    function open(btn) {
      $('dvm-title').textContent = btn.getAttribute('data-embed-title') || '';
      var note = btn.getAttribute('data-embed-note') || '';
      $('dvm-note').textContent = note;
      $('dvm-note').hidden = !note;
      var out = btn.getAttribute('data-embed-href') || '';
      $('dvm-out').href = out || '#';
      $('dvm-out').hidden = !out;
      frame.src = btn.getAttribute('data-embed');
      if (dlg.showModal) { dlg.showModal(); } else { dlg.setAttribute('open', ''); }
    }
    function close() {
      if (dlg.close) { dlg.close(); } else { dlg.removeAttribute('open'); }
    }

    $('deliv-body').addEventListener('click', function (e) {
      var btn = e.target.closest('[data-embed]');
      if (btn) { e.preventDefault(); open(btn); }
    });
    $('dvm-x').addEventListener('click', close);
    /* click on the backdrop, which is the dialog element itself */
    dlg.addEventListener('click', function (e) { if (e.target === dlg) close(); });
    /* stop the frame loading once dismissed, however it was dismissed; drop
       a #deliverable-N address so the same link opens it again */
    dlg.addEventListener('close', function () {
      frame.src = 'about:blank';
      if (/^#deliverable-\d+$/.test(location.hash)) history.replaceState(null, '', location.pathname + location.search + '#deliverables');
    });

    /* the Deliverables menu links an embed as index.html#deliverable-N */
    function fromHash() {
      var m = location.hash.match(/^#deliverable-(\d+)$/);
      if (!m) return;
      var btn = $('deliv-body').querySelector('[data-embed][data-n="' + m[1] + '"]');
      if (!btn) return;
      btn.scrollIntoView({ block: 'center' });
      open(btn);
    }
    window.addEventListener('hashchange', fromHash);
    fromHash();
  })();

  /* ------------------------------ resources --------------------------- */
  if ($('res-body') && typeof RESOURCES !== 'undefined') {
    $('res-body').innerHTML = RESOURCES.map(function (r) {
      return '<tr>' +
        '<td class="nm">' + esc(r.name) +
          (r.note ? '<small>' + esc(r.note) + '</small>' : '') + '</td>' +
        '<td>' + (r.href
          ? '<a class="btn-view" href="' + esc(r.href) + '">Open</a>'
          : '<span class="blank">·</span>') + '</td>' +
      '</tr>';
    }).join('');
  }

  /* --------------------------- business goals ------------------------- */
  if ($('goals-grid') && typeof GOALS !== 'undefined') {
    $('goals-grid').innerHTML = GOALS.map(function (g) {
      return '<div class="bg-c' + (g.tier === 'mission' ? ' bg-c--mission' : '') + '">' +
        /* `tier` and `assumed` stay in data.js as the record; the labels were
           dropped from the card on 24.SEP.2026. `tier` still drives the
           dark treatment on the two leading goals. */
        '<span class="bg-c__n">0' + g.n + '</span>' +
        '<h3>' + fill(g.name, 'Goal not set') + '</h3>' +
        /* simplified 06.OCT.2026: the card shows `short` only; `d` and `ux`
           stay in data.js as the record. */
        '<p>' + fill(g.short || g.d) + '</p>' +
      '</div>';
    }).join('');
  }

  /* ------------------------------- design ----------------------------- */
  /* The Design and prototypes section was removed from index.html on
     23.SEP.2026. DESIGN_LINKS is kept in data.js, so re-adding the section's
     markup is enough to bring the cards back. */
  if ($('design-grid')) $('design-grid').innerHTML = DESIGN_LINKS.map(function (d) {
    var live = d.live && d.href;
    return '<div class="stub' + (live ? ' stub--live' : '') + '">' +
      '<h3>' + esc(d.name) + '</h3>' +
      '<p>' + esc(d.note) + '</p>' +
      (live
        ? '<a class="stub__link" href="' + esc(d.href) + '">Open →</a>'
        : '<span class="stub__link">' + esc(d.unlocks) + '</span>') +
    '</div>';
  }).join('');

  /* ------------------------------- footer ----------------------------- */
  $('foot-left').innerHTML =
    '<span>' + esc('Last updated · ' + (PROJECT.lastUpdated || '·') +
      (PROJECT.updatedBy ? ' · ' + PROJECT.updatedBy : '')) + '</span>' +
    (PROJECT.contactEmail
      ? '<a class="foot__mail" href="mailto:' + esc(PROJECT.contactEmail) + '">' + esc(PROJECT.contactEmail) + '</a>'
      : '');
})();
