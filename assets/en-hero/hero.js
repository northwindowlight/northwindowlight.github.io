/* North Window Light English home hero: restrained intro (no external libraries) */
(function () {
  if (/[?&]m=b(?:&|$)/.test(location.search)) document.documentElement.classList.add('en-m-b');
  var q = function (s) { return document.querySelector(s); };
  var qa = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var capture = new URLSearchParams(location.search).has('capture');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var pow = function (n) { return { out: function (t) { return 1 - Math.pow(1 - t, n); }, inOut: function (t) { return t < .5 ? Math.pow(2 * t, n) / 2 : 1 - Math.pow(2 - 2 * t, n) / 2; } }; };
  var P2 = pow(3), P3 = pow(4);
  var lin = function (t) { return t; };
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var k = function (t, s, d, e) { return (e || lin)(clamp((t - s) / d)); };

  var pre = q('.en-pre'), pf = q('.en-pre .pf'), pt1 = q('.en-pre .pt1'), pt2 = q('.en-pre .pt2'), pn = q('.en-pre .pn'), pnum = q('.en-pre .pn b');
  var type = q('.en-type'), nav = q('.en-nav'), smalls = qa('.en-s');
  var g1 = q('.g1'), g2 = q('.g2'), g3 = q('.g3');

  // Timeline (seconds). Fast burst, slow crawl, snap; quick collapse; two words slide in, a pause, then "Light" lands as the accent.
  var T = { count: 0.3, dark: 2.0, collapse: 3.0, reveal: 3.25, light: 4.05, ui: 4.9 };
  T.total = 6.0;

  var expoOut = function (t) { return t >= 1 ? 1 : 1 - Math.pow(2, -10 * t); };
  var backOut = function (t) { var c = 1.4, u = t - 1; return 1 + (c + 1) * u * u * u + c * u * u; };
  var mix = function (a, b, t) { return Math.round(a + (b - a) * t); };
  var INK = [27, 23, 19], ACC = [194, 56, 31];

  // Language switch: the link that changes language marks the next home load, so the intro plays again.
  // Returning to the home page inside the same visit still skips the intro.
  var SW = 'nwlLangSwitch';
  var homePath = function (p) { return p.replace(/index\.html$/, ''); };
  qa('a[hreflang]').forEach(function (a) {
    a.addEventListener('click', function () {
      try { sessionStorage.setItem(SW, JSON.stringify({ to: homePath(a.pathname), t: Date.now() })); } catch (e) {}
    });
  });
  function viaSwitch() {
    try {
      var v = JSON.parse(sessionStorage.getItem(SW) || 'null');
      sessionStorage.removeItem(SW);
      return !!v && v.to === homePath(location.pathname) && Date.now() - v.t < 20000;
    } catch (e) { return false; }
  }


  // Letters: each word is split into letters so they can arrive one after another. Pair kerning is measured once
  // and restored as a margin, so the settled word looks the same as ordinary text.
  var words = [];
  function splitWords() {
    var cv = document.createElement('canvas').getContext('2d');
    [['.en-type .w1', 'L', -1], ['.en-type .w2', 'R', 1], ['.en-type .w3 em', 'U', 0]].forEach(function (d, wi) {
      var el = q(d[0]); if (!el) return;
      var txt = el.textContent, cs = getComputedStyle(el), per = 200;
      cv.font = cs.fontStyle + ' ' + cs.fontWeight + ' ' + per + 'px ' + cs.fontFamily;
      el.textContent = '';
      var ls = [];
      for (var i = 0; i < txt.length; i++) {
        var s = document.createElement('span'); s.className = 'l'; s.textContent = txt[i];
        if (i > 0) {
          var kern = (cv.measureText(txt[i - 1] + txt[i]).width - cv.measureText(txt[i - 1]).width - cv.measureText(txt[i]).width) / per;
          s.style.marginLeft = kern.toFixed(4) + 'em';
          if (wi === 1 && i === 3) { var br = document.createElement('b'); br.className = 'brk'; el.appendChild(br); s.className = 'l f'; }
        }
        el.appendChild(s); ls.push(s);
      }
      words.push({ dir: d[1], letters: ls });
    });
  }
  // per-word motion: start time, stagger, duration, easing
  var M = [
    { s: T.reveal,       d: 0.060, u: 1.05, e: expoOut, rev: false },   // North: slides in from the left, first letter leads
    { s: T.reveal + 0.15, d: 0.050, u: 1.05, e: expoOut, rev: true },    // Window: slides in from the right, last letter leads
    { s: T.light,        d: 0.075, u: 1.20, e: backOut, rev: false }     // Light: rises from below with a small overshoot
  ];
  function drawWords(t) {
    words.forEach(function (w, wi) {
      var m = M[wi], n = w.letters.length;
      w.letters.forEach(function (l, i) {
        var j = m.rev ? n - 1 - i : i;
        var u = k(t, m.s + j * m.d, m.u), p = m.e(u);
        if (u >= 1) { l.style.transform = ''; l.style.opacity = ''; l.style.color = ''; return; }
        var x = 0, y = 0;
        if (w.dir === 'L') x = -0.95 * (1 - p);
        else if (w.dir === 'R') x = 0.95 * (1 - p);
        else y = 0.62 * (1 - p);
        l.style.transform = 'translate3d(' + x.toFixed(4) + 'em,' + y.toFixed(4) + 'em,0)';
        l.style.opacity = Math.min(1, u * 3.2).toFixed(3);
        if (w.dir === 'U') { var c = k(u, 0.1, 0.7); l.style.color = 'rgb(' + mix(INK[0], ACC[0], c) + ',' + mix(INK[1], ACC[1], c) + ',' + mix(INK[2], ACC[2], c) + ')'; }
      });
    });
  }
  function clearWords() { words.forEach(function (w) { w.letters.forEach(function (l) { l.style.transform = ''; l.style.opacity = ''; l.style.color = ''; }); }); }

  function clip(p, d) { if (p >= 1) return 'none'; var v = (100 - 100 * p); return d === 'v' ? 'inset(0 0 ' + v + '% 0)' : 'inset(0 ' + v + '% 0 0)'; }

  function render(t) {
    // loader: small text, then a counter that bursts, crawls and snaps to 100
    pt1.style.opacity = k(t, 0.2, 0.5) * (1 - k(t, T.dark - 0.05, 0.35));
    pn.style.opacity = k(t, 0.2, 0.4) * (1 - k(t, T.dark, 0.3));
    var cnt = t < 1.0 ? 0.72 * P2.out(k(t, T.count, 0.7)) : t < 1.85 ? 0.72 + 0.24 * k(t, 1.0, 0.85) : 0.96 + 0.04 * P2.out(k(t, 1.85, 0.2));
    pnum.textContent = Math.round(100 * cnt) + '%';
    // panel turns dark, the studio name appears and tightens
    pf.style.opacity = k(t, T.dark, 0.6, P2.inOut);
    pt2.style.opacity = k(t, T.dark + 0.4, 0.4) * (1 - k(t, T.collapse - 0.2, 0.2));
    pt2.style.letterSpacing = (0.16 - 0.12 * k(t, T.dark + 0.4, 0.8, P2.out)).toFixed(3) + 'em';
    // panel collapses to a line, then fades
    var c = k(t, T.collapse, 0.8, P3.inOut);
    pre.style.transformOrigin = '50% 50%';
    pre.style.transform = 'scaleY(' + (1 - 0.996 * c).toFixed(4) + ')';
    pre.style.opacity = 1 - k(t, T.collapse + 0.8, 0.15);
    pre.style.display = t >= T.collapse + 0.95 ? 'none' : '';
    // big words
    type.style.opacity = t >= T.reveal ? 1 : 0;
    drawWords(t);
    // grid lines draw in one by one
    g1.style.clipPath = clip(k(t, T.reveal + 0.65, 0.9, P3.out), 'v');
    g2.style.clipPath = clip(k(t, T.reveal + 0.8, 0.9, P3.out), 'v');
    g3.style.clipPath = clip(k(t, T.reveal + 0.95, 0.9, P3.out), 'h');
    // nav and small text rise in
    var kn = k(t, T.ui, 0.55, P2.out);
    nav.style.opacity = kn; nav.style.transform = kn >= 1 ? 'none' : 'translate3d(0,' + (-8 * (1 - kn)).toFixed(2) + 'px,0)';
    smalls.forEach(function (el, i) { var s = k(t, T.ui + 0.1 + 0.11 * i, 0.6, P2.out); el.style.opacity = s; el.style.transform = s >= 1 ? 'none' : 'translate3d(0,' + (10 * (1 - s)).toFixed(2) + 'px,0)'; });
    document.body.classList.toggle('is-locked', t < T.total);
  }
  function settle() { pre.style.display = 'none'; type.style.opacity = 1; clearWords(); nav.style.opacity = 1; nav.style.transform = 'none'; smalls.forEach(function (e) { e.style.opacity = 1; e.style.transform = 'none'; }); [g1, g2, g3].forEach(function (g) { g.style.clipPath = 'none'; }); document.body.classList.remove('is-locked'); }

  var ready = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
  ready.then(function () {
    splitWords();
    window.__enHero = { T: T, total: T.total, seek: render };
    var seen = false; try { seen = sessionStorage.getItem('enHeroShown') === '1' && !/[?&]intro=1/.test(location.search); } catch (e) {}
    var sw = viaSwitch();
    if (reduce || (seen && !capture && !sw)) { settle(); return; }
    if (capture) { render(0); return; }
    try { sessionStorage.setItem('enHeroShown', '1'); } catch (e) {}
    var t0 = performance.now();
    (function loop(now) { var t = (now - t0) / 1000; render(t); if (t < T.total) requestAnimationFrame(loop); })(t0);
  });
})();
