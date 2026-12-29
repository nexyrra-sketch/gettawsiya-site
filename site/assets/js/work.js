/* Showreel and rail for the real products */
(function () {
  "use strict";
  var D = document, H = D.documentElement, still = matchMedia("(prefers-reduced-motion: reduce)").matches, rtl = H.dir === "rtl";
  var $$ = function (s, r) { return [].slice.call((r || D).querySelectorAll(s)); }, cl = function (x, a, b) { return Math.min(b, Math.max(a, x)); };
  var s = D.querySelector(".wk-s"), k = D.querySelector(".wk-k");
  if (s) {
    var P = $$(".wk-p", s), I = $$(".wk-i li", s), B = $$(".wk-i button", s), n = P.length, light = ["markad", "gcc"], ease = function (x) { return x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2; };
    var span = function () { return s.offsetHeight - k.offsetHeight; };
    var draw = function () {
      var r = s.getBoundingClientRect(), p = cl((64 - r.top) / span(), 0, 1) * n, W = k.clientWidth, Ht = k.clientHeight, cur = 0, R = (W + Ht) * .82, cx = W * (W < 861 ? .5 : rtl ? .32 : .68), cy = Ht * (W < 861 ? .3 : .48);
      P.forEach(function (e, i) {
        var t = i ? cl((p - i + .22) / .44, 0, 1) : 1, q = still ? (t > .5 ? 1 : 0) : ease(t), nx = i < n - 1 ? cl((p - i - 1 + .22) / .44, 0, 1) : 0; if (t > .5) cur = i;
        e.classList.toggle("vis", t > 0 && nx < 1); var d = q * R; e.style.clipPath = q >= 1 ? "none" : "polygon(" + cx + "px " + (cy - d) + "px," + (cx + d) + "px " + cy + "px," + cx + "px " + (cy + d) + "px," + (cx - d) + "px " + cy + "px)";
        e.style.setProperty("--e", i ? cl((p - i + .1) / .5, 0, 1).toFixed(3) : 1); B[i].style.setProperty("--q", cl(p - i, 0, 1).toFixed(3));
      });
      I.forEach(function (e, i) { e.classList.toggle("on", i === cur); }); k.classList.toggle("lt", light.some(function (c) { return P[cur].classList.contains(c); }));
    };
    var go = function (i, smooth) { var top = s.getBoundingClientRect().top + scrollY - 64 + (i + (i ? .42 : .05)) / n * span(); scrollTo({ top: top, behavior: smooth && !still ? "smooth" : "instant" }); };
    addEventListener("scroll", draw, { passive: true }); addEventListener("resize", draw); draw();
    B.forEach(function (b, i) { b.addEventListener("click", function () { go(i, true); }); });
    D.addEventListener("click", function (e) { var a = e.target.closest && e.target.closest('a[href^="#work-"]'); if (!a || e.defaultPrevented) return; var i = P.findIndex(function (p) { return "#" + p.id === a.getAttribute("href"); }); if (i > -1) { e.preventDefault(); go(i, true); } });
    var hash = function () { var i = P.findIndex(function (p) { return "#" + p.id === location.hash; }); if (i < 0) return; var moved = 0, stop = function () { moved = 1; }; ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (e) { addEventListener(e, stop, { once: true, passive: true }); }); [60, 500, 1300].forEach(function (t) { setTimeout(function () { if (!moved) go(i, false); }, t); }); }; addEventListener("load", hash); addEventListener("hashchange", hash);
  }
  $$("[data-rl]").forEach(function (b) { b.addEventListener("click", function () { var r = D.querySelector(".rl-s"); r.scrollBy({ left: b.dataset.rl * (rtl ? -1 : 1) * (r.querySelector("li").offsetWidth + 18), behavior: still ? "auto" : "smooth" }); }); });

  /* wall: start on one screen, pull back to all */
  var w = D.querySelector(".wl"), wk = w && w.firstElementChild, wp = w && D.querySelector(".wl-p"), me = w && D.querySelector(".wl-me");
  if (w) {
    var mx = 0, my = 0, wd = function () {
      var r = w.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return;
      var p = cl((64 - r.top) / (w.offsetHeight - wk.offsetHeight), 0, 1), W = wk.clientWidth, Ht = wk.clientHeight, x = 0, y = 0, e = me; while (e && e !== wp) { x += e.offsetLeft; y += e.offsetTop; e = e.offsetParent; }
      var tw = me.offsetWidth, th = me.offsetHeight, s0 = Math.max(W / tw, Ht / th) * 1.04, s1 = Math.max(W / (wp.offsetWidth * .86), Ht / (wp.offsetHeight * .76)), q = cl(p / .46, 0, 1); q = q * q * (3 - 2 * q); if (still) q = 1;
      var z3 = cl((p - .84) / .13, 0, 1), sc = Math.exp(Math.log(s0) + (Math.log(s1) - Math.log(s0)) * q) * (1 + z3 * .28), cx = x + tw / 2, cy = y + th / 2, tilt = q * (1 - z3 * .6);
      wp.style.transform = "translate3d(" + (W / 2) + "px," + (Ht / 2) + "px,0) rotateX(" + (tilt * 16) + "deg) rotateZ(" + (tilt * -7) + "deg) scale(" + sc.toFixed(4) + ") translate(" + (-cx - q * mx * 30) + "px," + (-cy - q * my * 24) + "px)";
      var g = function (n, v) { wk.style.setProperty(n, v.toFixed(3)); }, b = cl((p - .5) / .1, 0, 1) * (1 - cl((p - .8) / .06, 0, 1));
      g("--a", 1 - cl((p - .02) / .12, 0, 1)); g("--v", b); g("--b", b); g("--me", cl((p - .4) / .1, 0, 1)); g("--c", cl((p - .9) / .06, 0, 1));
    };
    addEventListener("scroll", wd, { passive: true }); addEventListener("resize", wd); wk.addEventListener("pointermove", function (e) { if (e.pointerType !== "mouse" || still) return; mx = e.clientX / innerWidth - .5; my = e.clientY / innerHeight - .5; wd(); }); wd(); addEventListener("load", wd);
  }

  /* index */
  var ix = D.querySelector(".ix");
  if (ix) {
    var F = $$(".ix-f button", ix), LI = $$(".ix-l li", ix), gh = D.querySelector(".ix-g"), gi = gh.firstElementChild, cn = ix.querySelector("[data-count]"), ul = ix.querySelector(".ix-l");
    F.forEach(function (b) { b.addEventListener("click", function () { var f = b.dataset.f, c = 0; F.forEach(function (o) { o.setAttribute("aria-pressed", o === b); }); LI.forEach(function (li) { li.hidden = f !== "all" && li.dataset.c !== f; if (!li.hidden) { c++; if (!still && li.animate) li.animate([{ opacity: 0, transform: "translateY(14px)" }, { opacity: 1, transform: "none" }], { duration: 380, delay: c * 14, easing: "cubic-bezier(.2,.8,.2,1)", fill: "backwards" }); } }); cn.textContent = c; ul.classList.toggle("all", f !== "all"); }); });
    ix.querySelector(".ix-m").addEventListener("click", function () { ul.classList.add("all"); });
    if (matchMedia("(hover:hover)").matches) { ul.addEventListener("pointermove", function (e) { var li = e.target.closest("li"); if (!li || !li.dataset.m) { gh.classList.remove("on"); return; } if (gi.getAttribute("src") !== li.dataset.m) gi.src = li.dataset.m; gh.style.transform = "translate(" + cl(e.clientX + 26, 8, innerWidth - 340) + "px," + cl(e.clientY - 200, 74, innerHeight - 200) + "px)"; gh.classList.add("on"); }); ul.addEventListener("pointerleave", function () { gh.classList.remove("on"); }); addEventListener("scroll", function () { gh.classList.remove("on"); }, { passive: true }); }
  }

  /* your name on everything */
  var yr = D.querySelector(".yr");
  if (yr) {
    var inp = D.getElementById("yr-n"), box = yr.querySelector(".yr-s"), goB = yr.querySelector("[data-yr-go]"), cp = yr.querySelector("[data-yr-copy]"), sg = yr.querySelector(".yr-w");
    var set = function (raw, pop) {
      var v = raw.replace(/\s+/g, " ").trim().slice(0, 40);
      $$("[data-nm]").forEach(function (e) { e.textContent = v || e.dataset.df; e.dir = "auto"; if (pop && !still) { e.classList.remove("pop"); void e.offsetWidth; e.classList.add("pop"); } });
      var n = v || sg.querySelector("[data-nm]").dataset.df, ws = n.replace(/^(the|al|el|ال)\s+/i, "").split(" "), ini = v ? (/[\u0600-\u06ff]/.test(n) ? Array.from(ws[0].replace(/^ال/, ""))[0] : (Array.from(ws[0])[0] + (ws[1] ? Array.from(ws[1])[0] : "")).toUpperCase()) : "?";
      $$("[data-ini]", yr).forEach(function (e) { e.textContent = ini; }); sg.style.setProperty("--fs", cl(132 / Math.max(6, Array.from(n).length), 3, 17).toFixed(2));
      goB.href = "https://wa.me/971503953988?text=" + encodeURIComponent(goB.dataset.msg.replace("{b}", n)); cp.hidden = !v || !/(^|\.)gettawsiya\.com$|^localhost$/.test(location.hostname);
      var pn = D.getElementById("p-name"); if (pn && v && (!pn.value || pn.dataset.auto)) { pn.value = v; pn.dataset.auto = 1; pn.dispatchEvent(new Event("input", { bubbles: true })); }
    };
    inp.addEventListener("input", function () { set(inp.value, true); });
    $$(".yr-c button", yr).forEach(function (b) { b.addEventListener("click", function () { $$(".yr-c button", yr).forEach(function (o) { o.setAttribute("aria-pressed", o === b); }); box.style.setProperty("--ac", b.dataset.col); box.style.setProperty("--on", b.dataset.on); }); });
    cp.addEventListener("click", function () { var o = cp.textContent, u = location.origin + location.pathname + "?for=" + encodeURIComponent(inp.value.trim()); navigator.clipboard.writeText(u).then(function () { cp.textContent = cp.dataset.ok; setTimeout(function () { cp.textContent = o; }, 1800); }); });
    var q0 = ""; try { q0 = (new URLSearchParams(location.search).get("for") || "").slice(0, 40); } catch (e) {} if (q0) { inp.value = q0; var kk = D.querySelector(".ts-hero .v9-kicker"); if (kk) { var m = D.createElement("a"); m.className = "ts-made"; m.href = "#yours"; m.style.textDecoration = "none"; m.textContent = yr.dataset.made + " " + q0; m.dir = "auto"; kk.replaceWith(m); } }
    set(q0, false);
  }
})();
