/* 北窗光 中文首页首屏（定稿）：克制的入场（无外部库） */
(function () {
  var q = function (s) { return document.querySelector(s); };
  var qa = function (s) { return Array.prototype.slice.call(document.querySelectorAll(s)); };
  var capture = new URLSearchParams(location.search).has('capture');
  var reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  var pow = function (n) { return { out: function (t) { return 1 - Math.pow(1 - t, n); }, inOut: function (t) { return t < .5 ? Math.pow(2 * t, n) / 2 : 1 - Math.pow(2 - 2 * t, n) / 2; } }; };
  var P2 = pow(3), P3 = pow(4);
  var lin = function (t) { return t; };
  var clamp = function (v) { return v < 0 ? 0 : v > 1 ? 1 : v; };
  var k = function (t, s, d, e) { return (e || lin)(clamp((t - s) / d)); };

  var pre = q('.zh-pre'), pf = q('.zh-pre .pf'), pt1 = q('.zh-pre .pt1'), pt2 = q('.zh-pre .pt2'), pn = q('.zh-pre .pn'), pnum = q('.zh-pre .pn b');
  var type = q('.zh-type'), nav = q('.zh-nav'), smalls = qa('.zh-s');
  var g1 = q('.g1'), g2 = q('.g2'), g3 = q('.g3');
  var T = { count: 0.3, dark: 2.0, collapse: 3.3, reveal: 3.8, ui: 4.6 };
  T.total = 6.0;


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

  function clip(p, d) { if (p >= 1) return 'none'; var v = (100 - 100 * p); return d === 'v' ? 'inset(0 0 ' + v + '% 0)' : 'inset(0 ' + v + '% 0 0)'; }

  function render(t) {
    // 载入：小字淡入 + 计数
    pt1.style.opacity = k(t, 0.2, 0.5) * (1 - k(t, T.dark, 0.5));
    pn.style.opacity = k(t, 0.2, 0.4) * (1 - k(t, T.dark, 0.4));
    pnum.textContent = Math.round(100 * k(t, T.count, 1.7, P2.inOut)) + '%';
    // 变深色，换字
    pf.style.opacity = k(t, T.dark, 0.8, P2.inOut);
    pt2.style.opacity = k(t, T.dark + 0.45, 0.45) * (1 - k(t, T.collapse - 0.15, 0.25));
    // 纵向收成一线，再淡出
    var c = k(t, T.collapse, 0.9, P3.inOut);
    var ph = pre; ph.style.transformOrigin = '50% 50%';
    ph.style.transform = 'scaleY(' + (1 - 0.996 * c).toFixed(4) + ')';
    ph.style.opacity = 1 - k(t, T.collapse + 0.9, 0.2);
    ph.style.display = t >= T.collapse + 1.1 ? 'none' : '';
    // 大字：淡入并轻微上移
    var r = k(t, T.reveal, 1.1, P2.out);
    type.style.opacity = r;
    type.style.transform = r >= 1 ? 'none' : 'translate3d(0,' + (2.2 * (1 - r)).toFixed(2) + 'vh,0)';
    // 细线逐条画出
    g1.style.clipPath = clip(k(t, T.reveal + 0.1, 0.9, P3.out), 'v');
    g2.style.clipPath = clip(k(t, T.reveal + 0.25, 0.9, P3.out), 'v');
    g3.style.clipPath = clip(k(t, T.reveal + 0.4, 0.9, P3.out), 'h');
    // 导航与小字
    nav.style.opacity = k(t, T.ui, 0.6, P2.out);
    smalls.forEach(function (el, i) { el.style.opacity = k(t, T.ui + 0.12 * i, 0.6, P2.out); });
    document.body.classList.toggle('is-locked', t < T.total);
  }
  function settle() { pre.style.display = 'none'; type.style.opacity = 1; nav.style.opacity = 1; smalls.forEach(function (e) { e.style.opacity = 1; }); [g1, g2, g3].forEach(function (g) { g.style.clipPath = 'none'; }); document.body.classList.remove('is-locked'); }

  var ready = (document.fonts && document.fonts.ready) ? document.fonts.ready : Promise.resolve();
  ready.then(function () {
    window.__zhHero = { T: T, total: T.total, seek: render };
    var seen = false; try { seen = sessionStorage.getItem('zhHeroShown') === '1' && !/[?&]intro=1/.test(location.search); } catch (e) {}
    var sw = viaSwitch();
    if (reduce || (seen && !capture && !sw)) { settle(); return; }
    if (capture) { render(0); return; }
    try { sessionStorage.setItem('zhHeroShown', '1'); } catch (e) {}
    var t0 = performance.now();
    (function loop(now) { var t = (now - t0) / 1000; render(t); if (t < T.total) requestAnimationFrame(loop); })(t0);
  });
})();
