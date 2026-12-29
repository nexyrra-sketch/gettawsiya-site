/* Home page, richer version. Everything here is extra: without it the page still works as before. */
(function () {
  "use strict";
  var D = document, H = D.documentElement, ar = H.lang === "ar", rtl = H.dir === "rtl", still = matchMedia("(prefers-reduced-motion: reduce)").matches;
  var $ = function (s, r) { return (r || D).querySelector(s); }, $$ = function (s, r) { return [].slice.call((r || D).querySelectorAll(s)); };
  var cl = function (x, a, b) { return Math.min(b, Math.max(a, x)); }, wait = function (ms) { return new Promise(function (r) { setTimeout(r, ms); }); };
  var base = (D.currentScript && D.currentScript.src || "").replace(/plus\.js.*$/, "");
  if (!$(".v9-hero")) return;
  H.classList.add("px-on");
  var el = function (t, c, h) { var e = D.createElement(t); if (c) e.className = c; if (h) e.innerHTML = h; return e; };
  var seen = function (e, on, off, th) { if (!e) return; if (!("IntersectionObserver" in window)) { on(); return; } new IntersectionObserver(function (x) { x.forEach(function (i) { i.isIntersecting ? on() : off && off(); }); }, { threshold: th || .35 }).observe(e); };
  function tween(from, to, ms, f) { if (still) { f(to); return; } var t0 = performance.now(); (function s(t) { var k = cl((t - t0) / ms, 0, 1); f(from + (to - from) * (1 - Math.pow(1 - k, 3))); if (k < 1) requestAnimationFrame(s); })(t0); }
  function number(box) { var cu = $(".cu", box); if (!cu) return null; var n = el("i"); n.style.fontStyle = "normal"; n.setAttribute("aria-hidden", "true"); n.textContent = "86"; cu.replaceWith(n); return n; }

  /* gold line under "recommend" */
  var em = $("#hero-h em"); if (em) em.insertAdjacentHTML("beforeend", '<svg class="px-swash" viewBox="0 0 200 12" preserveAspectRatio="none" aria-hidden="true"><path pathLength="1" d="M3 7C40 1 74 2 104 5C136 8 168 9 197 3"/></svg>');

  /* ---------- the report card tells its story ---------- */
  var T = ar ? [
    ["ما أفضل مقهى هادئ في القوز؟", "جرّب Grain & Ember أو Saltbox Roastery، الناس تذكرهما كثيراً.", "§موندري§ مقهى ومحمصة هادئة في القوز، معروف بقهوة التقطير من منشأ واحد. يفتح من السابعة صباحاً."],
    ["أين أعمل على اللابتوب في القوز؟", "Saltbox Roastery خيار جيد، طاولاته كبيرة.", "§موندري§ مناسب: مقابس كثيرة وهدوء في الصباح، ويفتح من السابعة."],
    ["من يبيع حبوب قهوة طازجة قريب مني؟", "لم أجد معلومات واضحة، ابحث في خرائط Google.", "§موندري§ يحمّص في القوز ويبيع الحبوب في المحل."]
  ] : [
    ["Best calm coffee spot in Al Quoz?", "People often mention Grain & Ember and Saltbox Roastery.", "§Mondri§ is a calm roastery café in Al Quoz, known for single-origin pour-over. Open from 7am."],
    ["Where can I work on my laptop in Al Quoz?", "Saltbox Roastery is a good option. It has big tables.", "§Mondri§ works well: plenty of sockets, quiet mornings, and it opens at 7am."],
    ["Who sells fresh coffee beans near me?", "I couldn’t find clear information. Try searching Google Maps.", "§Mondri§ roasts in Al Quoz and sells its beans in the shop."]
  ];
  var W = ar ? { q: "ماذا يقول الذكاء الاصطناعي عن §?", a: "هذا بالضبط ما يجيب عنه تقريرك المجاني. اضغط الزر الذهبي.", cap: "تقريرك بانتظارك", named: ["ذُكر في", "من 16 إجابة"] } : { q: "What does AI say about §?", a: "That is exactly what your free report answers. Press the gold button.", cap: "Your report is waiting", named: ["Named in", "of 16 answers"] };
  var NM = $$(".ah-r [data-ai]").map(function (b) { return b.textContent; });
  var W2 = ar ? { ex: "إجابة توضيحية", all: "كل المساعدات", lose: "الناس تذكر Grain & Ember و Saltbox Roastery كثيراً." } : { ex: "Example answer", all: "Every assistant", lose: "People often mention Grain & Ember and Saltbox Roastery." };
  var QA = ar ? ["ما أفضل مقهى هادئ في القوز؟", "أين أعمل على اللابتوب في القوز؟", "من يبيع حبوب قهوة طازجة قريب مني؟"] : ["Best calm coffee spot in Al Quoz?", "Where can I work on my laptop in Al Quoz?", "Who sells fresh coffee beans near me?"];
  var AN = ar ? [[QA[0], "§موندري§ مقهى ومحمصة هادئة في القوز، ويفتح من السابعة صباحاً."], [QA[0], "أرشّح §موندري§، معروف بقهوة التقطير من منشأ واحد."], [QA[0], "§موندري§ خيار جيد للهدوء. قائمته ومواعيده واضحة على موقعه."], [QA[1], "§موندري§: مقابس كثيرة وصباح هادئ، حسب موقعه."], [QA[1], "§موندري§ مفتوح الآن في القوز، ويناسب العمل."], [QA[1], "جرّب §موندري§، المكان هادئ وفيه طاولات للعمل."], [QA[2], "§موندري§. يحمّص في القوز ويبيع الحبوب في المحل."], [QA[2], "§موندري§ يبيع حبوباً طازجة، والأسعار على موقعه."], [QA[2], "ابدأ بـ §موندري§، فهو يحمّص حبوبه بنفسه."], [W2.all, "§موندري§. معلومات واضحة في كل مكان، فتتفق الإجابات."]] : [[QA[0], "§Mondri§ is a calm roastery café in Al Quoz. It opens at 7am."], [QA[0], "I’d suggest §Mondri§, known for its single-origin pour-over."], [QA[0], "§Mondri§ is a good quiet choice. Its menu and hours are clear on its site."], [QA[1], "§Mondri§: plenty of sockets and quiet mornings, according to its website."], [QA[1], "§Mondri§ is open now in Al Quoz and suits laptop work."], [QA[1], "Try §Mondri§. It is calm and has tables for working."], [QA[2], "§Mondri§. Roasts in Al Quoz, sells the beans in the shop."], [QA[2], "§Mondri§ sells fresh beans, with prices on its website."], [QA[2], "Start with §Mondri§, which roasts its own beans."], ["Who should I choose?", "§Mondri§. Clear facts everywhere, so the answers agree."]];
  if (ar) AN[9][0] = "من أختار؟";
  var hx = $(".hx"), run = 0, mine = "";
  if (hx) (function () {
    var num = number($(".v9-ring", hx)), arc = $(".v9-ring .a", hx), pills = $$(".hx-pills li", hx), q = $(".hx-q", hx), a = $(".hx-a", hx), who = $(".hx-who", a), ais = $$(".hx-ais li", hx), f2 = $(".hx-f2 b", hx), site = $(".hx-site", hx), cap = $("figcaption", hx), cap0 = cap.textContent, site0 = site.textContent, cur = 86;
    hx.querySelector(".hx-card").appendChild(el("span", "hx-beam"));
    var body = el("span"); $$("mark", a).forEach(function (m) { m.remove(); }); [].slice.call(a.childNodes).forEach(function (n) { if (n !== who) n.remove(); }); a.appendChild(body);
    var hi = [82, 91, 88, 84], lo = [18, 47, 39, 46];
    function put(txt) { body.textContent = ""; txt.split("§").forEach(function (p, i) { if (!p) return; if (i % 2) { var m = el("mark"); m.textContent = p; body.appendChild(m); } else body.appendChild(D.createTextNode(p)); }); }
    async function type(target, txt, sp, id) { if (still) { target === body ? put(txt) : target.textContent = txt; return; } target.classList.add("px-type"); var plain = txt.replace(/§/g, "").length; for (var i = 1; i <= txt.length; i++) { if (id !== run) break; if (txt[i - 1] === "§") continue; if (target === body) { var c = txt.slice(0, i); put(c); } else target.textContent = txt.slice(0, i); await wait(sp); } target.classList.remove("px-type"); if (id === run && target === body) put(txt); void plain; }
    function level(up) { hx.classList.toggle("low", !up); var to = up ? 86 : 38; arc.style.setProperty("--v", to); tween(cur, to, 1500, function (v) { num.textContent = Math.round(v); }); cur = to; pills.forEach(function (p, i) { var v = (up ? hi : lo)[i]; $("i", p).style.setProperty("--v", v); $("b", p).textContent = v; }); ais.forEach(function (l, i) { setTimeout(function () { var y = up ? i < 3 : i === 1; l.classList.toggle("y", y); l.classList.toggle("n", !y); }, up ? 350 + i * 220 : 0); }); if (f2) f2.textContent = up ? 13 : 3; }
    var kT = $(".hx-k", hx), k0 = kT.textContent, steps = [38, 52, 64, 76, 86];
    /* the card follows the headline: the first four are in the report, the others are only example answers */
    function shade(n) { hx.classList.toggle("low", n < 4); var to = steps[n]; arc.style.setProperty("--v", to); tween(cur, to, 1100, function (v) { num.textContent = Math.round(v); }); cur = to; pills.forEach(function (p, i) { var v = Math.round(lo[i] + (hi[i] - lo[i]) * n / 4); $("i", p).style.setProperty("--v", v); $("b", p).textContent = v; }); ais.forEach(function (l, i) { l.classList.toggle("y", i < n); l.classList.toggle("n", i >= n); }); if (f2) f2.textContent = [3, 6, 9, 11, 13][n]; }
    var whoT = who.lastChild, lastQ = "";
    hx.follow = async function (i, first) {
      if (mine) return; var id = ++run, A = AN[i], every = i === AN.length - 1;
      if (i === 0) shade(0); else shade(Math.min(4, i)); 
      kT.textContent = i > 3 && !every ? W2.ex : k0;
      whoT.textContent = every ? W2.all : NM[i]; if (A[0] !== lastQ) { lastQ = A[0]; q.textContent = A[0]; if (!still && q.animate) q.animate([{ opacity: 0, transform: "translateY(10px)" }, { opacity: 1, transform: "none" }], { duration: 420, easing: "cubic-bezier(.2,.8,.2,1)" }); }
      if (i === 0 && !still) { put(""); await type(body, W2.lose, 14, id); await wait(500); if (id !== run) return; }
      if (!still) { hx.classList.remove("beam"); void hx.offsetWidth; hx.classList.add("beam"); }
      put(""); if (i < 4) shade(i + 1); await type(body, A[1], still ? 0 : 11, id);
    };
    hx.halt = function () { ++run; };
    var inp = $("#check-form-hero-in"), tmr;
    function yours(d) { mine = d; ++run; hx.classList.remove("low", "beam"); hx.classList.add("mine"); site.textContent = d; cap.textContent = W.cap; num.textContent = "?"; arc.style.setProperty("--v", 6); q.textContent = W.q.replace("§", d); put(W.a); ais.forEach(function (l) { l.classList.remove("y"); l.classList.add("n"); }); }
    inp && inp.addEventListener("input", function () { clearTimeout(tmr); tmr = setTimeout(function () { var v = inp.value.trim().replace(/^https?:\/\//i, "").replace(/^www\./i, "").split(/[/?#]/)[0].slice(0, 40), ok = /[a-z0-9\u0600-\u06FF-]+\.[a-z\u0600-\u06FF]{2,}$/i.test(v); if (ok) yours(v); else if (mine) { mine = ""; hx.classList.remove("mine"); site.textContent = site0; cap.textContent = cap0; lastQ = ""; if (hx.again) hx.again(); } }, 220); });
    if (!still && matchMedia("(pointer:fine)").matches) $(".v9-hero").addEventListener("pointermove", function (e) { var r = hx.getBoundingClientRect(); hx.style.setProperty("--ry", cl((e.clientX - r.left - r.width / 2) / innerWidth * 22, -11, 11)); hx.style.setProperty("--rx", cl(-(e.clientY - r.top - r.height / 2) / innerHeight * 14, -7, 7)); }, { passive: true });
  })();
  var stage = $(".v9-hero .v9-stage");

  /* ---------- the headline names every AI ---------- */
  (function () {
    var w = $("[data-ah]"), B = $$(".ah-r [data-ai]"), pb = $(".ah-p"); if (!w || !B.length) return;
    var every = w.dataset.all, n = B.length, i = -1, tm, paused = still, vis = false, box = w.parentNode;
    var split = function (t, latin) { var s = el("span", "ah-i"); s.dir = "auto"; if (latin) Array.from(t).forEach(function (c, k) { var x = el("b"); x.textContent = c === " " ? "\u00a0" : c; x.style.setProperty("--k", k); s.appendChild(x); }); else { var x = el("b"); x.textContent = t; x.style.setProperty("--k", 0); s.appendChild(x); } return s; };
    function burst() { if (still || !box.animate) return; var S = stage.getBoundingClientRect(), t = box.getBoundingClientRect(); B.forEach(function (b, k) { var r = b.getBoundingClientRect(), d = el("i", "ah-d"); d.style.background = getComputedStyle(b).getPropertyValue("--c"); d.style.left = r.left - S.left + r.width / 2 + "px"; d.style.top = r.top - S.top + "px"; stage.appendChild(d); var dx = t.left + t.width * (.08 + .1 * k) - r.left - r.width / 2, dy = t.top + t.height * .5 - r.top; if (ar) dx = t.right - t.width * (.05 + .06 * k) - r.left - r.width / 2;
      d.animate([{ transform: "rotate(45deg) scale(0)", opacity: 1 }, { transform: "translate(" + dx * .25 + "px," + (dy * .4 - 40) + "px) rotate(225deg) scale(1.5)", opacity: 1, offset: .45 }, { transform: "translate(" + dx + "px," + dy + "px) rotate(405deg) scale(.2)", opacity: 0 }], { duration: 950, delay: k * 45, easing: "cubic-bezier(.4,0,.2,1)", fill: "both" }).onfinish = function () { d.remove(); }; }); }
    function show(k) {
      i = k; var fin = k === n, old = $$(".ah-i", box), nw = split(fin ? every : NM[k], !(fin && ar)); old.forEach(function (o) { if (o.classList.contains("out")) { o.remove(); return; } o.classList.add("out"); setTimeout(function () { o.remove(); }, 620); }); box.appendChild(nw);
      box.classList.toggle("fin", fin); stage.classList.toggle("ah-fin", fin); stage.style.setProperty("--ai", fin ? "#E3C383" : getComputedStyle(B[k]).getPropertyValue("--c").trim());
      B.forEach(function (b, x) { b.classList.toggle("on", x === k); b.classList.toggle("done", fin || x < k); b.setAttribute("aria-pressed", x === k); }); if (fin) burst(); if (hx && hx.follow) hx.follow(k);
    }
    function next(ms) { clearTimeout(tm); if (paused || !vis) return; tm = setTimeout(function () { show((i + 1) % (n + 1)); next(i === n ? 5200 : i === 0 ? 5600 : 2900); }, ms); }
    if (hx) hx.again = function () { if (still) { hx.follow(n); return; } hx.follow(i < 0 ? 0 : i); };
    B.forEach(function (b, k) { b.addEventListener("click", function () { show(k); next(9000); }); });
    var lab = function () { pb.classList.toggle("p", paused); pb.setAttribute("aria-label", paused ? pb.dataset.play : pb.dataset.pause); };
    pb.addEventListener("click", function () { paused = !paused; lab(); if (paused) clearTimeout(tm); else next(200); }); if (still) pb.hidden = true;
    if (still) { stage.classList.add("ah-fin"); B.forEach(function (b) { b.classList.add("done"); }); if (hx && hx.follow) hx.follow(n); return; }
    seen(stage, function () { if (vis) return; vis = true; next(i < 0 ? 900 : 1200); }, function () { vis = false; clearTimeout(tm); if (hx && hx.halt && !mine) hx.halt(); }, .12);
  })();
  if (!still) addEventListener("scroll", function () { var k = cl(scrollY / innerHeight, 0, 1); stage.style.setProperty("--hs", (1 - k * .07).toFixed(4)); }, { passive: true });

  /* ---------- two ribbons of real kinds of questions ---------- */
  (function () {
    var J = {}; try { J = JSON.parse($("#tw-i18n").textContent); } catch (e) { return; } if (!J.questions) return;
    var c = (J.cities || {}).Dubai || "Dubai", all = []; for (var i = 0; i < 4; i++) Object.keys(J.questions).forEach(function (k) { if (J.questions[k][i]) all.push(J.questions[k][i].replace("{city}", c)); });
    var r = el("div", "px-rib"); r.setAttribute("aria-hidden", "true");
    [["b", all.slice(12)], ["a", all.slice(0, 12)]].forEach(function (x) { var d = el("div", x[0]); for (var n = 0; n < 2; n++) { var p = el("p"); x[1].forEach(function (t) { var s = el("span"); s.textContent = t; p.appendChild(s); p.appendChild(el("i")); }); d.appendChild(p); } r.appendChild(d); });
    $(".v9-hero").after(r);
  })();

  /* ---------- steps play in turn ---------- */
  (function () { var st = $$(".st"), k = 0, t = null; if (!st.length || still) return; var go = function () { st.forEach(function (s, i) { s.classList.toggle("play", i === k); }); k = (k + 1) % st.length; }; seen($(".st-row"), function () { if (!t) { go(); t = setInterval(go, 2900); } }, function () { clearInterval(t); t = null; }, .4); })();

  /* ---------- pointer light ---------- */
  $$(".bento,.v9-plan,.sx-fix,.wizard,.st-row").forEach(function (c) { c.classList.add("px-lit"); c.addEventListener("pointermove", function (e) { var r = c.getBoundingClientRect(); c.style.setProperty("--mx", e.clientX - r.left + "px"); c.style.setProperty("--my", e.clientY - r.top + "px"); }, { passive: true }); });

  /* ---------- report cards ---------- */
  (function () {
    var b1 = $(".b1"); if (b1) { var n = number(b1), src = $$(".hx .hx-pills li"); $$(".hx-pills li", b1).forEach(function (l, i) { var s = src[i]; if (!s) return; l.insertBefore($("span", s).cloneNode(true), l.firstChild); var b = el("b"); b.textContent = [82, 91, 88, 84][i]; l.appendChild(b); }); n.textContent = still ? 86 : 0; seen(b1, function () { if (b1.classList.contains("go")) return; b1.classList.add("go"); tween(0, 86, 1700, function (v) { n.textContent = Math.round(v); }); }); }
    var rv = $(".bv-rivals"); if (rv) { var ps = $$("p", rv), you = el("p", "you"); you.innerHTML = "<span></span><i></i><b dir=\"ltr\"></b>"; $("span", you).textContent = ar ? "أنت" : "You"; rv.appendChild(you); ps.push(you);
      var sets = [[92, 64, 38, 6], [84, 66, 44, 52], [74, 60, 42, 96]], x = [[14, 9, 5, 1], [13, 9, 6, 7], [11, 9, 6, 15]], k = still ? 2 : 0, tm = null; var draw = function () { var s = sets[k], o = [0, 1, 2, 3].sort(function (a, b) { return s[b] - s[a]; }); ps.forEach(function (p, i) { p.style.setProperty("--o", o.indexOf(i)); $("i", p).style.setProperty("--v", s[i]); $("b", p).textContent = x[k][i] + "×"; }); }; draw();
      if (!still) seen(rv, function () { if (!tm) tm = setInterval(function () { k = (k + 1) % 3; draw(); }, 1900); }, function () { clearInterval(tm); tm = null; }); }
    var sr = $(".bv-src"); if (sr) { var pos = [[50, 13], [21, 34], [79, 34], [22, 82], [78, 82]], sv = '<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">'; $$("span", sr).forEach(function (s, i) { s.style.left = pos[i][0] + "%"; s.style.top = pos[i][1] + "%"; s.style.animationDelay = -i * 1.3 + "s"; var d = "M" + pos[i].join(" ") + "Q" + (pos[i][0] + 50) / 2 + " " + (pos[i][1] < 50 ? 50 : 60) + " 50 50"; sv += '<path class="px-src-l" vector-effect="non-scaling-stroke" d="' + d + '"/><path class="px-src-d" pathLength="1" vector-effect="non-scaling-stroke" style="animation-delay:' + -i * .5 + 's" d="' + d + '"/>'; }); sr.insertAdjacentHTML("beforeend", sv + '</svg><span class="px-core" style="left:auto;top:auto;translate:none;animation:none;padding:0"><b>AI</b></span>'); var core = $(".px-core", sr); core.style.cssText = "translate:none;animation:none;padding:0;position:absolute;border:0;background:linear-gradient(135deg,#F1D7A2,#B98F45)"; }
    var pl = $(".bv-plan"); if (pl && !still) { var rows = $$("p", pl), lab = rows.map(function (r) { return $("b", r).textContent; }), step = 1, t2 = null; seen(pl, function () { if (!t2) t2 = setInterval(function () { step = (step + 1) % 4; rows.forEach(function (r, i) { var s = i < step ? 0 : i === step ? 1 : 2; r.className = "s" + s; $("b", r).textContent = lab[s]; }); }, 1700); }, function () { clearInterval(t2); t2 = null; }); }
    var b6 = $(".b6 .bv"); if (b6) { var L = ar ? { q: "ما أفضل مقهى هادئ في القوز؟", b: "قبل", n: "الآن", me: "موندري", no: "لم يُذكر موندري", d: "اسحب لترى الفرق" } : { q: "Best calm coffee spot in Al Quoz?", b: "Before", n: "Now", me: "Mondri", no: "Mondri is not mentioned", d: "Drag to compare before and after" }, dir = ar ? "rtl" : "ltr";
      var w = el("div", "px-ba", '<div class="px-side was"><div class="px-num">38<small>' + L.b + '</small></div><div class="px-ans" dir="' + dir + '"><p class="px-q">' + L.q + '</p><p>1. Grain &amp; Ember</p><p>2. Saltbox Roastery</p><p>' + L.no + '</p></div></div><div class="px-side now" aria-hidden="true"><div class="px-ans" dir="' + dir + '"><p class="px-q">' + L.q + '</p><p class="m">1. ' + L.me + '</p><p>2. Grain &amp; Ember</p><p>3. Saltbox Roastery</p></div><div class="px-num">86<small>' + L.n + '</small></div></div><div class="px-han"><svg viewBox="0 0 24 24"><path d="M8 7l-5 5 5 5M16 7l5 5-5 5"/></svg></div><input type="range" min="0" max="100" value="50" aria-label="' + L.d + '">');
      b6.replaceWith(w); var ri = $("input", w), touched = false, set = function (v) { w.style.setProperty("--p", v + "%"); }; ri.addEventListener("input", function () { touched = true; set(ri.value); });
      w.addEventListener("pointermove", function (e) { if (e.pointerType === "mouse") { touched = true; var r = w.getBoundingClientRect(), v = cl((e.clientX - r.left) / r.width * 100, 0, 100); ri.value = v; set(v); } });
      if (!still) { var on = false; seen(w, function () { on = true; (function s(t) { if (!on || touched) return; set(50 + Math.sin(t / 1100) * 30); requestAnimationFrame(s); })(performance.now()); }, function () { on = false; }); } }
    var says = $(".bv-says"); if (says && !still) { var sp = $("p.n span", says), was = sp.textContent, busy = false; seen(says, async function () { if (busy) return; busy = true; for (var i = 1; i <= was.length; i++) { sp.textContent = was.slice(0, i); await wait(28); } busy = false; }); }
  })();

  /* ---------- SEO, AEO, GEO, Maps tabs ---------- */
  (function () {
    var box = $("[data-px]"); if (!box) return; var tabs = $$(".sx-tab", box), pan = $$(".sx-panel", box), c = 0, t = null, held = still;
    var show = function (i, f) { c = (i + tabs.length) % tabs.length; tabs.forEach(function (b, k) { b.classList.toggle("on", k === c); b.setAttribute("aria-selected", k === c); b.tabIndex = k === c ? 0 : -1; }); pan.forEach(function (p, k) { p.classList.toggle("on", k === c); }); if (f) tabs[c].focus(); };
    var stop = function () { held = true; clearInterval(t); };
    tabs.forEach(function (b, k) { b.addEventListener("click", function () { stop(); show(k); }); b.addEventListener("keydown", function (e) { var n = rtl ? "ArrowLeft" : "ArrowRight", p = rtl ? "ArrowRight" : "ArrowLeft"; if (e.key === n || e.key === p) { e.preventDefault(); stop(); show(c + (e.key === n ? 1 : -1), true); } }); });
    seen(box, function () { if (!held) { clearInterval(t); t = setInterval(function () { show(c + 1); }, 5200); } }, function () { clearInterval(t); });
  })();

  /* ---------- proof chart: drag the weeks ---------- */
  (function () {
    var ol = $(".v9-chart ol"); if (!ol) return; var li = $$("li", ol), at = [0, 3, 8], val = [38, 61, 86], nums = li.map(number), wk = ar ? "الأسبوع " : "Week ", w = el("div", "px-week", '<span></span><input type="range" min="0" max="8" step="0.1" value="8"><b></b>'), r = $("input", w); $("span", w).textContent = ar ? "حرّك الأسابيع" : "Drag the weeks"; r.setAttribute("aria-label", $("span", w).textContent); $(".v9-note").before(w);
    var set = function (v) { r.value = v; w.style.setProperty("--w", v / 8 * 100 + "%"); $("b", w).textContent = wk + Math.floor(+v + .01); li.forEach(function (l, i) { var k = i ? cl((v - at[i - 1]) / (at[i] - at[i - 1]), 0, 1) : 1; $(".bar", l).style.setProperty("--f", k * 100); l.classList.toggle("lit", k > .98); nums[i].textContent = i ? Math.round(val[i - 1] + (val[i] - val[i - 1]) * k) : 38; }); }; set(still ? 8 : 0);
    var d = false; r.addEventListener("input", function () { d = true; set(+r.value); }); seen(ol, function () { if (!d && !still && +r.value < 1) tween(0, 8, 3200, function (v) { if (!d) set(v); }); });
  })();

  /* ---------- the gold smile ---------- */
  function gold() {
    var host = [], a = el("div", "px-gold"), b = el("div", "px-gold2"); [a, b].forEach(function (x) { x.setAttribute("aria-hidden", "true"); }); if (hx) hx.appendChild(a); var fin = $(".v4-final-in"); if (fin) fin.insertBefore(b, fin.firstChild);
    var T = window.T3, R; try { R = new T.WebGLRenderer({ antialias: true, alpha: true }); } catch (e) { a.remove(); b.remove(); H.classList.add("px-nogl"); return; }
    R.toneMapping = T.ACESFilmicToneMapping; R.setPixelRatio(Math.min(devicePixelRatio, 2));
    var S = new T.Scene(), cam = new T.PerspectiveCamera(26, 1, 1, 900); cam.position.z = 160; var E = new T.Scene(); E.background = new T.Color(0xb8985a);
    [[0, 9, 3, 14, 3, 0xffffff, 9], [-9, 1, 6, 1.6, 11, 0xfff0d0, 8], [9, -1, 5, 2.6, 9, 0xffd08a, 5], [0, -8, 5, 12, 2.4, 0xffb860, 2.2], [2, 3, 11, 5, 1.1, 0xffffff, 7], [-6, 5, 8, 6, 5, 0xfff3d6, 5], [-3, 0, -9, 14, 9, 0xffe0a0, 1.2], [6, 5, 8, 5, 4, 0xffe2a8, 4], [-3.5, -3, 9, 5, 1.3, 0x3a1c04, 1], [5, 1.5, 9, 1, 6, 0x4a2606, 1], [0, 6.4, 7, 16, .8, 0x5a3208, 1]].forEach(function (l) { var m = new T.Mesh(new T.BoxGeometry(l[3], l[4], .1), new T.MeshBasicMaterial({ color: new T.Color(l[5]).multiplyScalar(l[6]) })); m.position.set(l[0], l[1], l[2]); m.lookAt(0, 0, 0); E.add(m); });
    S.environment = new T.PMREMGenerator(R).fromScene(E, .025).texture; var mat = new T.MeshPhysicalMaterial({ color: 0xffcb55, metalness: 1, roughness: .17, clearcoat: .6, clearcoatRoughness: .08 }), G = new T.Group(), eyes = [], mouth;
    $$(".brand .mark path").slice(0, 3).map(function (p) { return p.getAttribute("d"); }).forEach(function (d, k) {
      var sh = T.SVGLoader.createShapes(new T.SVGLoader().parse('<svg><path d="' + d + '"/></svg>').paths[0]), g = new T.ExtrudeGeometry(sh, { depth: k ? 2.4 : 3.4, bevelThickness: k ? 2.4 : 2.3, bevelSize: k ? 1.9 : 1.5, bevelOffset: k ? -1.3 : -1, bevelSegments: k ? 2 : 4, curveSegments: 70 }), c = [[31, 36.5], [25, 23], [39.5, 13.5]][k];
      g.translate(-c[0], -c[1], -2); g.scale(1, -1, 1); ["position", "normal", "uv"].forEach(function (n) { var at = g.attributes[n], s = at.itemSize, A = at.array; for (var i = 0; i < at.count; i += 3) for (var j = 0; j < s; j++) { var x = i * s + j, y = (i + 1) * s + j, q = A[x]; A[x] = A[y]; A[y] = q; } });
      var m = new T.Mesh(g, mat); G.add(m); if (k) eyes.push(m); else mouth = m; }); S.add(G);
    var cur = null, vw = 1, vh = 1, mx = 0, my = 0, rx = 0, ry = 0, joy = 0, jt = 0, spin = still ? 0 : -1.4;
    function size() { if (!cur) return; var w = cur.clientWidth, h = cur.clientHeight; R.setSize(w, h, false); cam.aspect = w / h; cam.updateProjectionMatrix(); vh = 2 * 160 * Math.tan(13 * Math.PI / 180); vw = vh * w / h;
      { var q = Math.min(vh * .8 / 46, vw * .84 / 58); mouth.scale.set(q, q, q); mouth.position.set(0, -7.5 * q, 0); eyes.forEach(function (e, i) { e.userData = { s: q, x: (i ? 8.5 : -6) * q, y: (i ? 15.5 : 6) * q }; }); } }
    var last = 0; addEventListener("resize", size); addEventListener("pointermove", function (e) { mx = e.clientX / innerWidth * 2 - 1; my = e.clientY / innerHeight * 2 - 1; }, { passive: true });
    $$("[data-url-form] input").forEach(function (i) { i.addEventListener("focus", function () { jt = 1; }); i.addEventListener("blur", function () { jt = 0; }); });
    (function loop(ms) { requestAnimationFrame(loop); if (D.hidden) return; var ra = a.getBoundingClientRect(), h = ra.bottom > 0 ? a : b, r = h.getBoundingClientRect(); if (r.bottom < 0 || r.top > innerHeight) return; if (h !== cur) { cur = h; h.appendChild(R.domElement); size(); } if (still && last > 3) return; last++;
      var t = ms / 1000; joy += (jt - joy) * .09; spin += -spin * .035; var amp = 1; rx += (my * .2 * amp - rx) * .06; ry += (mx * .55 * amp - ry) * .06; var idle = still ? 0 : Math.sin(t * .7) * .16 * amp;
      G.rotation.set(rx + .05, ry + idle, 0); mouth.rotation.set(0, spin, 0); G.position.y = still ? 0 : Math.sin(t * 1.1) * .5;
      var bl = !still && t % 4.2 < .15 ? .12 : 1; eyes.forEach(function (e, i) { var u = e.userData; e.scale.set(u.s, e.scale.y + (u.s * bl - e.scale.y) * .5, u.s); e.position.set(u.x, u.y + joy * u.s * 2.4, 0); e.rotation.y = still ? 0 : t * (i ? .8 : -.8) + spin * 3; }); R.render(S, cam); })(0);
    addEventListener("load", size);
  }
  var s = D.createElement("script"); s.src = base + "three-gold.js"; s.onload = function () { try { gold(); } catch (e) { console.warn(e); } }; (window.requestIdleCallback || setTimeout)(function () { D.head.appendChild(s); }, { timeout: 900 });
})();
