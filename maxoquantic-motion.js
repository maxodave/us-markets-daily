/* Pagina iniziale e cambio scheda, stesso disegno del pacchetto Deep Drive.
   I dati restano quelli del motore: data.json, data-premarket.json, notizie.json. */
(function () {
  var TONE = { chiusura: "white", premarket: "black", maxocoerenza: "white", maxoleva: "black" };
  var ORDER = ["chiusura", "premarket", "maxocoerenza", "maxoleva"];
  var root = document.getElementById("mq-home");
  var canvas = document.getElementById("mq-home-canvas");
  var block = document.getElementById("mq-home-block");
  if (!root || !canvas || !block) return;

  var CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,+-%&/^=()'·ÀÈÉÌÒÙ".split("");
  var INDEX = {};
  CHARS.forEach(function (c, i) { INDEX[c] = i; });
  var FONT = '"JetBrains Mono", ui-monospace, monospace';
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
  function themeOf(tone) {
    var probe = document.createElement("div");
    probe.setAttribute("data-tone", tone);
    document.body.appendChild(probe);
    var theme = readTheme(probe);
    probe.remove();
    return theme;
  }
  function sheet(color, size) {
    if (!fontAsked && document.fonts) {
      fontAsked = true;
      document.fonts.load("600 20px " + FONT).then(function () { sheets = {}; }, function () {});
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
      x.font = "600 " + size + "px " + FONT;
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
      { text: "MAXOCOERENZA", tone: 0 }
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
    block.style.opacity = String(clamp(1 - p * 3.2));
    if (ctx && w && h) {
      var r = Math.hypot(block.offsetWidth, block.offsetHeight) / 2;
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
  function playSeam(nome) {
    if (state !== "gone" || still || seaming || nome === current) {
      current = nome;
      return;
    }
    var from = ORDER.indexOf(current);
    var to = ORDER.indexOf(nome);
    current = nome;
    if (from < 0 || to < 0) return;
    seaming = true;
    seam.hidden = false;
    var sctx = seam.getContext("2d");
    var dir = to > from ? 1 : -1;
    var theme = themeOf(TONE[nome] || "white");
    var seed = Math.floor(Math.random() * 1000);
    var t0 = performance.now();
    function frame(now) {
      var u = (now - t0) / 540;
      var lead = clamp(u / 0.37);
      var tail = clamp((u - 0.37) / 0.63);
      var w = window.innerWidth;
      var h = window.innerHeight;
      var dpr = fitCanvas(seam, w, h);
      var cw = 9, ch = 15;
      var cols = Math.ceil(w / cw);
      var rows = Math.ceil(h / ch);
      var rough = 0.16;
      var reach = rough + 0.06;
      var L = -reach + lead * (1 + reach * 2);
      var T = -reach + tail * (1 + reach * 2);
      sctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      sctx.clearRect(0, 0, w, h);
      sctx.globalAlpha = 1;
      sctx.fillStyle = theme.bg;
      var glyphs = [];
      for (var y = 0; y < rows; y++) {
        var edge = (noise(y * 0.16, seed) - 0.5) * rough * 1.5;
        var run = -1;
        for (var x = 0; x <= cols; x++) {
          var on = false;
          if (x < cols) {
            var uu = dir > 0 ? 1 - (x + 0.5) / cols : (x + 0.5) / cols;
            var v = uu + edge;
            on = v < L && (tail <= 0 || v > T);
            var dist = Math.min(Math.abs(v - L), tail > 0 ? Math.abs(v - T) : 1);
            if (dist < 0.13 && hash(x >> 2, y * 13 + seed) > 0.2 + dist * 5) glyphs.push(x, y, dist);
          }
          if (on && run < 0) run = x;
          if (!on && run >= 0) {
            sctx.fillRect(run * cw, y * ch, (x - run) * cw + 0.5, ch + 0.5);
            run = -1;
          }
        }
      }
      var text = sheet(theme.muted, 22);
      for (var i = 0; i < glyphs.length; i += 3) {
        var gx = glyphs[i], gy = glyphs[i + 1];
        var c = cells[(gx + gy * 41) % cells.length];
        var g = c && INDEX[c.ch];
        if (!c || g === undefined) continue;
        sctx.globalAlpha = clamp(1 - glyphs[i + 2] * 6);
        sctx.drawImage(text.canvas, g * text.gw, 0, text.gw, text.gh, gx * cw, gy * ch, cw, ch);
      }
      if (u < 1) requestAnimationFrame(frame);
      else { seam.hidden = true; seaming = false; }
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
    pointer.x = (ev.clientX / window.innerWidth) * 2 - 1;
    pointer.y = (ev.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  // La pagina autonoma ha gia' i dati quando questo file parte: la richiesta
  // di rete, sul pannello, arriva dopo. Senza questa riga gli anelli restano
  // sui nomi delle sezioni invece dei ticker.
  if (window.__DATI__ && window.__DATI__.chiusura && window.__DATI__.chiusura.rows) {
    window.MaxoHome.words(window.__DATI__.chiusura.rows);
  }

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
