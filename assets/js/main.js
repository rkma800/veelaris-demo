/* Veelaris – main.js v5 */

/* =====================================================================
   SETTINGS – the only part you normally need to edit
   ===================================================================== */
var CONFIG = {
  phone: "385953781148",       // WhatsApp/Viber number, digits only with country code, e.g. "385911234567"
  phoneLabel: "+385 95 378 1148",  // how the number is shown on the page, e.g. "+385 91 123 4567"
  ga4: ""          // optional Google Analytics 4 ID, e.g. "G-XXXXXXXXXX". Empty = no analytics, no cookie banner
};
/* ===================================================================== */

(function () {
  "use strict";
  var d = document, w = window, html = d.documentElement;
  var $ = function (s, c) { return (c || d).querySelector(s); };
  var $$ = function (s, c) { return [].slice.call((c || d).querySelectorAll(s)); };
  var T = {};
  try { T = JSON.parse($("#cfg").textContent); } catch (e) {}
  var reduce = w.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches;
  var fine = w.matchMedia && matchMedia("(pointer: fine)").matches;
  var small = w.innerWidth < 700;
  var store = {
    get: function (k, s) { try { return (s ? sessionStorage : localStorage).getItem(k); } catch (e) { return null; } },
    set: function (k, v, s) { try { (s ? sessionStorage : localStorage).setItem(k, v); } catch (e) {} }
  };
  function safe(fn) { try { fn(); } catch (e) { if (w.console) console.warn(e); } }

  /* toast */
  var toastEl = $("#toast"), toastT;
  function toast(msg) {
    if (!toastEl) return;
    toastEl.textContent = msg;
    toastEl.classList.add("on");
    clearTimeout(toastT);
    toastT = setTimeout(function () { toastEl.classList.remove("on"); }, 4200);
  }

  /* intro */
  safe(function () {
    var intro = $("#intro");
    if (!intro || !html.classList.contains("intro-on")) { if (intro) intro.remove(); return; }
    var done = false;
    function hide() {
      if (done) return; done = true;
      intro.classList.add("off");
      setTimeout(function () { intro.remove(); html.classList.remove("intro-on"); }, 650);
    }
    setTimeout(hide, 1700);
    intro.addEventListener("click", hide);
    d.addEventListener("keydown", hide, { once: true });
  });

  /* larger text */
  safe(function () {
    var b = $(".aplus"); if (!b) return;
    b.setAttribute("aria-pressed", html.classList.contains("big"));
    b.addEventListener("click", function () {
      var on = html.classList.toggle("big");
      b.setAttribute("aria-pressed", on);
      store.set("veelaris-big", on ? "1" : "0");
    });
  });

  /* mobile menu */
  safe(function () {
    var b = $(".burger"), m = $("#mnav"); if (!b || !m) return;
    function set(open) {
      m.hidden = !open;
      b.setAttribute("aria-expanded", open);
      d.body.style.overflow = open ? "hidden" : "";
    }
    b.addEventListener("click", function () { set(m.hidden); });
    $$("a", m).forEach(function (a) { a.addEventListener("click", function () { set(false); }); });
    d.addEventListener("keydown", function (e) { if (e.key === "Escape" && !m.hidden) { set(false); b.focus(); } });
    w.addEventListener("resize", function () { if (w.innerWidth > 900 && !m.hidden) set(false); });
  });

  /* language menu + remembered choice */
  safe(function () {
    var dd = $("details.lang");
    if (dd) {
      d.addEventListener("click", function (e) { if (dd.open && !dd.contains(e.target)) dd.open = false; });
      d.addEventListener("keydown", function (e) { if (e.key === "Escape" && dd.open) { dd.open = false; $("summary", dd).focus(); } });
    }
    $$("a[hreflang]").forEach(function (a) {
      a.addEventListener("click", function () { store.set("veelaris-lang", a.getAttribute("hreflang")); });
    });
  });

  /* suggest the visitor's own language (never redirects) */
  safe(function () {
    var box = $("#langhint"), L = T.langs; if (!box || !L) return;
    if (store.get("veelaris-lang") || store.get("veelaris-lh", true)) return;
    var map = { hr: "hr", sr: "sr", bs: "bs", sl: "sl", mk: "mk", de: "de", en: "en", sh: "sr", cnr: "sr" };
    var want = null;
    (navigator.languages || [navigator.language || ""]).some(function (l) {
      var c = String(l).toLowerCase().split("-")[0];
      if (map[c]) { want = map[c]; return true; }
      return false;
    });
    if (!want) want = "en";
    if (want === T.lang || !L[want]) return;
    var a = $("#langhint-a");
    a.textContent = L[want].msg;
    a.href = L[want].url;
    a.lang = want;
    a.addEventListener("click", function () { store.set("veelaris-lang", want); });
    $("#langhint-x").addEventListener("click", function () { box.hidden = true; store.set("veelaris-lh", "1", true); });
    setTimeout(function () { box.hidden = false; }, 2400);
    setTimeout(function () { box.hidden = true; }, 16000);
  });

  /* contact buttons */
  safe(function () {
    var num = String(CONFIG.phone || "").replace(/\D/g, "");
    var label = CONFIG.phoneLabel || (num ? "+" + num : "");
    if (label) $$("[data-phone]").forEach(function (el) { el.textContent = label; });

    function text(el) {
      var s = el.getAttribute("data-s");
      return (T.waMsg || "") + (s ? " " + (T.interested || "") + ": " + s + "." : "");
    }
    function track(channel, at) {
      w.dataLayer = w.dataLayer || [];
      w.dataLayer.push({ event: "contact_click", channel: channel, placement: at || "", page_language: T.lang });
      if (typeof w.gtag === "function") w.gtag("event", "generate_lead", { method: channel, placement: at || "" });
    }
    $$("[data-c]").forEach(function (el) {
      var ch = el.getAttribute("data-c");
      if (num) {
        if (ch === "wa") { el.href = "https://wa.me/" + num + "?text=" + encodeURIComponent(text(el)); el.target = "_blank"; el.rel = "noopener"; }
        else { el.href = "viber://chat?number=%2B" + num; }
      }
      el.addEventListener("click", function (e) {
        track(ch, el.getAttribute("data-at"));
        if (!num) { e.preventDefault(); toast(T.noPhone || ""); return; }
        if (ch === "vb" && !/Android|iPhone|iPad|iPod/i.test(navigator.userAgent)) {
          setTimeout(function () { if (!d.hidden) toast((T.viberHint || "") + " " + label); }, 1400);
        }
      });
    });

    var cp = $(".phone__copy");
    if (cp) cp.addEventListener("click", function () {
      if (!num) { toast(T.noPhone || ""); return; }
      var done = function () { toast(T.copied || label); };
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(label).then(done, function () { toast(label); });
      else toast(label);
    });
  });

  /* testimonials: show more */
  safe(function () {
    var b = $("#more"), q = $("#quotes"); if (!b || !q) return;
    if (!$(".quote.more", q)) { b.parentNode.remove(); return; }
    b.addEventListener("click", function () {
      q.classList.add("all");
      b.setAttribute("aria-expanded", "true");
      b.parentNode.remove();
      var first = $(".quote.more", q); if (first) { first.tabIndex = -1; first.focus({ preventScroll: true }); }
    });
  });

  /* floating button (desktop) + bottom bar (mobile) */
  safe(function () {
    if (!("IntersectionObserver" in w)) return;
    var fab = $(".fab"), bar = $(".cbar");
    var heroCta = $(".hero .cta"), contact = $(".contact__btns");
    var heroIn = true, contactIn = false;
    function upd() {
      if (fab) fab.classList.toggle("on", !heroIn && !contactIn);
      if (bar) bar.classList.toggle("off", contactIn);
    }
    var io = new IntersectionObserver(function (es) {
      es.forEach(function (e) {
        if (e.target === heroCta) heroIn = e.isIntersecting;
        if (e.target === contact) contactIn = e.isIntersecting;
      });
      upd();
    }, { threshold: 0 });
    if (heroCta) io.observe(heroCta);
    if (contact) io.observe(contact);
  });

  /* card spotlight */
  safe(function () {
    if (!fine || reduce) return;
    $$(".card").forEach(function (c) {
      c.addEventListener("pointermove", function (e) {
        var r = c.getBoundingClientRect();
        c.style.setProperty("--mx", (e.clientX - r.left) + "px");
        c.style.setProperty("--my", (e.clientY - r.top) + "px");
      });
    });
  });

  /* cookies + optional analytics */
  safe(function () {
    var bar = $("#cookie"), dlg = $("#cdlg"), sw = $("#ck-a");
    var choice = store.get("veelaris-ck");
    function loadGA() {
      if (!CONFIG.ga4 || w.gtag) return;
      w.dataLayer = w.dataLayer || [];
      w.gtag = function () { w.dataLayer.push(arguments); };
      w.gtag("js", new Date());
      w.gtag("config", CONFIG.ga4);
      var s = d.createElement("script");
      s.async = true;
      s.src = "https://www.googletagmanager.com/gtag/js?id=" + encodeURIComponent(CONFIG.ga4);
      d.head.appendChild(s);
    }
    function save(v) {
      store.set("veelaris-ck", v);
      if (bar) bar.hidden = true;
      if (dlg && dlg.open) dlg.close();
      if (v === "all") loadGA();
      toast(T.saved || "");
    }
    if (choice === "all") loadGA();
    if (CONFIG.ga4 && !choice && bar) setTimeout(function () { bar.hidden = false; }, 1200);
    if (sw) sw.checked = choice === "all";
    $$("[data-ck]").forEach(function (b) {
      b.addEventListener("click", function () {
        var a = b.getAttribute("data-ck");
        if (a === "settings") { if (dlg && dlg.showModal) dlg.showModal(); return; }
        if (a === "close") { dlg.close(); return; }
        if (a === "accept") save("all");
        else if (a === "reject") save("necessary");
        else if (a === "save") save(sw && sw.checked ? "all" : "necessary");
      });
    });
  });

  /* year */
  safe(function () { $$("[data-year]").forEach(function (el) { el.textContent = new Date().getFullYear(); }); });

  /* ---------------- ambience ---------------- */
  var dpr = Math.min(w.devicePixelRatio || 1, 2);

  /* starfield */
  safe(function () {
    var c = $("#sky"); if (!c) return;
    var g = c.getContext("2d"), W, H, S = [];
    function rs() {
      W = w.innerWidth; H = w.innerHeight;
      c.width = W * dpr; c.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
      S = [];
      var n = Math.round(Math.min(small ? 70 : 140, W * H / 9000));
      for (var i = 0; i < n; i++) S.push({ x: Math.random() * W, y: Math.random() * H, r: Math.random() * 1.2 + .2, p: Math.random() * 6.28, f: Math.random() * .8 + .4 });
      if (reduce) draw(0);
    }
    function draw(t) {
      g.clearRect(0, 0, W, H);
      g.fillStyle = "#f9e6de";
      for (var i = 0; i < S.length; i++) {
        var s = S[i];
        g.globalAlpha = reduce ? .5 : .25 + .45 * Math.abs(Math.sin(t / 1600 * s.f + s.p));
        g.beginPath(); g.arc(s.x, s.y, s.r, 0, 6.283); g.fill();
      }
      g.globalAlpha = 1;
    }
    rs(); w.addEventListener("resize", rs);
    if (!reduce) (function loop(t) { draw(t); w.requestAnimationFrame(loop); })(0);
  });

  /* floating crystals + sacred geometry */
  safe(function () {
    var G = $("#geo"); if (!G) return;
    var SH = {
      crystal: '<polygon points="50,2 82,30 70,98 30,98 18,30"/><path d="M18 30h64M50 2L40 98M50 2l10 96M18 30l22 68M82 30L60 98"/><polygon class="gl" points="50,2 82,30 60,30"/>',
      diamond: '<polygon points="50,4 92,50 50,96 8,50"/><path d="M8 50h84M50 4L34 50l16 46M50 4l16 46-16 46"/><polygon class="gl" points="50,4 92,50 50,50"/>',
      hex: '<polygon points="50,4 90,27 90,73 50,96 10,73 10,27"/><path d="M50 50v46M50 50L10 27M50 50l40-23"/><polygon class="gl" points="50,4 90,27 50,50"/>',
      merk: '<polygon points="50,6 92,78 8,78"/><polygon points="50,94 92,22 8,22"/>',
      ring: '<circle cx="50" cy="50" r="44"/><circle cx="50" cy="50" r="30"/><circle cx="50" cy="50" r="3"/>',
      flower: '<circle cx="50" cy="50" r="16"/><circle cx="50" cy="34" r="16"/><circle cx="50" cy="66" r="16"/><circle cx="36" cy="42" r="16"/><circle cx="64" cy="42" r="16"/><circle cx="36" cy="58" r="16"/><circle cx="64" cy="58" r="16"/><circle cx="50" cy="50" r="32"/>',
      cluster: '<polygon points="30,98 20,50 34,10 46,50 44,98"/><polygon points="44,98 50,36 62,4 74,40 70,98"/><polygon points="68,98 76,58 88,28 96,64 92,98"/><polygon class="gl" points="62,4 74,40 50,36"/>',
      star: '<polygon points="50,4 61,39 96,50 61,61 50,96 39,61 4,50 39,39"/>'
    };
    // shape, left %, top %, size px, tilt, depth, duration s, delay s, tint
    var L = [["crystal", 2, 14, 110, -12, 1.2, 22, 0, ""], ["cluster", 89, 10, 130, 8, .8, 26, 2, "v"], ["diamond", 93, 42, 70, 14, 1.6, 18, 1, ""], ["hex", 3, 46, 90, 0, 1, 24, 3, "v"], ["merk", 86, 66, 120, 0, .9, 28, 0, ""], ["flower", 1, 84, 150, 0, .7, 30, 4, "v"], ["star", 94, 88, 56, 0, 1.8, 16, 1, ""], ["crystal", 22, 90, 80, 18, 1.1, 23, 5, "v"], ["ring", 70, 92, 90, 0, 1.3, 21, 3, ""], ["star", 30, 26, 40, 0, 1.7, 17, 2, "v"]];
    if (small) L = L.filter(function (a, i) { return i % 2 === 0; });
    var els = L.map(function (a) {
      var e = d.createElement("div");
      e.className = "gs " + a[8];
      e.style.cssText = "left:" + a[1] + "%;top:" + a[2] + "%;width:" + a[3] + "px;height:" + a[3] + "px;--r:" + a[4] + "deg;--dur:" + a[6] + "s;--dl:-" + a[7] + "s";
      e.innerHTML = '<svg viewBox="0 0 100 100">' + SH[a[0]] + "</svg>";
      G.appendChild(e);
      return e;
    });
    if (reduce) return;
    var tk = false;
    function dr() {
      tk = false;
      var y = w.scrollY;
      for (var i = 0; i < els.length; i++) {
        var a = L[i];
        els[i].style.transform = "translate3d(" + (Math.cos(y / 900 + i) * 14 * a[5]).toFixed(1) + "px," + (Math.sin(y / 700 + i) * 22 * a[5]).toFixed(1) + "px,0)";
      }
    }
    w.addEventListener("scroll", function () { if (!tk) { tk = true; w.requestAnimationFrame(dr); } }, { passive: true });
    dr();
  });

  /* sparkle dust around the crystal ball */
  safe(function () {
    var cv = $(".dust"); if (!cv) return;
    var g = cv.getContext("2d"), W, H, P = [], vis = true;
    function rs() {
      var r = cv.getBoundingClientRect(); W = r.width; H = r.height;
      cv.width = W * dpr; cv.height = H * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0);
      P = [];
      var n = small ? 70 : 130;
      for (var i = 0; i < n; i++) {
        var b = Math.pow(Math.random(), 1.6) * (Math.random() < .5 ? -1 : 1);
        P.push({ x: Math.random() * W, y: H / 2 + b * H * .4 + (Math.random() - .5) * H * .12, r: Math.random() * 1.5 + .4, f: Math.random() * 1.6 + .5, p: Math.random() * 6.28, vx: (Math.random() - .5) * .08, vy: (Math.random() - .5) * .05, c: Math.random() < .55 ? "248,222,210" : (Math.random() < .5 ? "169,196,232" : "255,255,255") });
      }
      if (reduce) draw(0);
    }
    function draw(t) {
      g.clearRect(0, 0, W, H);
      for (var i = 0; i < P.length; i++) {
        var p = P[i];
        if (!reduce) { p.x += p.vx; p.y += p.vy; if (p.x < 0) p.x = W; if (p.x > W) p.x = 0; }
        var a = reduce ? .7 : .2 + .8 * Math.abs(Math.sin(t / 1000 * p.f + p.p));
        g.globalAlpha = a; g.fillStyle = "rgb(" + p.c + ")";
        g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.283); g.fill();
        if (p.r > 1.5 && a > .8) { g.globalAlpha = a * .5; g.fillRect(p.x - 4, p.y - .4, 8, .8); g.fillRect(p.x - .4, p.y - 4, .8, 8); }
      }
      g.globalAlpha = 1;
    }
    rs(); w.addEventListener("resize", rs);
    if (reduce) return;
    if ("IntersectionObserver" in w) new IntersectionObserver(function (e) { vis = e[0].isIntersecting; }).observe(cv);
    (function loop(t) { if (vis) draw(t); w.requestAnimationFrame(loop); })(0);
  });

  /* cursor sparkle trail (mouse only) */
  safe(function () {
    if (reduce || !fine) return;
    var fx = d.createElement("canvas");
    fx.setAttribute("aria-hidden", "true");
    fx.style.cssText = "position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:120";
    d.body.appendChild(fx);
    var g = fx.getContext("2d"), P = [], mx = -99, my = -99, lm = 0, run = false;
    function fr() { fx.width = w.innerWidth * dpr; fx.height = w.innerHeight * dpr; g.setTransform(dpr, 0, 0, dpr, 0, 0); }
    fr(); w.addEventListener("resize", fr);
    function star(x, y, r) { g.beginPath(); for (var i = 0; i < 8; i++) { var a = i * Math.PI / 4, rr = i % 2 ? r * .35 : r; g.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g.closePath(); g.fill(); }
    function tick() {
      g.clearRect(0, 0, w.innerWidth, w.innerHeight);
      if (mx > 0) { var gr = g.createRadialGradient(mx, my, 0, mx, my, 50); gr.addColorStop(0, "rgba(248,222,210,.16)"); gr.addColorStop(1, "rgba(248,222,210,0)"); g.fillStyle = gr; g.fillRect(mx - 50, my - 50, 100, 100); }
      for (var i = P.length - 1; i >= 0; i--) {
        var p = P[i]; p.x += p.vx; p.y += p.vy; p.vy += .012; p.l -= .024;
        if (p.l <= 0) { P.splice(i, 1); continue; }
        g.globalAlpha = p.l; g.fillStyle = "rgb(" + p.c + ")";
        if (p.s) star(p.x, p.y, p.r * 2.2); else { g.beginPath(); g.arc(p.x, p.y, p.r, 0, 6.283); g.fill(); }
      }
      g.globalAlpha = 1;
      if (P.length || (mx > 0 && Date.now() - lm < 400)) w.requestAnimationFrame(tick);
      else { run = false; mx = -99; g.clearRect(0, 0, w.innerWidth, w.innerHeight); }
    }
    w.addEventListener("pointermove", function (e) {
      if (e.pointerType !== "mouse") return;
      mx = e.clientX; my = e.clientY; lm = Date.now();
      if (Math.random() < .7) P.push({ x: mx + (Math.random() - .5) * 8, y: my + (Math.random() - .5) * 8, vx: (Math.random() - .5) * 1, vy: Math.random() * .8 + .2, l: 1, r: Math.random() * 2.2 + .8, s: Math.random() < .4, c: Math.random() < .25 ? "255,255,255" : "248,222,210" });
      if (P.length > 100) P.splice(0, P.length - 100);
      if (!run) { run = true; w.requestAnimationFrame(tick); }
    }, { passive: true });
  });
})();
