/* IL RACCONTO DOPO "CHOOSE": cosa comprano i lettori, spiegato scorrendo.
   Il palco e' fermo, la pagina scorre dietro: ogni fotogramma traduce lo
   scorrimento in una posizione sola, "dove", misurata in schermate. Le scene
   (page.html, data-da / data-a) e i due disegni sul canvas leggono tutti quella,
   quindi tornando indietro il racconto si riavvolge da solo.

   Si comincia dalla pagina iniziale VERA di Maxoquantic: maxoquantic.html in un
   riquadro (vedi "la pagina vera"), cosi' quando cambia la' cambia anche qui.
   Scorrendo la spirale lascia il posto agli anelli, che girano come una ghiera;
   poi gli anelli si aprono e nel buco c'e' la spirale di Watchlist Review
   (dip-driven-discoveries/src/motion/canvas.ts), in cui si vola dentro.

   Sta in un file a parte e va messo prima di app.js, che lo apre e lo chiude. */
var Racconto = (function () {
  "use strict";
  var palco = document.getElementById("mqOffline");
  var niente = function () {};
  if (!palco) return { apri: niente, chiudi: niente, prepara: niente, aperto: function () { return false; } };

  function el(id) { return document.getElementById(id); }
  function tutti(sel, dentro) { return Array.prototype.slice.call((dentro || palco).querySelectorAll(sel)); }
  function tra(v, a, b) { return Math.min(b, Math.max(a, v)); }
  function quota(v, a, b) { return tra((v - a) / (b - a), 0, 1); }
  function morbido(t) { return t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; }

  var tela = el("mqOfflineCanvas"), ctx = tela.getContext("2d");
  var scorre = el("rcScorre"), capitoli = el("rcCapitoli");
  var CORSA = 14.75;              // schermate da scorrere: l'ultima scena (14.1) deve arrivarci intera
  var APRE = 5.45, APERTO = 6.75; // da dove a dove gli anelli si aprono sulla spirale
  var ENTRA = .34;                // quanto dura l'ingresso e l'uscita di una scena
  palco.style.setProperty("--corsa", CORSA);

  var scene = tutti(".rc-scena").map(function (n, i, l) {
    return { n: n, da: +n.getAttribute("data-da"), a: +n.getAttribute("data-a"), prima: i === 0, ultima: i === l.length - 1,
      casa: n.classList.contains("rc-casa") || n.classList.contains("rc-inizio"), prec: "" };
  });

  /* ---------------------------------------------------------- i titoli in giro */
  var RISERVA = ("MRK- TJX+ SMCI+ HPE+ NKE- VIK+ TXN+ GOOGL+ APH+ MSFT+ MDLZ+ COIN+ ANET+ AMZN+ AAPL+ NVDA+ META+ TSLA- NFLX+ " +
    "AMD- AVGO+ CRM- ORCL+ ADBE+ INTC- QCOM+ COST+ PEP+ KO+ JPM+ V+ MA+ UNH- XOM+ CVX- BA- DIS+ WMT+ PG+ HD+ CAT+")
    .split(" ").map(function (t) { return { s: t.slice(0, -1), v: t.slice(-1) === "+" ? 1 : -1 }; });
  var titoli = RISERVA, celle = [], celleMq = [], miei = [];

  function caricaTitoli() {
    if (titoli !== RISERVA) return;
    fetch("live.json?t=" + Date.now(), { cache: "no-store" }).then(function (r) { return r.ok ? r.json() : null; }).then(function (d) {
      var m = (d && d.movers) || {}, out = [];
      [["gainers", 1], ["losers", -1]].forEach(function (k) {
        (m[k[0]] || []).forEach(function (x) { if (x && x.symbol) out.push({ s: String(x.symbol).toUpperCase(), v: k[1] }); });
      });
      if (out.length >= 8) { titoli = out.concat(RISERVA); rifaiCelle(); }
    }).catch(niente);
  }
  /* Nella spirale le parole sono in fila, lettera per lettera. */
  function inFila(lista) {
    var fila = [];
    while (fila.length < 120) lista.forEach(function (w) {
      for (var i = 0; i < w.s.length; i++) fila.push({ c: w.s[i], v: w.v });
      fila.push({ c: " ", v: 0 }, { c: " ", v: 0 });
    });
    return fila;
  }
  function rifaiCelle() {
    celleMq = inFila(titoli); celle = miei.length ? inFila(miei) : celleMq;
    targhe = {};
    titoliAllaVera();
  }

  /* I titoli degli anelli gia' scritti, tutti su un foglio per misura: scriverli
     da capo, ruotati, a ogni fotogramma portava anche un buon Mac a 16 al secondo. */
  var targhe = {}, MISURE = [14, 20, 28, 40, 56, 80];
  function targa(px) {
    if (targhe[px]) return targhe[px];
    var lungo = titoli.reduce(function (m, w) { return Math.max(m, w.s.length); }, 1);
    var gw = Math.ceil(px * (.62 * lungo + .3)), gh = Math.ceil(px * 1.3), col = Math.max(1, Math.floor(2048 / gw));
    var c = document.createElement("canvas"); c.width = gw * col; c.height = gh * Math.ceil(titoli.length / col);
    var x = c.getContext("2d");
    x.font = "700 " + px + "px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace"; x.textAlign = "center"; x.textBaseline = "middle";
    titoli.forEach(function (w, i) {
      x.fillStyle = w.v > 0 ? "#3ddc84" : "#ff4d55";
      x.fillText(w.s, gw * (i % col + .5), gh * (Math.floor(i / col) + .5));
    });
    return (targhe[px] = { c: c, px: px, gw: gw, gh: gh, col: col });
  }
  rifaiCelle();

  /* ------------------------------------------------------- la pagina vera */
  /* La prima scena e' la pagina iniziale di Maxoquantic cosi' com'e' nel sito,
     non una sua copia. Qui si aggiunge solo cio' che serve a chi non e' abbonato:
     "Offline" al posto del pulsante e nessun modo di entrare (il riquadro non
     riceve ne' tocchi ne' tasti; il mouse glielo si racconta, per le lettere).
     Di Maxoquantic si usano #mq-home, #mq-enter e MaxoHome.words: se un giorno
     mancano resta in vista la copia che sta in page.html. */
  var vera = null, veraPronta = false;
  function titoliAllaVera() {
    var m = veraPronta && vera.contentWindow.MaxoHome;
    if (m && m.words) m.words(titoli.map(function (x) { return { symbol: x.s, change_pct: x.v }; }));
  }
  function caricaVera() {
    if (vera) return;
    vera = document.createElement("iframe");
    vera.className = "rc-vera"; vera.src = "maxoquantic.html"; vera.title = "Maxoquantic";
    vera.tabIndex = -1; vera.inert = true; vera.setAttribute("aria-hidden", "true");
    vera.addEventListener("load", function () {
      try {
        var d = vera.contentDocument, entra = d.getElementById("mq-enter");
        if (!entra || !d.getElementById("mq-home")) return;
        var stile = d.createElement("style"), presto = d.createElement("p");
        stile.textContent = "html,body{background:#000;overflow:hidden}body>:not(#mq-home){display:none!important}#mq-enter{color:#e11d2e!important}" +
          ".rc-presto{margin:-.4em 0 0;font:400 clamp(1rem,2.4vw,1.2rem)/1.3 Newsreader,Georgia,serif;color:rgba(255,255,255,.86)}";
        d.head.appendChild(stile);
        presto.className = "rc-presto"; presto.textContent = palco.querySelector(".rc-casa .mq-offline-soon").textContent;
        entra.parentNode.insertBefore(presto, entra.nextSibling);
        var offline = function () { if (entra.textContent !== "Offline") entra.textContent = "Offline"; };
        offline(); new MutationObserver(offline).observe(entra, { childList: true, characterData: true, subtree: true });
        veraPronta = true; titoliAllaVera();
        palco.classList.add("rc-con-vera");
      } catch (e) { /* resta la copia */ }
    });
    palco.querySelector(".rc-casa").insertBefore(vera, palco.querySelector(".rc-casa").firstChild);
  }

  /* ------------------------------------------- gli anelli di Maxoquantic */
  /* zoom e buco servono solo mentre si apre; solo = 1 o -1 accende i soli
     rialzi o i soli ribassi. */
  function anelli(w, h, dpr, t, zoom, buco, luce, solo) {
    var cx = w / 2, cy = h / 2, maxR = Math.hypot(w, h) * .58;
    var quanti = Math.max(11, Math.round(Math.min(w, h) / 38));
    for (var i = 0; i < quanti; i++) {
      var r = 52 + i * ((maxR - 52) / (quanti - 1));
      var fs = tra(r * .048, 8, 22);
      var n = Math.max(7, Math.round((Math.PI * 2 * r) / (fs * 3.6)));
      var R = r * zoom, F = fs * zoom;
      if (R < buco - F || R > maxR + F) continue;
      var gira = t * (i % 2 ? 1 : -1) * (.07 + i * .0035) + i * .37;
      var a0 = quota(r, 46, 116) * (r > maxR * .9 ? .42 : 1) * (.38 + .62 * ((i + 1) / quanti)) * luce;
      if (buco) a0 = Math.max(a0, luce * .8) * quota(R, buco - F, buco + 40);
      if (a0 < .01) continue;
      var fo = targa(MISURE.filter(function (m) { return m >= F * dpr; })[0] || 80), s = F * dpr / fo.px;
      for (var j = 0; j < n; j++) {
        var a = gira + j * (Math.PI * 2 / n), x = cx + Math.cos(a) * R, y = cy + Math.sin(a) * R;
        if (x < -F * 3 || x > w + F * 3 || y < -F * 3 || y > h + F * 3) continue;
        var chi = (i * 5 + j) % titoli.length, tk = titoli[chi], co = Math.cos(a) * s, si = Math.sin(a) * s;
        ctx.globalAlpha = solo && tk.v !== solo ? a0 * .12 : solo ? Math.min(1, a0 * 1.8) : a0;
        ctx.setTransform(-si, co, -co, -si, x * dpr, y * dpr);
        ctx.drawImage(fo.c, chi % fo.col * fo.gw, Math.floor(chi / fo.col) * fo.gh, fo.gw, fo.gh, -fo.gw / 2, -fo.gh / 2, fo.gw, fo.gh);
      }
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
  }

  /* ------------------------------ la spirale: la stessa nei due strumenti */
  function caso(x, y) {
    var h = Math.imul(x | 0, 374761393) ^ Math.imul(y | 0, 668265263);
    h = Math.imul(h ^ (h >>> 13), 1274126177);
    return ((h ^ (h >>> 16)) >>> 0) / 4294967296;
  }
  function rumore(x, s) {
    var i = Math.floor(x), f = x - i;
    return caso(i, s) + (caso(i + 1, s) - caso(i, s)) * f * f * (3 - 2 * f);
  }
  var SEGNI = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789.,+-%&/^=";
  var MONO = '"Martian Mono", ui-monospace, Menlo, monospace';
  var FS = .052, PER_ANELLO = Math.round((Math.PI * 2) / (FS * .68)), PASSO = (Math.PI * 2) / PER_ANELLO;
  var fogli = {};
  /* Un foglio di lettere gia' disegnate per colore e misura: copiarle costa
     molto meno che scriverle, e qui sono migliaia per fotogramma. */
  function foglio(colore, px) {
    var k = colore + px;
    if (fogli[k]) return fogli[k];
    var c = document.createElement("canvas"), gw = Math.ceil(px * .72), gh = Math.ceil(px * 1.3);
    c.width = gw * SEGNI.length; c.height = gh;
    var x = c.getContext("2d");
    x.font = "semi-condensed 600 " + px + "px " + MONO; x.textAlign = "center"; x.textBaseline = "middle"; x.fillStyle = colore;
    for (var i = 0; i < SEGNI.length; i++) x.fillText(SEGNI[i], gw * (i + .5), gh / 2);
    return (fogli[k] = { c: c, px: px, gw: gw, gh: gh });
  }
  /* Cambiano solo i titoli e un filo le tinte. */
  function vesteMq() { return { celle: celleMq, su: "#3fdc86", giu: "#ff5d55", niente: "#ffffff", punti: "#bdbdbd" }; }
  function vesteWr() { return { celle: celle, su: "#6fd08c", giu: "#f0716a", niente: "#e9edf2", punti: "#8f99a6" }; }
  function spirale(veste, w, h, dpr, z, t, luce, vuotoDa, vuotoA, cx, cy, limite) {
    var celle = veste.celle;
    var lontano = Math.min(limite || 1e9, Math.hypot(Math.max(cx, w - cx), Math.max(cy, h - cy)));
    var kz = Math.floor(z);
    for (var i = 0; i < 60; i++) {
      var r = 24 * Math.pow(1.175, i + z - kz), fs = r * FS;
      if (r > lontano + fs) break;
      var f = quota(r, vuotoDa, vuotoA) * tra(i / 5, 0, 1) * luce;
      if (f <= 0) continue;
      var k = i - kz, gira = t * (caso(k, 1) > .5 ? 1 : -1) * (.03 + caso(k, 2) * .06) + caso(k, 3) * 6.283;
      var via = Math.floor(caso(k, 4) * celle.length), rado = .24 + caso(k, 5) * .3;
      var px = fs * dpr <= 14 ? 14 : fs * dpr <= 28 ? 28 : 56;
      ctx.globalAlpha = f;
      for (var j = 0; j < PER_ANELLO; j++) {
        var a = gira + j * PASSO, co = Math.cos(a), si = Math.sin(a), x = cx + co * r, y = cy + si * r;
        if (x < -fs || x > w + fs || y < -fs || y > h + fs) continue;
        if (fs < 4.2 || rumore(j * .11, k * 7 + 11) < rado) {
          if (j % 3) continue;
          var d = tra(fs * .09, .8, 2.2) * dpr;
          ctx.setTransform(1, 0, 0, 1, 0, 0);
          ctx.fillStyle = veste.punti; ctx.fillRect(x * dpr - d / 2, y * dpr - d / 2, d, d);
          continue;
        }
        var cella = celle[(via + j) % celle.length], g = SEGNI.indexOf(cella.c);
        if (g < 0) continue;
        var fo = foglio(cella.v > 0 ? veste.su : cella.v < 0 ? veste.giu : veste.niente, px), s = fs * dpr / px;
        ctx.setTransform(-si * s, co * s, -co * s, -si * s, x * dpr, y * dpr);
        ctx.drawImage(fo.c, g * fo.gw, 0, fo.gw, fo.gh, -fo.gw / 2, -fo.gh / 2, fo.gw, fo.gh);
      }
    }
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1;
  }

  function buio(w, h, cx, cy, r, quanto) {
    var g = ctx.createRadialGradient(cx, cy, r * .11, cx, cy, r);
    g.addColorStop(0, "rgba(0,0,0," + .96 * quanto + ")"); g.addColorStop(.42, "rgba(0,0,0," + .72 * quanto + ")"); g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  }

  /* ------------------------------------------------------------- le scene */
  /* I titoli arrivano una parola per volta. */
  tutti("[data-parole]").forEach(function (h) {
    var i = 0;
    h.innerHTML = h.textContent.trim().split(/\s+/).map(function (p) { return '<span style="--i:' + (i++) + '">' + p + "</span>"; }).join(" ");
  });

  /* 1 a 150 */
  var numero = el("rcNumero");
  function scenaNumero(q) { numero.textContent = Math.max(1, Math.round(150 * tra(q * 2.1, 0, 1))); }

  /* I pesi: finche' non si tocca niente li cambia lo scorrimento. */
  var pesi = tutti("button", el("rcPesi")), righe = tutti("li", el("rcClassifica")), pesiMiei = false, pesoOra = -1;
  function mettiPesi(n) {
    if (n === pesoOra) return;
    pesoOra = n;
    var w = pesi[n].getAttribute("data-pesi").split(",").map(Number);
    pesi.forEach(function (b, i) { b.setAttribute("aria-pressed", String(i === n)); });
    righe.map(function (r) {
      var v = r.getAttribute("data-voti").split(",").reduce(function (s, x, i) { return s + x * w[i] / 100; }, 0);
      return { r: r, v: Math.round(v) };
    }).sort(function (a, b) { return b.v - a.v; }).forEach(function (o, i) {
      o.r.style.setProperty("--posto", i); o.r.style.setProperty("--voto", o.v);
      o.r.querySelector("b").textContent = o.v;
    });
  }
  pesi.forEach(function (b, i) { b.addEventListener("click", function () { pesiMiei = true; mettiPesi(i); }); });
  function scenaPesi(q) { if (!pesiMiei) mettiPesi(Math.min(3, Math.floor(quota(q, .14, .94) * 4))); }

  /* Le sei classifiche: con rialzi e ribassi si spengono anche gli altri titoli. */
  var sei = tutti("li", el("rcSei")), seiOra = -1, soloOra = 0;
  function scenaSei(q) {
    var n = Math.min(5, Math.floor(quota(q, .1, .92) * 6));
    if (n === seiOra) return;
    seiOra = n;
    sei.forEach(function (l, i) { l.classList.toggle("on", i === n); });
    soloOra = Number(sei[n].getAttribute("data-solo")) || 0;
  }

  /* Il titolo che respira, come nella pagina vera: le lettere vicine al
     puntatore si allargano; senza mouse l'onda va avanti e indietro da sola. */
  scene.forEach(function (sc) {
    sc.respiri = tutti("[data-respiro]", sc.n).map(function (s) {
      s.innerHTML = Array.prototype.map.call(s.textContent, function (c) { return "<i>" + (c === " " ? "&nbsp;" : c) + "</i>"; }).join("");
      return Array.prototype.slice.call(s.children);
    });
  });
  var mouse = null, mouseY = null, onda = .5;
  function respira(now, respiri) {
    onda += ((mouse == null ? .5 + Math.sin(now * .0008) * .5 : mouse) - onda) * .12;
    respiri.forEach(function (riga) {
      var vicino = riga.map(function (_, i) { return Math.exp(-Math.pow(((i + .5) / riga.length - onda) / .17, 2)); });
      var somma = vicino.reduce(function (a, b) { return a + b; }, 0) || 1;
      riga.forEach(function (l, i) { l.style.fontStretch = tra(64 + vicino[i] / somma * riga.length * 21, 62, 125).toFixed(1) + "%"; });
    });
  }

  /* Il titolo che scrive chi legge entra nella spirale. Non parte nessuna
     richiesta e non si salva niente. */
  var spinta = 0, campo = el("rcTicker");
  function aggiungi(testo) {
    var s = String(testo).toUpperCase().replace(/[^A-Z0-9.\-^=]/g, "").slice(0, 9);
    if (!s) { campo.focus(); return; }
    miei = miei.filter(function (m) { return m.s !== s; }).concat({ s: s, v: 0 }).slice(-12);
    rifaiCelle(); spinta = 1; campo.value = "";
    if (fermo) { dove = 8; disegna(0, .4); }   // senza movimento la spirale si mostra qui
  }
  el("rcProva").addEventListener("submit", function (e) { e.preventDefault(); aggiungi(campo.value || campo.placeholder); });
  el("rcEsempi").addEventListener("click", function (e) { var b = e.target.closest("button"); if (b) aggiungi(b.textContent); });

  /* La giornata: a quale ora di New York si e', e quale scheda serve allora. */
  var ORE = [[0, 1], [.2, 4], [.4, 7], [.58, 9.5], [.64, 16], [.8, 17], [.98, 20]];
  var MOMENTI = [[1, 4], [4, 7], [7, 9.5], [16, 17], [17, 20]];
  var quadrante = el("rcGiornata").querySelector("svg"), momenti = tutti("li", el("rcGiornata")), oraEl = el("rcOra"), momentoOra = -1;
  function punto(o, r) { var a = o / 24 * Math.PI * 2 - Math.PI / 2; return [(200 + Math.cos(a) * r).toFixed(2), (200 + Math.sin(a) * r).toFixed(2)]; }
  (function () {
    var s = "";
    for (var o = 0; o < 24; o++) {
      var a = punto(o, o % 6 ? 186 : 180), b = punto(o, 193);
      s += '<line x1="' + a[0] + '" y1="' + a[1] + '" x2="' + b[0] + '" y2="' + b[1] + '"/>';
    }
    MOMENTI.forEach(function (m, i) {
      var a = punto(m[0] + .07, 170), b = punto(m[1] - .07, 170);
      s += '<path style="--tinta:' + momenti[i].style.getPropertyValue("--tinta") + '" d="M' + a + "A170 170 0 0 1 " + b + '"/>';
    });
    quadrante.innerHTML = s + '<circle r="9"/>';
  })();
  var archi = tutti("path", quadrante), lancetta = quadrante.querySelector("circle");
  function scenaOre(q) {
    q = quota(q, .1, .9);
    var i = 1; while (i < ORE.length - 1 && q > ORE[i][0]) i++;
    var ora = ORE[i - 1][1] + (ORE[i][1] - ORE[i - 1][1]) * quota(q, ORE[i - 1][0], ORE[i][0]);
    var qui = punto(ora, 170);
    lancetta.setAttribute("cx", qui[0]); lancetta.setAttribute("cy", qui[1]);
    var minuti = Math.round(ora * 12) * 5, hh = Math.floor(minuti / 60);
    oraEl.textContent = (hh % 12 || 12) + ":" + ("0" + minuti % 60).slice(-2) + (hh < 12 ? " am" : " pm");
    var m = ora < 4 ? 0 : ora < 7 ? 1 : ora < 12.75 ? 2 : ora < 17 ? 3 : 4;
    if (m === momentoOra) return;
    momentoOra = m;
    momenti.forEach(function (l, k) { l.classList.toggle("on", k === m); });
    archi.forEach(function (p, k) { p.classList.toggle("on", k === m); });
  }

  /* I quattro stili */
  var banda = tutti("button", el("rcBanda")), look = el("rcLook"), lookMio = false, lookOra = -1;
  function mettiLook(n) {
    if (n === lookOra) return;
    lookOra = n;
    look.setAttribute("data-look", banda[n].getAttribute("data-look"));
    banda.forEach(function (b, i) { b.setAttribute("aria-pressed", String(i === n)); });
    if (!fermo && look.animate) look.animate([{ opacity: 0, transform: "scale(.96)" }, { opacity: 1, transform: "none" }], { duration: 320, easing: "cubic-bezier(.2,.7,.1,1)" });
  }
  banda.forEach(function (b, i) { b.addEventListener("click", function () { lookMio = true; mettiLook(i); }); });
  function scenaLook(q) { if (!lookMio) mettiLook(Math.min(3, Math.floor(quota(q, .12, .94) * 4))); }

  var COPIONE = { 1: scenaNumero, 2: scenaPesi, 3: scenaSei, 5: niente, 6: scenaOre, 7: scenaLook };

  function muoviScene(now) {
    var coperto = 0;
    scene.forEach(function (s, i) {
      var dentro = s.prima ? 1 : quota(dove, s.da, s.da + ENTRA), fuori = s.ultima ? 0 : quota(dove, s.a - ENTRA, s.a);
      var luce = Math.min(dentro, 1 - fuori);
      if (!s.casa) coperto = Math.max(coperto, Math.min(1, luce * 2.4));
      var q = quota(dove, s.da, s.a);
      if (luce > 0 && COPIONE[i]) COPIONE[i](q);
      if (luce > 0 && s.respiri.length && !(s.prima && veraPronta)) respira(now, s.respiri);
      var chiave = luce ? dentro.toFixed(3) + fuori.toFixed(3) + q.toFixed(4) : "";
      if (chiave === s.prec) return;
      s.prec = chiave;
      /* Una scena arriva dal fondo degli anelli e se ne va verso chi guarda. */
      s.n.style.visibility = luce ? "visible" : "hidden";
      s.n.style.willChange = luce ? "transform, opacity" : "auto";   // solo chi si vede tiene occupata la memoria
      s.n.style.opacity = luce;
      s.n.style.transform = "scale(" + ((.8 + .2 * (1 - Math.pow(1 - dentro, 3))) * (1 + .3 * fuori * fuori)).toFixed(4) + ")";
      s.n.style.setProperty("--q", s.prima ? 1 : tra(q * 2.4, 0, 1).toFixed(4));
      s.n.inert = luce < .5;
    });
    var bottoni = capitoli.children, qui = dove < (APRE + APERTO) / 2 ? 0 : 1;
    capitoli.classList.toggle("on", dove > .9 && dove < 14.2);
    [0, 1].forEach(function (i) {
      bottoni[i].style.setProperty("--fatto", quota(dove, i ? APERTO - .4 : 0, +bottoni[i].getAttribute("data-fino")).toFixed(3));
      if (i === qui) bottoni[i].setAttribute("aria-current", "true"); else bottoni[i].removeAttribute("aria-current");
    });
    return coperto;
  }

  /* --------------------------------------------------------- il fotogramma */
  var fermo = false, vivo = false, raf = 0, prima = 0, dove = 0, giro = 0, zeta = 0, voltaggio = 0, ombra = 0, larghezza = 0, altezza = 0;
  var blocco = palco.querySelector(".rc-casa .mq-offline-block"), spostaX = 0, spostaY = 0;

  /* Sui computer lenti si disegna con meno pixel. Se non serve (il limite sta
     altrove, o lo schermo va a 30 di suo) si torna indietro e non si riprova. */
  var pixel = 1, media = 16, contati = 0, primaDi = 0;
  function misura(ms) {
    if (primaDi < 0 || ms > 400) return;
    media += (ms - media) * .08;
    if (++contati < 40) return;
    if (primaDi && media > primaDi * .88) { pixel = Math.min(1, pixel / .7); primaDi = -1; return; }
    if (media > 22 && pixel > .5) { primaDi = media; pixel *= .7; }
    else primaDi = 0;
    contati = 0;
  }

  function disegna(now, coperto) {
    var w = larghezza, h = altezza, cx = w / 2, cy = h / 2, corto = Math.min(w, h);
    var apre = quota(dove, APRE, APERTO);
    var casa = 1 - quota(dove, .5, 1.1);   // 1 sulla pagina iniziale, 0 quando restano gli anelli
    var dpr = Math.min(window.devicePixelRatio || 1, 1.5) * pixel;
    var W = Math.round(w * dpr), H = Math.round(h * dpr);
    if (tela.width !== W) tela.width = W;
    if (tela.height !== H) tela.height = H;
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.globalAlpha = 1; ctx.fillStyle = "#000"; ctx.fillRect(0, 0, w, h);
    ombra += (coperto - ombra) * (fermo ? 1 : .2);
    var luce = 1 - .62 * ombra;
    if (casa > 0 && !(veraPronta && !fermo)) {
      var r = Math.min(Math.hypot(blocco.offsetWidth, blocco.offsetHeight) / 2, corto * .5);
      spirale(vesteMq(), w, h, dpr, zeta, voltaggio, casa, r * .9, r * 1.4 + 1, cx + spostaX * 26, cy + spostaY * 26);
    }
    if (casa < 1 && apre < 1) {
      var buco = apre ? Math.pow(apre, 1.7) * Math.hypot(w, h) * .56 : 0;
      if (buco > 2) {
        ctx.save(); ctx.beginPath(); ctx.arc(cx, cy, buco, 0, Math.PI * 2); ctx.clip();
        spirale(vesteWr(), w, h, dpr, zeta, voltaggio, .8, corto * .18 * apre, corto * .36 * apre + 1, cx, cy, buco);
        ctx.restore();
      }
      anelli(w, h, dpr, giro, 1 + 2.6 * apre * apre, buco, luce * (1 - casa), soloOra * (ombra > .5 && dove > 4 && dove < 5.6 ? 1 : 0));
      if (buco > 2) {
        ctx.beginPath(); ctx.arc(cx, cy, buco, 0, Math.PI * 2); ctx.lineWidth = 2;
        ctx.strokeStyle = "rgba(255,255,255," + (.9 * (1 - apre)).toFixed(3) + ")"; ctx.stroke();
      } else buio(w, h, cx, cy, corto * .351, 1 - casa);
    } else if (apre >= 1) {
      spirale(vesteWr(), w, h, dpr, zeta, voltaggio, .8 * luce, corto * .18, corto * .36 + 1, cx, cy);
    }
    if (ombra > .01) buio(w, h, cx, cy, Math.max(w * .62, h * .5), ombra);
  }

  function fotogramma(now) {
    if (!vivo) return;
    raf = requestAnimationFrame(fotogramma);
    misura(now - prima);
    if (vera && vera.hidden !== (dove > 1)) vera.hidden = dove > 1;   // fuori scena smette anche di disegnare
    var dt = Math.min(.05, (now - prima) / 1000); prima = now;
    larghezza = palco.clientWidth; altezza = palco.clientHeight;
    var meta = scorre.scrollTop / (scorre.clientHeight || 1), ieri = dove;
    dove += (meta - dove) * (1 - Math.exp(-dt * 11));
    if (Math.abs(meta - dove) < .0005) dove = meta;
    var passo = dove - ieri;
    spinta *= Math.exp(-dt * 2.6);
    giro += dt + passo * 7;
    zeta += dt * (.34 + spinta * 5) + passo * 2.2;
    voltaggio += dt * 1.7 + passo * 2;
    var piano = 1 - Math.exp(-dt * 3);
    spostaX += ((mouse == null ? 0 : mouse * 2 - 1) - spostaX) * piano;
    spostaY += ((mouseY == null ? 0 : mouseY * 2 - 1) - spostaY) * piano;
    disegna(now, muoviScene(now));
  }

  /* Con "riduci movimento" non c'e' ne' palco ne' fotogrammi: tutto in vista. */
  function tuttoFermo() {
    larghezza = palco.clientWidth; altezza = palco.clientHeight; dove = 0;
    scene.forEach(function (s) { s.n.removeAttribute("style"); s.n.inert = false; });
    numero.textContent = "150"; mettiPesi(Math.max(0, pesoOra)); mettiLook(Math.max(0, lookOra));
    capitoli.classList.remove("on");
    disegna(0, 0);
  }

  function caratteri() {
    if (el("rcCaratteri")) return;
    var l = document.createElement("link");
    l.id = "rcCaratteri"; l.rel = "stylesheet";
    /* Gli stessi dei due strumenti veri; si scaricano solo a chi apre i piani. */
    l.href = "https://fonts.googleapis.com/css2?family=Archivo:wdth,wght@62..125,400..900&family=Big+Shoulders+Display:wght@500..900" +
      "&family=Martian+Mono:wdth,wght@75..112.5,400..800&family=Newsreader:ital,opsz,wght@0,6..72,400..600;1,6..72,400..600" +
      "&family=Sofia+Sans+Extra+Condensed:wght@500..900&display=swap";
    l.onload = function () {
      if (document.fonts) document.fonts.load("semi-condensed 600 20px " + MONO).then(function () { fogli = {}; if (fermo && vivo) tuttoFermo(); }, niente);
    };
    document.head.appendChild(l);
  }

  function menoMovimento() { return !!(window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches); }
  function prepara() { caratteri(); if (!menoMovimento()) caricaVera(); }

  var tornaA = null, sotto = document.getElementById("subsFull");
  function apri() {
    if (vivo) return;
    vivo = true; tornaA = document.activeElement;
    fermo = menoMovimento();
    palco.classList.toggle("rc-fermo", fermo);
    palco.hidden = false; palco.classList.add("open");
    if (sotto) sotto.inert = true;
    scorre.scrollTop = 0; dove = 0; ombra = 0; pesiMiei = lookMio = false;
    prepara(); caricaTitoli();
    scorre.focus({ preventScroll: true });
    if (fermo) return tuttoFermo();
    prima = performance.now(); raf = requestAnimationFrame(fotogramma);
  }
  function chiudi() {
    if (!vivo) return;
    vivo = false; cancelAnimationFrame(raf);
    palco.classList.remove("open"); palco.hidden = true;
    if (sotto) sotto.inert = false;
    if (tornaA && tornaA.isConnected) tornaA.focus({ preventScroll: true });
  }

  tutti("[data-torna]").forEach(function (b) { b.addEventListener("click", chiudi); });
  tutti("[data-vai]").forEach(function (b) {
    b.addEventListener("click", function () { scorre.scrollTo({ top: +b.getAttribute("data-vai") * scorre.clientHeight, behavior: "smooth" }); });
  });
  palco.addEventListener("pointermove", function (e) { 
    var m = e.pointerType === "mouse"; mouse = m ? e.clientX / window.innerWidth : null; mouseY = m ? e.clientY / window.innerHeight : null;
    if (m && veraPronta && !vera.hidden) vera.contentWindow.dispatchEvent(new PointerEvent("pointermove", { clientX: e.clientX, clientY: e.clientY, pointerType: "mouse" }));
  }, { passive: true });
  window.addEventListener("resize", function () { if (vivo && fermo) tuttoFermo(); });

  return { apri: apri, chiudi: chiudi, prepara: prepara, aperto: function () { return vivo; } };
})();
