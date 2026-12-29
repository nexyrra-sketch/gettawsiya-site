/* Tawsiya Studio */
(function () {
  "use strict";
  var D = document, H = D.documentElement, rtl = H.dir === "rtl", still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || D).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || D).querySelectorAll(s)); };
  var cl = function (x, a, b) { return Math.min(b, Math.max(a, x)); }, J = {}; try { J = JSON.parse($("#tw-i18n").textContent); } catch (e) {}
  var base = (D.currentScript && D.currentScript.src || "").replace(/studio\.js.*$/, "");
  function seen(e, on, off, th) { if (!e) return; new IntersectionObserver(function (x) { x.forEach(function (i) { i.isIntersecting ? on() : off && off(); }); }, { threshold: th || .3 }).observe(e); }

  var em = $("#hero-h em"); if (em) em.insertAdjacentHTML("beforeend", '<svg class="px-swash" viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M3 7C40 1 74 2 104 5C136 8 168 9 197 3"/></svg>');
  var stage = $(".ts-hero .v9-stage"); if (stage && !still) addEventListener("scroll", function () { stage.style.setProperty("--hs", (1 - cl(scrollY / innerHeight, 0, 1) * .07).toFixed(4)); }, { passive: true });

  /* videos play only when visible */
  $$("video").forEach(function (v) { if (still) return; seen(v, function () { var p = v.play(); p && p.catch(function () {}); }, function () { v.pause(); }, .1); });

  /* ---------- orbit ---------- */
  (function () {
    var o = $("[data-orbit]"); if (!o) return; var T = $$(".ts-tile", o), n = T.length, a = .2, v = 0, hold = false, drag = null, moved = 0, hov = false, vis = true;
    seen(o, function () { vis = true; }, function () { vis = false; }, .01);
    o.addEventListener("pointerdown", function (e) { if (e.button) return; drag = { x: e.clientX, a: a, t: e.timeStamp }; moved = 0; });
    addEventListener("pointermove", function (e) { if (!drag) return; var d = e.clientX - drag.x; moved = Math.max(moved, Math.abs(d)); if (moved > 6) { var na = drag.a + d / o.clientWidth * 3.2; v = (na - a) * .8; a = na; } });
    ["pointerup", "pointercancel"].forEach(function (k) { addEventListener(k, function () { drag = null; }); });
    o.addEventListener("click", function (e) { if (moved > 6) { e.preventDefault(); e.stopPropagation(); } }, true); o.addEventListener("dragstart", function (e) { e.preventDefault(); });
    o.addEventListener("pointerenter", function () { hov = true; }); o.addEventListener("pointerleave", function () { hov = false; });
    T.forEach(function (t, i) { t.addEventListener("focus", function () { if (t.matches(":focus-visible")) { hold = true; a = -i / n * Math.PI * 2; } }); t.addEventListener("blur", function () { hold = false; }); });
    var draw = function () { var W = o.clientWidth, Ht = o.clientHeight, rx = W * (W < 480 ? .37 : .4), ry = Ht * .2, best = 0, bz = -2;
      T.forEach(function (t, i) { var g = a + i / n * Math.PI * 2, z = Math.cos(g), x = Math.sin(g), s = .6 + (z + 1) * .25; if (z > bz) { bz = z; best = i; }
        t.style.transform = "translate3d(" + x * rx + "px," + (z * ry + Ht * .07) + "px,0) rotateY(" + x * -16 + "deg) scale(" + s.toFixed(3) + ")"; t.style.zIndex = Math.round(50 + z * 49) + (z > 0 ? 1 : 0); t.style.filter = z < .3 ? "brightness(" + (.5 + (z + 1) * .38).toFixed(2) + ")" : ""; });
      T.forEach(function (t, i) { t.classList.toggle("front", i === best); }); };
    (function loop() { requestAnimationFrame(loop); if (!vis) return; if (!drag) { a += v; v *= .93; if (!hold && !still) a += hov ? .0008 : .0034; } draw(); })();
  })();

  /* ---------- journey ---------- */
  (function () {
    var s = $(".ts-j"); if (!s) return; var M = $$(".ts-m", s), S = $$(".ts-scr", s), B = $$(".ts-bg i", s), P = $$(".ts-dots li", s), ph = $(".ts-phone", s), cur = 0;
    var go = function () { var r = s.getBoundingClientRect(), p = cl(-r.top / (r.height - innerHeight), 0, 1), x = p * M.length, i = Math.min(M.length - 1, Math.floor(x)); ph.style.setProperty("--t", p.toFixed(3)); if (i === cur) return; cur = i;
      [M, S, B, P].forEach(function (g) { g.forEach(function (e, k) { e.classList.toggle("on", k === i); e.classList.toggle("past", k < i); }); }); };
    addEventListener("scroll", go, { passive: true }); go();
  })();

  /* ---------- switch: chaos to order ---------- */
  (function () {
    var m = $(".ts-mess"), b = $(".ts-switch"); if (!m) return; var li = $$("li", m), on = false, seed = [[.02, .06, -7], [.29, .3, 5], [.6, .02, -4], [.12, .52, 6], [.46, .62, -8], [.76, .3, 7], [.31, .8, -3], [.02, .78, 4], [.7, .74, -6], [.52, .2, 8], [.22, .1, -5], [.74, .54, 3]];
    var lay = function () { var W = m.clientWidth, Ht = m.clientHeight, two = W < 700, cols = two ? 2 : 4, g = 14, cw = (W - g * (cols - 1)) / cols, w = li[0].offsetWidth, h = li[0].offsetHeight, qh = two ? (Ht - g) / 2 : Ht;
      li.forEach(function (l, i) { l.style.setProperty("--i", i); var c = +l.dataset.c, r = +l.dataset.r, x, y, a = 0; if (on) { var cc = two ? c % 2 : c, rr = two ? Math.floor(c / 2) : 0; x = cc * (cw + g) + (cw - w) / 2; y = rr * (qh + g) + 62 + r * (h + (two ? 14 : 20)); if (rtl) x = W - x - w; } else { var s = seed[i]; if (two) { x = (i % 2) * (W * .46) + (i % 3) * 5; y = i * (Ht - h) / 12 + (i % 2 ? 8 : 0); } else { x = s[0] * (W - w * .4); x = Math.min(x, W - w); y = s[1] * (Ht - h); } a = s[2]; } l.style.transform = "translate(" + x + "px," + y + "px) rotate(" + a + "deg)"; }); };
    var set = function (v) { on = v; m.classList.toggle("on", v); b.setAttribute("aria-checked", v); lay(); }, touched = false, tm;
    b.addEventListener("click", function () { touched = true; set(!on); }); addEventListener("resize", lay); lay(); if (still) return;
    seen(m, function () { clearTimeout(tm); if (!touched && !on) tm = setTimeout(function () { if (!touched) set(true); }, 1900); }, function () { clearTimeout(tm); }, .6);
  })();

  /* ---------- question cards ---------- */
  $$(".ts-card").forEach(function (c) { c.addEventListener("click", function () { var o = c.getAttribute("aria-expanded") !== "true"; c.setAttribute("aria-expanded", o); $(".bk", c).setAttribute("aria-hidden", !o); $(".fr", c).setAttribute("aria-hidden", o); }); });
  $$(".bento,.ts-fl,.st-row").forEach(function (c) { c.classList.add("px-lit"); c.addEventListener("pointermove", function (e) { var r = c.getBoundingClientRect(); c.style.setProperty("--mx", e.clientX - r.left + "px"); c.style.setProperty("--my", e.clientY - r.top + "px"); }, { passive: true }); });
  (function () { var st = $$(".ts-w .st"), k = 0, t; if (!st.length || still) return; var go = function () { st.forEach(function (s, i) { s.classList.toggle("play", i === k); }); k = (k + 1) % st.length; }; seen($(".ts-w .st-row"), function () { clearInterval(t); go(); t = setInterval(go, 2400); }, function () { clearInterval(t); }); })();

  /* ---------- the price request writes itself ---------- */
  $$("[data-need]").forEach(function (a) { a.addEventListener("click", function () { try { sessionStorage.setItem("ts-need", a.dataset.need); } catch (e) {} }); });
  (function () {
    var f = $(".ts-form"); if (!f) return; var L = J.b || {}, l1 = $(".l1", f), l2 = $(".l2", f), ul = $(".ts-body ul", f), emp = $(".em", f), dl = $(".ts-body dl", f), send = $(".ts-send", f), copy = $(".ts-copy", f), msg = "";
    var val = function (n) { var e = f.elements[n]; return e && e.value ? String(e.value).trim() : ""; };
    function upd() {
      var need = $$("[name=need]:checked", f).map(function (x) { return x.value; }), nm = val("name");
      l1.textContent = L.i + " "; var b = D.createElement("b"); b.textContent = nm || L.noname; l1.appendChild(b); l1.appendChild(D.createTextNode("."));
      l2.hidden = !need.length; emp.hidden = !!need.length; var have = $$("li", ul); have.forEach(function (x) { if (need.indexOf(x.textContent) < 0) x.remove(); }); need.forEach(function (n) { if (!$$("li", ul).some(function (x) { return x.textContent === n; })) { var i = D.createElement("li"); i.textContent = n; ul.appendChild(i); } });
      dl.textContent = ""; var rows = [[L.kind, val("kind")], [L.size, val("size")], [L.when, val("when")], [L.link, val("site")], ["", val("note")]].filter(function (r) { return r[1]; });
      rows.forEach(function (r) { var d = D.createElement("div"), t = D.createElement("dt"), v = D.createElement("dd"); t.textContent = r[0] ? r[0] + ":" : ""; v.textContent = r[1]; if (r[0]) d.appendChild(t); d.appendChild(v); dl.appendChild(d); });
      msg = [L.hi, L.i + " " + (nm || L.noname) + ".", need.length ? L.need + ":\n" + need.map(function (n) { return "• " + n; }).join("\n") : "", rows.map(function (r) { return (r[0] ? r[0] + ": " : "") + r[1]; }).join("\n"), L.end].filter(Boolean).join("\n\n");
      send.href = "https://wa.me/971503953988?text=" + encodeURIComponent(msg);
    }
    f.addEventListener("input", upd); f.addEventListener("change", upd); f.addEventListener("submit", function (e) { e.preventDefault(); });
    copy.addEventListener("click", function () { var ok = function () { copy.textContent = J.copied; setTimeout(function () { copy.textContent = J.copy; }, 1800); }; try { navigator.clipboard.writeText(msg).then(ok, function () {}); } catch (e) {} });
    try { var k = sessionStorage.getItem("ts-need"); if (k !== null) { var c = $$("[name=need]", f)[+k]; if (c) c.checked = true; sessionStorage.removeItem("ts-need"); } } catch (e) {} upd();
  })();

  /* ---------- services page index ---------- */
  (function () { var a = $$(".ts-idx a"); if (!a.length) return; var io = new IntersectionObserver(function (x) { x.forEach(function (e) { if (e.isIntersecting) a.forEach(function (l) { var on = l.getAttribute("href") === "#" + e.target.id; l.classList.toggle("on", on); if (on && innerWidth < 1000) l.parentNode.parentNode.scrollTo({ left: l.offsetLeft - 60, behavior: "smooth" }); }); }); }, { rootMargin: "-45% 0px -50% 0px" }); $$(".ts-sv").forEach(function (s) { io.observe(s); }); })();

  /* ---------- the gold smile ---------- */
  function gold() {
    var hosts = $$("[data-gold]"), T = window.T3, R; if (!hosts.length) return; try { R = new T.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { return; }
    R.toneMapping = T.ACESFilmicToneMapping; R.setPixelRatio(Math.min(devicePixelRatio, 2)); var S = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 1, 900); cam.position.z = 160; var E = new T.Scene(); E.background = new T.Color(0xb8985a);
    [[0, 9, 3, 14, 3, 0xffffff, 9], [-9, 1, 6, 1.6, 11, 0xfff0d0, 8], [9, -1, 5, 2.6, 9, 0xffd08a, 5], [0, -8, 5, 12, 2.4, 0xffb860, 2.2], [2, 3, 11, 5, 1.1, 0xffffff, 7], [-6, 5, 8, 6, 5, 0xfff3d6, 5], [-3, 0, -9, 14, 9, 0xffe0a0, 1.2], [6, 5, 8, 5, 4, 0xffe2a8, 4], [-3.5, -3, 9, 5, 1.3, 0x3a1c04, 1], [5, 1.5, 9, 1, 6, 0x4a2606, 1], [0, 6.4, 7, 16, .8, 0x5a3208, 1]].forEach(function (l) { var m = new T.Mesh(new T.BoxGeometry(l[3], l[4], .1), new T.MeshBasicMaterial({ color: new T.Color(l[5]).multiplyScalar(l[6]) })); m.position.set(l[0], l[1], l[2]); m.lookAt(0, 0, 0); E.add(m); });
    S.environment = new T.PMREMGenerator(R).fromScene(E, .025).texture; var mat = new T.MeshPhysicalMaterial({ color: 0xffcb55, metalness: 1, roughness: .17, clearcoat: .6, clearcoatRoughness: .08 }), G = new T.Group(), eyes = [], q = 1;
    $$(".brand .mark path").slice(0, 3).map(function (p) { return p.getAttribute("d"); }).forEach(function (d, k) { var sh = T.SVGLoader.createShapes(new T.SVGLoader().parse('<svg><path d="' + d + '"/></svg>').paths[0]), g = new T.ExtrudeGeometry(sh, { depth: k ? 2.4 : 3.4, bevelThickness: k ? 2.4 : 2.3, bevelSize: k ? 1.9 : 1.5, bevelOffset: k ? -1.3 : -1, bevelSegments: k ? 2 : 4, curveSegments: 70 }), c = [[31, 36.5], [25, 23], [39.5, 13.5]][k]; g.translate(-c[0], -c[1], -2); g.scale(1, -1, 1); ["position", "normal", "uv"].forEach(function (n) { var at = g.attributes[n], s = at.itemSize, A = at.array; for (var i = 0; i < at.count; i += 3) for (var j = 0; j < s; j++) { var x = i * s + j, y = (i + 1) * s + j, w = A[x]; A[x] = A[y]; A[y] = w; } }); var m = new T.Mesh(g, mat); m.position.set([0, -6, 8.5][k], [-7.5, 6, 15.5][k], 0); if (k) eyes.push(m); G.add(m); }); S.add(G);
    var cur = null, mx = 0, my = 0, rx = 0, ry = 0, spin = still ? 0 : -2.2, n = 0; function size() { if (!cur) return; var w = cur.clientWidth, h = cur.clientHeight; if (!w) return; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); var vh = 2 * 160 * Math.tan(13 * Math.PI / 180); q = Math.min(vh * .84 / 46, vh * w / h * .84 / 58); }
    addEventListener("resize", size); addEventListener("pointermove", function (e) { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }, { passive: true });
    (function loop(ms) { requestAnimationFrame(loop); if (D.hidden) return; var h = null; hosts.forEach(function (x) { var r = x.getBoundingClientRect(); if (r.bottom > 0 && r.top < innerHeight) h = x; }); if (!h) return; if (h !== cur) { cur = h; h.appendChild(R.domElement); size(); n = 0; } if (still && n > 3) return; n++; var t = ms / 1000; spin += -spin * .035; rx += (my * .2 - rx) * .06; ry += (mx * .55 - ry) * .06; G.scale.set(q, q, q); G.rotation.set(rx + .05, ry + spin + (still ? 0 : Math.sin(t * .7) * .2), 0); G.position.y = still ? 0 : Math.sin(t * 1.1) * .7; var bl = !still && t % 4.2 < .15 ? .12 : 1; eyes.forEach(function (e, i) { e.scale.y += (bl - e.scale.y) * .5; e.rotation.y = still ? 0 : t * (i ? .8 : -.8); }); R.render(S, cam); })(0);
  }
  var s = D.createElement("script"); s.src = base + "three-gold.js"; s.onload = function () { try { gold(); } catch (e) { console.warn(e); } }; (window.requestIdleCallback || setTimeout)(function () { D.head.appendChild(s); }, { timeout: 900 });
})();
