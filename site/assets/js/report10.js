/* Tawsiya report v10: motion and interactions. The report is complete without this file. */
(function () {
  'use strict';
  var root = document.querySelector('.rx');
  if (!root) return;
  var still = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (!still && 'IntersectionObserver' in window) root.classList.add('js');

  /* count-up numbers */
  function count(el) {
    var to = +el.getAttribute('data-count'); if (isNaN(to)) return;
    if (still) { el.textContent = to; return; }
    var t0 = null, d = 1400;
    function step(t) { if (!t0) t0 = t; var p = Math.min(1, (t - t0) / d), e = 1 - Math.pow(1 - p, 3); el.textContent = Math.round(to * e); if (p < 1) requestAnimationFrame(step); }
    el.textContent = '0'; requestAnimationFrame(step);
  }

  /* reveal + counters */
  var items = root.querySelectorAll('.rv');
  if (root.classList.contains('js')) {
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (!e.isIntersecting) return;
        e.target.classList.add('in');
        e.target.querySelectorAll('[data-count]').forEach(count);
        io.unobserve(e.target);
      });
    }, { rootMargin: '0px 0px -8% 0px' });
    items.forEach(function (el) { io.observe(el); });
  } else items.forEach(function (el) { el.classList.add('in'); });

  /* score dial on the cover */
  var arc = root.querySelector('.rx-arc'), big = root.querySelector('.rx-gauge-n b[data-count]');
  if (arc && !still) {
    var v = arc.getAttribute('data-v');
    arc.setAttribute('stroke-dasharray', '0 100');
    setTimeout(function () { arc.setAttribute('stroke-dasharray', v + ' 100'); if (big) count(big); }, 350);
  }

  /* contents: highlight the chapter in view */
  var links = root.querySelectorAll('.rx-toc a');
  if (links.length && 'IntersectionObserver' in window) {
    var map = {}; links.forEach(function (a) { map[a.getAttribute('href').slice(1)] = a; });
    var cio = new IntersectionObserver(function (es) {
      es.forEach(function (e) { if (e.isIntersecting) { links.forEach(function (a) { a.classList.remove('on'); }); var a = map[e.target.id]; if (a) a.classList.add('on'); } });
    }, { rootMargin: '-45% 0px -50% 0px' });
    root.querySelectorAll('[data-ch]').forEach(function (s) { cio.observe(s); });
  }

  /* question filter */
  var f = root.querySelector('.rx-filter');
  if (f) f.addEventListener('click', function (e) {
    var b = e.target.closest('button'); if (!b) return;
    f.querySelectorAll('button').forEach(function (x) { x.setAttribute('aria-pressed', x === b ? 'true' : 'false'); });
    var want = b.getAttribute('data-f');
    root.querySelectorAll('.rx-qc').forEach(function (c) { c.hidden = want !== 'all' && c.getAttribute('data-named') !== want; if (!c.hidden) c.classList.add('in'); });
  });

  /* save as PDF: open every finding first, restore afterwards */
  var opened = [];
  window.addEventListener('beforeprint', function () {
    root.querySelectorAll('.rv').forEach(function (el) { el.classList.add('in'); });
    root.querySelectorAll('details:not([open])').forEach(function (d) { d.open = true; opened.push(d); });
  });
  window.addEventListener('afterprint', function () { opened.forEach(function (d) { d.open = false; }); opened = []; });
  root.querySelectorAll('[data-rx-print]').forEach(function (b) { b.addEventListener('click', function () { window.print(); }); });

  /* copy link */
  root.querySelectorAll('[data-rx-copy]').forEach(function (b) {
    b.addEventListener('click', function () {
      var t = b.getAttribute('data-rx-copy'), label = b.textContent;
      var done = function () { b.textContent = b.getAttribute('data-done') || label; setTimeout(function () { b.textContent = label; }, 1800); };
      if (navigator.clipboard) navigator.clipboard.writeText(t).then(done, function () { window.prompt('', t); });
      else window.prompt('', t);
    });
  });

  /* kit: copy buttons */
  root.querySelectorAll('[data-copy-target]').forEach(function (b) {
    b.addEventListener('click', function () {
      var el = document.getElementById(b.getAttribute('data-copy-target')); if (!el) return;
      var label = b.textContent, done = function () { b.textContent = b.getAttribute('data-done') || label; setTimeout(function () { b.textContent = label; }, 1800); };
      var sel = function () { var r = document.createRange(); r.selectNodeContents(el); var s = getSelection(); s.removeAllRanges(); s.addRange(r); };
      if (navigator.clipboard) navigator.clipboard.writeText(el.textContent).then(done, sel); else sel();
    });
  });

  /* action plan: tick steps; progress is remembered on this device only */
  var key = 'tw-steps-' + (root.getAttribute('data-report') || ''), boxes = root.querySelectorAll('[data-step]'), prog = root.querySelector('.rx-progress');
  var saved = {}; try { saved = JSON.parse(localStorage.getItem(key) || '{}') || {}; } catch (e) {}
  function tally() { if (!prog) return; var n = 0; boxes.forEach(function (b) { if (b.checked) n++; }); prog.textContent = n ? prog.getAttribute('data-progress').replace('{a}', n).replace('{b}', boxes.length) : ''; }
  boxes.forEach(function (b) { if (saved[b.id]) b.checked = true; b.addEventListener('change', function () { saved[b.id] = b.checked ? 1 : 0; try { localStorage.setItem(key, JSON.stringify(saved)); } catch (e) {} tally(); }); });
  tally();
  /* links into the plan or kit open the target */
  root.addEventListener('click', function (e) { var a = e.target.closest('a[href^="#rx-kit-"]'); if (!a) return; var t = document.getElementById(a.getAttribute('href').slice(1)); if (t) t.classList.add('in'); });

  /* cover light: a slow mashrabiya field that brightens around a drifting lamp (and the pointer) */
  root.querySelectorAll('.rx-cover-fx').forEach(function (cv) {
    var g = cv.getContext('2d'); if (!g) return;
    var host = cv.parentElement, W = 0, H = 0, dpr = 1, tile = 96, lx = 0.72, ly = 0.42, tx = lx, ty = ly, user = false, raf = 0, vis = true, t0 = performance.now();
    function star(x, y, R, r) { g.moveTo(x, y - R); for (var k = 1; k < 16; k++) { var a = Math.PI / 8 * k - Math.PI / 2, rr = k % 2 ? r : R; g.lineTo(x + rr * Math.cos(a), y + rr * Math.sin(a)); } g.closePath(); }
    function size() { var r = host.getBoundingClientRect(); W = r.width; H = r.height; dpr = Math.min(2, window.devicePixelRatio || 1); cv.width = W * dpr; cv.height = H * dpr; tile = Math.max(70, Math.min(120, W / 12)); draw(performance.now()); }
    function draw(now) {
      if (!W) return;
      if (!user && !still) { var s = (now - t0) / 1000; tx = 0.68 + 0.16 * Math.sin(s * 0.3); ty = 0.42 + 0.14 * Math.cos(s * 0.23); }
      lx += (tx - lx) * 0.05; ly += (ty - ly) * 0.05;
      g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
      var X = lx * W, Y = ly * H, Rr = Math.max(W, H) * 0.42;
      for (var y = -tile; y < H + tile; y += tile) for (var x = -tile; x < W + tile; x += tile) {
        var d = Math.hypot(x - X, y - Y), a = Math.max(0.05, 1 - d / Rr);
        g.beginPath(); star(x, y, tile * 0.36, tile * 0.276);
        g.strokeStyle = 'rgba(200,164,100,' + (0.05 + 0.45 * a * a).toFixed(3) + ')'; g.lineWidth = 1; g.stroke();
      }
      var gl = g.createRadialGradient(X, Y, 0, X, Y, Rr); gl.addColorStop(0, 'rgba(226,200,142,.16)'); gl.addColorStop(1, 'rgba(226,200,142,0)');
      g.fillStyle = gl; g.fillRect(0, 0, W, H);
    }
    function loop(now) { draw(now); raf = vis ? requestAnimationFrame(loop) : 0; }
    if ('ResizeObserver' in window) new ResizeObserver(size).observe(host); else size();
    host.addEventListener('pointermove', function (e) { var r = host.getBoundingClientRect(); tx = (e.clientX - r.left) / r.width; ty = (e.clientY - r.top) / r.height; user = true; });
    host.addEventListener('pointerleave', function () { user = false; });
    if (!still && 'IntersectionObserver' in window) new IntersectionObserver(function (es) { vis = es[0].isIntersecting; if (vis && !raf) raf = requestAnimationFrame(loop); }).observe(host);
  });
})();
