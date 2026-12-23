/* Pagina iniziale, sfondo e cambio scheda, nello stile «Respiro» (kit "4 STILI
   SITO", 22/12/2026): lettere che si allargano e si stringono, cerchio di titoli
   sfuocato dietro, titolo che riempie lo schermo e atterra al suo posto.
   I dati restano quelli del motore: data.json, data-premarket.json, notizie.json. */
(function () {
  var TONE = { chiusura: "black", premarket: "black", maxocoerenza: "black", maxoleva: "black" };
  var SEZIONE = { chiusura: "sk-root", premarket: "sk-root", maxocoerenza: "mq-root", maxoleva: "ml-root" };
  var ORDER = ["chiusura", "premarket", "maxocoerenza", "maxoleva"];
  var root = document.getElementById("mq-home");
  var canvas = document.getElementById("mq-home-canvas");
  var block = document.getElementById("mq-home-block");
  if (!root || !canvas || !block) return;

  var CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,+-%&/^=()'·ÀÈÉÌÒÙ".split("");
  var INDEX = {};
  CHARS.forEach(function (c, i) { INDEX[c] = i; });
  var FONT = '"Martian Mono", ui-monospace, monospace';
  var sheets = {};
  var fontAsked = false;
  var FS = 0.052;
  var PER_RING = Math.round((Math.PI * 2) / (FS * 0.68));
  var STEP = (Math.PI * 2) / PER_RING;
  var SIZES = [14, 28, 56];

  function clamp(v, a, b) {
    a = a === undefined ? 0 : a;
    b = b === undefined ? 1 : b;
    return Math.min(b, Math.max(a, v));
  }
  function easeInOut(t) {
    return t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  }
  function hash(x, y) {
    var h = Math.imul(x | 0, 374761393) ^ Math.imul((y || 0) | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function noise(x, seed) {
    var i = Math.floor(x);
    var f = x - i;
    return hash(i, seed) + (hash(i + 1, seed) - hash(i, seed)) * f * f * (3 - 2 * f);
  }
  function reduced() {
    return window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  }
  function readTheme(el) {
    var s = getComputedStyle(el);
    function v(name, fallback) { return (s.getPropertyValue(name) || "").trim() || fallback; }
    return {
      bg: v("--background", "#000"),
      fg: v("--foreground", "#fff"),
      muted: v("--muted-foreground", "#b5b5b5"),
      gain: v("--gain", "#3ddc84"),
      loss: v("--loss", "#ff5d5d"),
      primary: v("--primary", "#fff")
    };
  }
  function sheet(color, size) {
    if (!fontAsked && document.fonts) {
      fontAsked = true;
      document.fonts.load("condensed 600 20px " + FONT).then(function () { sheets = {}; }, function () {});
    }
    var key = color + "|" + size;
    if (sheets[key]) return sheets[key];
    var c = document.createElement("canvas");
    var gw = Math.ceil(size * 0.72);
    var gh = Math.ceil(size * 1.3);
    c.width = gw * CHARS.length;
    c.height = gh;
    var x = c.getContext("2d");
    if (x) {
      x.font = "condensed 600 " + size + "px " + FONT;
      x.textAlign = "center";
      x.textBaseline = "middle";
      x.fillStyle = color;
      CHARS.forEach(function (ch, i) { x.fillText(ch, gw * (i + 0.5), gh / 2); });
    }
    sheets[key] = { canvas: c, size: size, gw: gw, gh: gh };
    return sheets[key];
  }
  function colorFor(theme, tone) {
    return tone > 0 ? theme.gain : tone < 0 ? theme.loss : theme.fg;
  }
  function toCells(words) {
    var list = words && words.length ? words : [
      { text: "MAXONDA", tone: 0 },
      { text: "MAXOMISURA", tone: 0 },
      { text: "MAXOCOERENZA", tone: 0 },
      { text: "MAXOLEVA", tone: 0 }
    ];
    var out = [];
    while (out.length < 120) {
      list.forEach(function (w) {
        String(w.text || "").toUpperCase().split("").forEach(function (ch) {
          out.push({ ch: ch, tone: w.tone || 0 });
        });
        out.push({ ch: " ", tone: 0 }, { ch: " ", tone: 0 });
      });
    }
    return out;
  }
  function fitCanvas(cv, w, h) {
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    var W = Math.round(w * dpr);
    var H = Math.round(h * dpr);
    if (cv.width !== W) cv.width = W;
    if (cv.height !== H) cv.height = H;
    return dpr;
  }
  function drawTunnel(ctx, f) {
    var w = f.w, h = f.h, dpr = f.dpr, z = f.z, t = f.t, cells = f.cells, theme = f.theme;
    var cx = f.cx, cy = f.cy;
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = "source-over";
    ctx.globalAlpha = 1;
    ctx.clearRect(0, 0, w * dpr, h * dpr);
    ctx.fillStyle = theme.bg;
    ctx.fillRect(0, 0, w * dpr, h * dpr);
    var far = Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy));
    var skip = f.hole || 0;
    var kz = Math.floor(z);
    for (var i = 0; i < 60; i++) {
      var r = 24 * Math.pow(1.175, i + z - kz);
      var fs = r * FS;
      if (r > far + fs) break;
      var fade = f.clear ? clamp((r - f.clear.inner) / Math.max(1, f.clear.outer - f.clear.inner)) : 1;
      if (r < skip || fade <= 0) continue;
      var k = i - kz;
      var rot = t * (hash(k, 1) > 0.5 ? 1 : -1) * (0.03 + hash(k, 2) * 0.06) + hash(k, 3) * 6.283;
      var start = Math.floor(hash(k, 4) * cells.length);
      var open = 0.24 + hash(k, 5) * 0.3;
      var size = 56;
      for (var s = 0; s < SIZES.length; s++) { if (SIZES[s] >= fs * dpr) { size = SIZES[s]; break; } }
      ctx.globalAlpha = fade * clamp(i / 5);
      for (var j = 0; j < PER_RING; j++) {
        var a = rot + j * STEP;
        var cos = Math.cos(a);
        var sin = Math.sin(a);
        var x = cx + cos * r;
        var y = cy + sin * r;
        if (x < -fs || x > w + fs || y < -fs || y > h + fs) continue;
        if (fs < 4.2 || noise(j * 0.11, k * 7 + 11) < open) {
          if (j % 3) continue;
          var d = clamp(fs * 0.09, 0.8, 2.2) * dpr;
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.fillStyle = theme.muted;
          ctx.fillRect(x * dpr - d / 2, y * dpr - d / 2, d, d);
          continue;
        }
        var cell = cells[(start + j) % cells.length];
        var g = cell && INDEX[cell.ch];
        if (!cell || g === undefined) continue;
        var sh = sheet(colorFor(theme, cell.tone), size);
        var sc = (fs * dpr) / sh.size;
        ctx.setTransform(-sin * sc, cos * sc, -cos * sc, -sin * sc, x * dpr, y * dpr);
        ctx.drawImage(sh.canvas, g * sh.gw, 0, sh.gw, sh.gh, -sh.gw / 2, -sh.gh / 2, sh.gw, sh.gh);
      }
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalAlpha = 1;
    if (f.hole > 0) {
      ctx.globalCompositeOperation = "destination-out";
      ctx.beginPath();
      ctx.arc(cx * dpr, cy * dpr, f.hole * dpr, 0, 7);
      ctx.fill();
      ctx.globalCompositeOperation = "source-over";
    }
  }

  // Le lettere vicine al puntatore si allargano, le altre si stringono; la riga
  // resta larga uguale. Senza puntatore l'onda va e viene da sola.
  var titolo = document.querySelector("#home-title span");
  var parola = titolo ? titolo.textContent.trim() : "";
  if (titolo) {
    titolo.parentNode.setAttribute("aria-label", parola);
    titolo.setAttribute("aria-hidden", "true");
    titolo.innerHTML = parola.split("").map(function (l) { return "<i>" + l + "</i>"; }).join("");
  }
  var lettere = titolo ? [].slice.call(titolo.children) : [];
  var onda = 0.5, mouse = null;
  function respiraTitolo(t) {
    if (!lettere.length) return;
    onda += ((mouse === null ? 0.5 + Math.sin(t * 0.8) * 0.5 : mouse) - onda) * 0.12;
    var g = lettere.map(function (_, i) {
      return Math.exp(-Math.pow(((i + 0.5) / lettere.length - onda) / 0.17, 2));
    });
    var somma = g.reduce(function (a, b) { return a + b; }, 0) || 1;
    lettere.forEach(function (e, i) {
      e.style.fontStretch = clamp(64 + (g[i] / somma) * lettere.length * 21, 62, 125).toFixed(1) + "%";
    });
  }

  // Dietro alle sezioni: lo stesso cerchio di titoli, sfuocato. Si disegna UNA
  // volta, sfocatura compresa, e lo gira il CSS: con filter: blur() il browser
  // rifaceva la sfocatura a ogni fotogramma e lo scorrimento andava a scatti.
  var sfondo = document.createElement("canvas");
  sfondo.id = "rs-sfondo";
  sfondo.setAttribute("aria-hidden", "true");
  document.body.insertBefore(sfondo, document.body.firstChild);
  function ridotto(da, lato) {
    var c = document.createElement("canvas");
    c.width = c.height = lato;
    var x = c.getContext("2d");
    x.imageSmoothingQuality = "high";
    x.drawImage(da, 0, 0, lato, lato);
    return c;
  }
  function disegnaSfondo() {
    var lato = Math.ceil(Math.hypot(window.innerWidth, window.innerHeight));
    var c = document.createElement("canvas"), x = c.getContext("2d");
    if (!x || !lato) return;
    c.width = c.height = Math.round(lato * 0.6);
    drawTunnel(x, { w: lato, h: lato, dpr: 0.6, z: 0, t: 0, cells: cells, theme: readTheme(document.documentElement),
      cx: lato / 2, cy: lato / 2, hole: 0 });
    // Rimpicciolire a meta' per volta e poi riallargare E' una sfocatura, e
    // funziona anche su Safari, che non sfoca dentro il disegno.
    var fine = Math.max(8, Math.round(lato / 13));
    while (c.width > fine * 2) c = ridotto(c, Math.round(c.width / 2));
    c = ridotto(c, fine);
    while (c.width < lato / 4) c = ridotto(c, c.width * 2);
    sfondo.width = sfondo.height = c.width;
    sfondo.style.width = sfondo.style.height = lato + "px";
    sfondo.getContext("2d").drawImage(c, 0, 0);
  }
  var attesa = 0;
  window.addEventListener("resize", function () { clearTimeout(attesa); attesa = setTimeout(disegnaSfondo, 250); });

  var words = [];
  var cells = toCells(words);
  var state = "open";
  var pending = "chiusura";
  var current = "chiusura";
  var still = reduced();
  var ctx = canvas.getContext("2d");
  var pointer = { x: 0, y: 0 };
  var p = 0, z = 0, turn = 0, boost = 0, px = 0, py = 0, revealed = false;
  var prev = performance.now();
  var fast = false;
  var raf = 0;

  function shells() {
    return ["siteNav", "sk-root", "mq-root", "ml-root"].map(function (id) {
      return document.getElementById(id);
    }).filter(Boolean);
  }
  function cover(on) {
    shells().forEach(function (el) { el.inert = on; });
    document.documentElement.style.overflow = on ? "hidden" : "";
  }
  function applyTone(nome) {
    document.documentElement.setAttribute("data-tone", TONE[nome] || "white");
  }
  function syncLabels() {
    var map = { chiusura: "nav-chiusura", premarket: "nav-premarket", maxocoerenza: "nav-coerenza", maxoleva: "nav-leva" };
    document.querySelectorAll("[data-home]").forEach(function (b) {
      var n = document.getElementById(map[b.getAttribute("data-home")]);
      if (n && n.textContent.trim()) b.textContent = n.textContent.trim();
    });
    var enter = document.getElementById("mq-enter");
    if (enter) enter.textContent = document.documentElement.lang === "en" ? "Enter" : "Entra";
  }
  function finish() {
    state = "gone";
    root.hidden = true;
    cover(false);
    applyTone(pending);
    cancelAnimationFrame(raf);
  }
  function tick(now) {
    var dt = Math.min(0.05, (now - prev) / 1000);
    prev = now;
    var leaving = state !== "open";
    if (leaving && (still || !ctx)) { finish(); return; }
    p = clamp(p + ((leaving ? 1 : -1) * dt * 1000) / 1100);
    var e = easeInOut(p);
    var w = root.clientWidth;
    var h = root.clientHeight;
    boost += ((fast || leaving ? 1 : 0) - boost) * (1 - Math.exp(-dt * 4));
    px += (pointer.x - px) * (1 - Math.exp(-dt * 3));
    py += (pointer.y - py) * (1 - Math.exp(-dt * 3));
    z += dt * (0.34 + boost * 1.5 + e * 8) * (leaving || p === 0 ? 1 : -1);
    turn += dt * (1.7 + boost * 2.2);
    root.dataset.live = "";
    if (!leaving) respiraTitolo(now / 1000);
    block.style.opacity = String(clamp(1 - p * 3.2));
    if (ctx && w && h) {
      var r = Math.min(Math.hypot(block.offsetWidth, block.offsetHeight) / 2, Math.min(w, h) * 0.5);
      drawTunnel(ctx, {
        w: w, h: h, dpr: fitCanvas(canvas, w, h), z: z, t: turn, cells: cells,
        theme: readTheme(root),
        cx: w / 2 + px * 26 * (1 - e),
        cy: h / 2 + py * 26 * (1 - e),
        clear: { inner: r * 0.9 * (1 - e), outer: r * 1.4 * (1 - e) + 1 },
        hole: p > 0 ? Math.pow(e, 1.7) * (Math.hypot(w, h) / 2 + 30) : 0
      });
    }
    if (leaving && p > 0.35 && !revealed) { revealed = true; applyTone(pending); }
    if (leaving && p >= 1) { finish(); return; }
    if (!still || leaving) raf = requestAnimationFrame(tick);
  }

  function enter(vista) {
    if (state !== "open") return;
    pending = vista || "chiusura";
    if (window.vaiA) window.vaiA(pending);
    state = "leaving";
    root.setAttribute("data-leaving", "");
    revealed = false;
    if (still) { finish(); return; }
    setTimeout(finish, 2000);
  }
  function show() {
    cancelAnimationFrame(raf);
    state = "open";
    p = 1;
    revealed = false;
    root.hidden = false;
    root.removeAttribute("data-leaving");
    block.style.opacity = "0";
    cover(true);
    document.documentElement.setAttribute("data-tone", "black");
    prev = performance.now();
    raf = requestAnimationFrame(tick);
  }

  var seam = document.createElement("canvas");
  seam.className = "motion-seam";
  seam.hidden = true;
  seam.setAttribute("aria-hidden", "true");
  document.body.appendChild(seam);
  var seaming = false;
  // Il passaggio (1050 ms): il nome della sezione riempie lo schermo e poi ogni
  // lettera atterra al suo posto nel titolo. Dal kit, Respiro/respiro.js.
  var FACCIA = "extra-condensed 900 100px Archivo, Impact, sans-serif";
  function lesto(t) { return 1 - Math.pow(1 - t, 3); }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function mete(x, testo, alta) {
    var nodo = testo.firstChild, corpo = parseFloat(getComputedStyle(testo).fontSize) / 100;
    var m = x.measureText("H"), r = document.createRange();
    var su = m.fontBoundingBoxAscent / (m.fontBoundingBoxAscent + m.fontBoundingBoxDescent);
    return nodo.data.split("").map(function (_, i) {
      r.setStart(nodo, i); r.setEnd(nodo, i + 1);
      var b = r.getBoundingClientRect();
      return { x: b.left, w: b.width, y: b.top + b.height * su - alta * corpo, h: alta * corpo };
    });
  }
  function playSeam(nome) {
    var prima = current;
    current = nome;
    if (state !== "gone" || still || seaming || nome === prima) return;
    var da = ORDER.indexOf(prima), a = ORDER.indexOf(nome);
    var sezione = document.getElementById(SEZIONE[nome]);
    var testo = sezione && sezione.querySelector("h1");
    var x = seam.getContext("2d");
    if (da < 0 || a < 0 || !testo || !x) return;
    seaming = true;
    seam.hidden = false;
    sezione.style.visibility = "hidden";
    var verso = a > da ? 1 : -1, L = null, alta = 70, mostrata = false, finito = false, t0 = 0;
    function chiudi() {
      if (finito) return;
      finito = true;
      shells().forEach(function (s) { s.style.visibility = ""; });
      testo.style.visibility = "";
      seam.hidden = true;
      seaming = false;
    }
    // se la scheda del browser va in secondo piano i fotogrammi si fermano: la
    // sezione non deve restare nascosta
    setTimeout(chiudi, 1600);
    function prepara(W, H) {
      window.scrollTo(0, 0);
      x.font = FACCIA;
      alta = x.measureText("H").actualBoundingBoxAscent || 70;
      var arrivo = mete(x, testo, alta), P = testo.textContent.toUpperCase().split("");
      var pesi = P.map(function (l) { return Math.sqrt(x.measureText(l).width); });
      var tot = pesi.reduce(function (p, q) { return p + q; }, 0), sx = 0;
      L = P.map(function (l, i) {
        var w = pesi[i] / tot * W;
        var o = { l: l, x: sx + 2, w: w - 4, y: 6, h: H - 12, basso: i % 2, meta: arrivo[i],
                  ritardo: (verso > 0 ? i : P.length - 1 - i) / P.length * 0.2 };
        sx += w;
        return o;
      });
    }
    function frame(now) {
      if (finito) return;
      var W = window.innerWidth, H = window.innerHeight, dpr = fitCanvas(seam, W, H);
      x.setTransform(dpr, 0, 0, dpr, 0, 0);
      if (!L) { prepara(W, H); t0 = now; }
      var t = clamp((now - t0) / 1050);
      x.clearRect(0, 0, W, H);
      if (t >= 0.5 && !mostrata) { mostrata = true; sezione.style.visibility = ""; testo.style.visibility = "hidden"; }
      x.fillStyle = "#fff";
      x.font = FACCIA;
      L.forEach(function (o) {
        var su = lesto(clamp((t - o.ritardo) / 0.3)), giu = easeInOut(clamp((t - 0.4 - o.ritardo) / 0.4));
        if (su <= 0) return;
        var h = o.h * su, y = o.basso ? o.y + o.h - h : o.y;
        x.save();
        x.translate(lerp(o.x, o.meta.x, giu), lerp(y, o.meta.y, giu) + lerp(h, o.meta.h, giu));
        x.scale(lerp(o.w, o.meta.w, giu) / x.measureText(o.l).width, lerp(h, o.meta.h, giu) / alta);
        x.fillText(o.l, 0, 0);
        x.restore();
      });
      if (t < 1) requestAnimationFrame(frame); else chiudi();
    }
    requestAnimationFrame(frame);
  }

  window.MaxoHome = {
    tone: function (nome) {
      pending = nome || pending;
      if (state === "gone") {
        playSeam(nome);
        applyTone(nome);
      } else {
        current = pending;
      }
    },
    words: function (rows) {
      words = (rows || []).map(function (r) {
        var ch = Number(r.change_pct);
        return { text: r.symbol || "", tone: !ch ? 0 : ch > 0 ? 1 : -1 };
      }).filter(function (w) { return w.text; });
      cells = toCells(words);
      disegnaSfondo();
    },
    syncLabels: syncLabels,
    show: show,
    inside: function () { return state === "gone"; }
  };

  document.getElementById("mq-enter").addEventListener("click", function () { enter("chiusura"); });
  document.querySelectorAll("[data-home]").forEach(function (b) {
    b.addEventListener("click", function () { enter(b.getAttribute("data-home")); });
  });
  var homeBtn = document.getElementById("nav-home");
  if (homeBtn) homeBtn.addEventListener("click", show);
  root.addEventListener("pointerenter", function (ev) { if (ev.target && ev.target.id === "mq-enter") fast = true; }, true);
  root.addEventListener("pointerleave", function () { fast = false; }, true);
  window.addEventListener("wheel", function (ev) { if (state === "open" && ev.deltaY > 8) enter("chiusura"); }, { passive: true });
  window.addEventListener("keydown", function (ev) {
    if (state !== "open") return;
    var free = !document.activeElement || document.activeElement === document.body;
    if (ev.key === "ArrowDown" || ev.key === "PageDown" || (free && (ev.key === "Enter" || ev.key === " "))) {
      ev.preventDefault();
      enter("chiusura");
    }
  });
  window.addEventListener("pointermove", function (ev) {
    if (ev.pointerType !== "mouse") return;
    mouse = ev.clientX / window.innerWidth;
    pointer.x = (ev.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (ev.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  // I nomi delle colonne restano in vista mentre la tabella scorre con la pagina.
  // La testata vera sta in un riquadro che scorre di lato e li' "sticky" non
  // puo' seguire la pagina: se ne mostra una copia, che passa i tocchi a quella vera.
  function testataCheSegue(tab) {
    var riquadro = tab && tab.parentNode, testa = tab && tab.tHead;
    if (!testa || typeof ResizeObserver === "undefined") return;
    var guscio = document.createElement("div"), segue = document.createElement("div"), copia = document.createElement("table");
    segue.className = "rs-segue";
    segue.setAttribute("aria-hidden", "true");
    copia.className = tab.className;
    segue.appendChild(copia);
    riquadro.parentNode.insertBefore(guscio, riquadro);
    guscio.appendChild(segue);
    guscio.appendChild(riquadro);
    var barra = document.getElementById("siteNav"), prossima = 0;
    function posto() {
      var su = barra ? barra.offsetHeight : 0;
      var r = testa.getBoundingClientRect(), g = guscio.getBoundingClientRect();
      segue.toggleAttribute("data-on", r.height > 0 && r.top < su && g.bottom > su + r.height);
    }
    function ricopia() {
      prossima = 0;
      if (!tab.offsetWidth) { segue.removeAttribute("data-on"); return; }
      var t = testa.cloneNode(true);
      t.querySelectorAll("[id]").forEach(function (n) { n.removeAttribute("id"); });
      t.querySelectorAll("button").forEach(function (n) { n.tabIndex = -1; });
      var vere = testa.querySelectorAll("th");
      t.querySelectorAll("th").forEach(function (th, i) { th.style.width = vere[i].getBoundingClientRect().width + "px"; });
      copia.replaceChildren(t);
      copia.style.width = tab.offsetWidth + "px";
      segue.style.marginBottom = -segue.offsetHeight + "px";
      if (barra) document.documentElement.style.setProperty("--rs-barra", barra.offsetHeight + "px");
      segue.scrollLeft = riquadro.scrollLeft;
      posto();
    }
    function presto() { if (!prossima) prossima = requestAnimationFrame(ricopia); }
    new ResizeObserver(presto).observe(tab);
    if (barra) new ResizeObserver(presto).observe(barra);
    new MutationObserver(presto).observe(testa, { childList: true, subtree: true, attributes: true });
    riquadro.addEventListener("scroll", function () { segue.scrollLeft = riquadro.scrollLeft; }, { passive: true });
    window.addEventListener("scroll", posto, { passive: true });
    segue.addEventListener("click", function (ev) {
      var th = ev.target.closest("th"), i = th ? [].indexOf.call(th.parentNode.children, th) : -1;
      var vera = i < 0 ? null : testa.querySelectorAll("th")[i];
      if (!vera) return;
      var info = ev.target.closest("button");
      if (!info) { vera.click(); return; }
      // La spiegazione si apre in cima alla tabella: ci si torna, o non si vedrebbe.
      vera.querySelector("button").click();
      window.scrollTo(0, window.scrollY + guscio.getBoundingClientRect().top - (barra ? barra.offsetHeight : 0));
    });
  }
  testataCheSegue(document.getElementById("sk-table"));
  testataCheSegue(document.getElementById("ml-tab"));

  // La pagina autonoma ha gia' i dati quando questo file parte: la richiesta
  // di rete, sul pannello, arriva dopo. Senza questa riga gli anelli restano
  // sui nomi delle sezioni invece dei ticker.
  if (window.__DATI__ && window.__DATI__.chiusura && window.__DATI__.chiusura.rows) {
    window.MaxoHome.words(window.__DATI__.chiusura.rows);
  }

  if (!sfondo.width || sfondo.width === 300) disegnaSfondo();
  cover(true);
  syncLabels();
  if (still) {
    root.dataset.live = "";
    var w0 = root.clientWidth || window.innerWidth;
    var h0 = root.clientHeight || window.innerHeight;
    if (ctx) drawTunnel(ctx, {
      w: w0, h: h0, dpr: fitCanvas(canvas, w0, h0), z: 0, t: 0, cells: cells,
      theme: readTheme(root), cx: w0 / 2, cy: h0 / 2, hole: 0,
      clear: { inner: 80, outer: 140 }
    });
  } else {
    raf = requestAnimationFrame(tick);
  }
})();
