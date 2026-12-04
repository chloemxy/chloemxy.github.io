
(function () {

  var SKIP = '.j-sb, .j-lock__t, .j-lock__d, svg, .pr-seg, .j-hi, .u-earn__b, .j-sk__n';
  var CLASSES = /\bts-[ab][1-8]\b/g;

  var ownText = function (e) {
    for (var n = e.firstChild; n; n = n.nextSibling) if (n.nodeType === 3 && n.nodeValue.trim()) return true;
    return false;
  };


  var TITLE = '.u-nav b, .j-rd__t, .u-lead--big, .j-wel__t b, .j-q__t, .j-hc__w, .u-num';
  var isTitle = function (e) { return e.matches(TITLE) || !!e.closest('.u-nav b, .j-wel__t b'); };


  function before(c, e) {
    var size = parseFloat(c.fontSize), bold = parseInt(c.fontWeight, 10) >= 550;
    var sharp = /Sharp Sans|Jakarta/i.test(c.fontFamily);
    if (c.textTransform === 'uppercase') return 6;
    if (sharp || size >= 14.5) return size >= 19.5 && isTitle(e) ? 1 : 2;
    if (size >= 10.25) return bold ? 4 : 3;
    return bold ? 6 : 5;
  }


  function after(c, e) {
    var size = parseFloat(c.fontSize), bold = parseInt(c.fontWeight, 10) >= 550;
    var sharp = /Sharp Sans|Jakarta/i.test(c.fontFamily);
    if ((sharp || size >= 17.5) && isTitle(e)) return 1;
    if (sharp || size >= 17.5) return 2;
    if (size >= 12.5) return 2;
    if (size >= 10.6) return bold ? 3 : 4;
    return bold ? 5 : 6;
  }

  window.tsApply = function (root, scale) {
    if (!root) return;
    var els = [].filter.call(root.querySelectorAll('*'), function (e) {
      return ownText(e) && !e.closest(SKIP);
    });
    if (scale === 'after') {

      els.forEach(function (e) {
        [].slice.call(e.classList).forEach(function (c) { if (/^ts-b[1-8]$/.test(c)) e.classList.remove(c); });
      });
    }
    var prefix = scale === 'after' ? 'ts-a' : 'ts-b';

    var plan = els.filter(function (e) { return !new RegExp('\\b' + prefix + '[1-8]\\b').test(e.className); })
      .map(function (e) { var c = getComputedStyle(e); return [e, scale === 'after' ? after(c, e) : before(c, e)]; });

    var line = root.querySelector('.j-dd__l');
    plan.forEach(function (p) {
      if (line && p[0].matches('.j-got span')) {
        var m = plan.filter(function (q) { return q[0] === line; })[0];
        if (m) p[1] = m[1];
      }
    });
    plan.forEach(function (p) { p[0].classList.add(prefix + p[1]); });
  };
})();
