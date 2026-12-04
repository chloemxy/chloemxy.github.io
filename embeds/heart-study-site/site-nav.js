/* ==========================================================================
   Site navigation: the one source for every page's top bar.
   Each page has <nav class="topnav"></nav>, then data.js and site-nav.js, in
   its header; this fills the nav in place, before the page paints. Links a
   page already put in its nav (its own sections) move into a "This page"
   dropdown at the end. Deliverables and the week pill come from data.js, so
   they follow the Friday status update on every page.
   To add a concepts version or an interviewee, add a line below.
   ========================================================================== */

(function () {
  /* the one prototype this framework keeps: the white-labelled interview app */
  var CONCEPTS = [
    [null, 'Prototype v01'],
    [null, 'Prototype v02'],
    [null, 'Prototype v03'],
    [null, 'Prototype v04'],
    [null, 'Prototype v05'],
    [null, 'Prototype v06'],
    [null, 'Interview prototype'],
  ];
  var CONCEPTS_MAIN = '#';

  /* Interview rounds. Each person is [slug, name]; their notes live in
     interviews.js (R1) and interviews-r2.js (R2), with the same slugs. */
  var ROUNDS = [
    { name: 'Round 1', note: '· sessions', href: 'interviews.html', people: [
      ['p1', 'Participant 1'], ['p2', 'Participant 2'], ['p3', 'Participant 3'], ['p4', 'Participant 4'],
      ['p5', 'Participant 5'], ['p6', 'Participant 6'], ['p7', 'Participant 7'],
    ] },
    { name: 'Round 2', note: '· sessions', page: 'interview-r2.html', extraFirst: true, people: [
      ['t1', 'Tester 1'], ['t2', 'Tester 2'], ['t3', 'Tester 3'], ['t4', 'Tester 4'], ['t5', 'Tester 5'],
      ['t6', 'Tester 6'], ['t7', 'Tester 7'], ['t8', 'Tester 8'], ['t9', 'Tester 9'], ['t10', 'Tester 10'],
    ], extra: [['prototype.html', 'Interview prototype']] },
  ];

  /* the nav before this script (data.js sits between them) */
  var nav = document.currentScript.previousElementSibling;
  while (nav && !nav.classList.contains('topnav')) nav = nav.previousElementSibling;
  if (!nav) return;

  /* the page's name, the same locally (/x.html) and on Vercel's clean URLs (/x) */
  var page = (location.pathname.split('/').pop() || 'index').replace(/\.html$/, '') + '.html';
  var onIndex = page === 'index.html';
  var esc = function (s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); };
  var link = function (href, text, cls) { return '<a' + (cls ? ' class="' + cls + '"' : '') + ' href="' + esc(href) + '">' + text + '</a>'; };
  var dd = function (href, label, items, current, menuCls) {
    return '<div class="topnav__dd">' +
      '<a class="topnav__dd-btn' + (current ? ' is-current' : '') + '" href="' + esc(href) + '" aria-haspopup="true">' + label + '</a>' +
      '<div class="topnav__menu' + (menuCls ? ' ' + menuCls : '') + '">' + items.join('') + '</div></div>';
  };

  var ownLinks = nav.querySelectorAll('a');
  var own = Array.prototype.map.call(ownLinks, function (a) { return link(a.getAttribute('href'), esc(a.textContent)); });

  /* the home page's sections, in the order they sit on the page */
  var home = function (id) { return (onIndex ? '' : 'index.html') + '#' + id; };
  /* Deliverables: each one with something to open links to it; the rest show
     when they're due. An embed (a Figma deck) opens in the home page's modal
     (app.js reads #deliverable-N) */
  var dlv = typeof DELIVERABLES !== 'undefined' ? DELIVERABLES : [];
  var deliverables = dlv.map(function (d) {
    var label = '<span class="topnav__n">' + d.n + '</span>' + esc(d.name);
    if (d.embed) return link(home('deliverable-' + d.n), label, 'topnav__dl');
    return d.href ? link(d.href, label, 'topnav__dl')
      : '<span class="topnav__dl is-soon" aria-disabled="true">' + label + '<em>' + esc(d.due || '') + '</em></span>';
  });
  var withPage = dlv.filter(function (d) { return d.href; });
  var latestDlv = withPage.length ? withPage.reduce(function (a, d) { return +d.n > +a.n ? d : a; }).href : home('deliverables');
  var sections = link(home('schedule'), 'Schedule') +
    (deliverables.length ? dd(latestDlv, 'Deliverables', deliverables, dlv.some(function (d) { return d.href === page; }), 'topnav__menu--dl')
      : link(home('deliverables'), 'Deliverables'));

  /* Interviews reads as current on any page its menu lists (the interview prototype included) */
  var ivPages = ['interviews.html', 'interview.html', 'interview-r2.html'];
  ROUNDS.forEach(function (r) { (r.extra || []).forEach(function (p) { ivPages.push(p[0]); }); });
  /* a column per round, side by side */
  var interviews = [];
  ROUNDS.forEach(function (r) {
    var col = [];
    var head = esc(r.name) + ' <span>' + esc(r.note) + '</span>';
    col.push(r.href ? link(r.href, head, 'topnav__round') : '<span class="topnav__round is-soon" aria-disabled="true">' + head + '</span>');
    var people = function () {
      (r.people || []).forEach(function (p) { col.push(link((r.page || 'interview.html') + '#' + p[0], esc(p[1]), 'topnav__sub')); });
    };
    var extra = function () {
      (r.extra || []).forEach(function (p) {
        var a = link(p[0], esc(p[1]), 'topnav__sub');
        col.push(p[2] === 'tab' ? a.replace('<a ', '<a target="_blank" rel="noopener" ') : a);
      });
    };
    /* a round can list its extra links (the prototype) above its people */
    if (r.extraFirst) { extra(); people(); } else { people(); extra(); }
    interviews.push('<div class="topnav__col">' + col.join('') + '</div>');
  });

  var concepts = CONCEPTS.map(function (c) { return c[0] ? link(c[0], esc(c[1])) : '<span class="topnav__dl is-soon" aria-disabled="true">' + esc(c[1]) + '</span>'; });

  nav.innerHTML = sections +
    dd('#', 'Interviews', ROUNDS.map(function (r) { return '<div class="topnav__col">' + '<span class="topnav__round is-soon" aria-disabled="true">' + esc(r.name) + '</span>' + r.people.map(function (p) { return '<span class="topnav__sub is-soon" aria-disabled="true">[' + esc(p[1]) + ' notes]</span>'; }).join('') + '</div>'; }), false, 'topnav__menu--cols') +
    dd(CONCEPTS_MAIN, 'Prototype', concepts, CONCEPTS.some(function (c) { return c[0] === page; })) +
    (own.length ? dd(ownLinks[0].getAttribute('href'), 'This page', own) : '');

  /* the week pill on every page (on the home page app.js fills it too) */
  if (!document.getElementById('weekpill') && typeof PROJECT !== 'undefined') {
    var pill = document.createElement('div');
    pill.className = 'weekpill';
    pill.id = 'weekpill';
    pill.textContent = PROJECT.currentWeek ? 'Week ' + PROJECT.currentWeek + ' / ' + PROJECT.totalWeeks : 'Not started';
    nav.after(pill);
  }

  /* the page's own entry in a menu reads as current */
  Array.prototype.forEach.call(nav.querySelectorAll('.topnav__menu a'), function (a) {
    if (a.getAttribute('href') === page) a.setAttribute('aria-current', 'page');
  });
})();
