const CATEGORIES = [
  { key: "mercati", label: { it: "Mercati", en: "Markets" } },
  { key: "italia", label: { it: "Italia", en: "Italy" } },
  { key: "crypto", label: { it: "Crypto", en: "Crypto" } },
  { key: "tech", label: { it: "Tech", en: "Tech" } },
  { key: "scienza", label: { it: "Scienza", en: "Science" } },
];
let feedState = { category: null, showArchive: false };

// Lingua e scheda-indice, persistite: un lettore che torna ritrova la sua scelta.
// L'inglese e' la lingua originale/di default (vedi README).
let lang = localStorage.getItem("lang") || "en";
let indexTab = localStorage.getItem("indexTab") || "sp500";
const INDEX_TABS = ["sp500", "dow", "nasdaq100", "ftsemib", "combined"];
const INDEX_BADGE = { sp500: "SPX", dow: "DJI", nasdaq100: "NDX" };

const I18N = {
  en: {
    subtitle: "Daily report on US markets",
    disclaimerHtml: `<b>Research/monitoring only.</b> No investment advice, no trades executed.
    Market data via Yahoo Finance, news via outlets' public feeds
    (Reuters, Bloomberg, FT, WSJ, CNBC, MarketWatch, Barron's, NYT, Forbes, Yahoo Finance and others).
    Every buy/sell decision remains entirely yours.`,
    editionScopeNote: `<b>About the "best/worst" figures.</b> Today's Edition ranks only the
      S&amp;P 500, Dow Jones and Nasdaq-100 (~518 companies, deduplicated) — a stock from the
      wider US market can move harder and still not appear here if it sits outside those three
      indices (LIVE, further up, scans the whole liquid US market instead). The edition's number
      is also the SESSION's close-to-close change, not an intraday reading, so the two views can
      show different figures for the same stock. And the ranking is decided purely by percentage
      move: the news shown under each mover explains it, never decides whether it's listed — a
      quiet stock with no coverage can still be #1, a heavily-covered one can miss the list.`,
    footer: "Images remain the property of their respective outlets, linked to the original source.",
    noEdition: "No edition published yet.",
    feedTitle: "News feed",
    moverNewsTitle: "The news behind the movers",
    liveMoversTop: "Top 10 movers",
    liveMoversWorst: "Worst 10 movers",
    liveMoversNow: "now",
    liveMoversClose: "last close",
    csTitle: "At the closing bell — whole US market",
    csSession: "session of",
    dbdTitle: "Day by day",
    dbdSub: "Two things the daily edition cannot answer. How long the current run is: how many companies have now closed up several sessions in a row, and how many have closed down. And a diary of every day published so far, with the screenshot of the site as it looked that day.",
    dbdStreaksHead: "Current runs",
    dbdUpCount: "companies rising",
    dbdDownCount: "companies falling",
    dbdFlatCount: "unchanged",
    dbdUniverse: "companies measured",
    dbdUpDist: "How many days up",
    dbdDownDist: "How many days down",
    dbdUpTop: "Longest run up",
    dbdDownTop: "Longest run down",
    dbdDay: "day",
    dbdDays: "days",
    dbdDayShort: "d",
    dbdNoStreaks: "No run data for this session yet: it is written once a day, after the close.",
    dbdDiaryHead: "The diary",
    dbdNoDays: "No editions in the archive yet.",
    dbdShotAlt: "Screenshot of the site on",
    dbdNoShot: "no screenshot for this day",
    dbdWeekend: "weekend recap",
    dbdOpenShot: "Open the screenshot of",
    sfHint: "Tap the image for actual size \u00b7 Esc to close",
    sfHintNav: "Tap the image for actual size \u00b7 \u2190 \u2192 to browse \u00b7 Esc to close",
    csOlder: "This is the most recent closing photo available: the LIVE list had none for the session above, so the last one is kept rather than leaving the table out — the date beside the title is the session it shows.",
    csNote: "Snapshot of the LIVE list taken when Wall Street closed: the entire liquid US market, not just the three indices above, so a name absent from the session ranking can appear here. Frozen until the next edition.",
    scTitle: "Session closed",
    scBody: "Wall Street has rung the closing bell. Today's edition, with the figures of the session that just ended, is published at",
    scCountdown: "in",
    scPublishing: "publishing now — reload in a few minutes.",
    scMeanwhile: "For now you are reading the session of",
    allLabel: "All",
    archiveLabel: "Edition archive",
    archiveShow: "Show",
    archiveHide: "Hide",
    editionOf: "Edition of",
    sessionOf: "session of",
    updatedOn: "Updated on",
    statUp: "Higher",
    statDown: "Lower",
    statFlat: "Unchanged",
    statAvg: "Average move",
    statTotal: "Stocks tracked",
    bestMovers: "Best of the session",
    worstMovers: "Worst of the session",
    noCatalyst: "No company-specific catalyst reported by the outlets tracked",
    commentaryLabel: "Today's commentary",
    marketsBriefLabel: "Top in Markets",
    indexLabels: { sp500: "S&P 500", dow: "Dow Jones", nasdaq100: "Nasdaq-100", ftsemib: "FTSE MIB", combined: "Combined" },
    // Edizione senza seduta nuova (domenica, lunedi', dopo una festivita').
    newsFrom: "news from",
    noSessionNote: "Wall Street was closed. The last session was covered in the previous edition and its figures are not repeated here.",
    signalsTitle: "What traded while Wall Street was closed",
    signalsNote: "Change since the last US close. These are quotes on markets that stay open — not forecasts.",
    watchTitle: "On the calendar",
    watchNote: "Scheduled events and previews published by the outlets themselves — listed, not predicted.",
    digestTitle: "The weekend in headlines",
    moreTitle: "More from these days",
    weekendCommentaryLabel: "Weekend commentary",
    nicheTitle: "Named in weekend coverage",
    nicheNote: "A lexical score (0–10) for how intensely the outlets themselves wrote about it — not a forecast, not investment advice, and not backtested against real price moves.",
  },
  it: {
    subtitle: "Resoconto giornaliero dei mercati USA",
    disclaimerHtml: `<b>Solo ricerca/monitoraggio.</b> Nessun consiglio di investimento, nessuna operazione eseguita.
    Dati di mercato via Yahoo Finance, notizie via feed pubblici delle testate
    (Reuters, Bloomberg, FT, WSJ, CNBC, MarketWatch, Barron's, NYT, Forbes, Yahoo Finance e altre).
    Ogni decisione di acquisto/vendita resta esclusivamente tua.`,
    editionScopeNote: `<b>Sui numeri di "migliori/peggiori".</b> L'edizione di oggi classifica
      solo S&amp;P 500, Dow Jones e Nasdaq-100 (~518 societa', unione deduplicata): un titolo del
      mercato USA piu' ampio puo' muoversi di piu' e comunque non comparire qui, se e' fuori da
      questi tre indici (LIVE, piu' sopra, guarda invece tutto il mercato liquido USA). Il numero
      dell'edizione e' anche quello della SEDUTA, chiusura su chiusura, non una lettura intraday:
      per questo le due viste possono mostrare cifre diverse per lo stesso titolo. E la classifica
      si decide solo per variazione percentuale: la notizia sotto ogni titolo la spiega, non decide
      se compare — un titolo senza nessuna copertura puo' comunque essere il primo, uno molto
      commentato puo' restarne fuori.`,
    footer: "Le immagini restano di proprieta' delle rispettive testate, linkate alla fonte originale.",
    noEdition: "Nessuna edizione ancora pubblicata.",
    feedTitle: "Feed notizie",
    moverNewsTitle: "Le notizie dietro i mover",
    liveMoversTop: "Migliori 10",
    liveMoversWorst: "Peggiori 10",
    liveMoversNow: "ora",
    liveMoversClose: "ultima chiusura",
    csTitle: "Alla campana di chiusura — tutto il mercato USA",
    csSession: "seduta del",
    dbdTitle: "Giorno per giorno",
    dbdSub: "Due cose che l'edizione del giorno non puo' dire. Quanto dura la corsa in atto: quante societa' chiudono in rialzo da piu' sedute di fila e quante in ribasso. E il diario di tutte le giornate pubblicate finora, con lo screenshot del sito come era quel giorno.",
    dbdStreaksHead: "Serie in corso",
    dbdUpCount: "societa' in rialzo",
    dbdDownCount: "societa' in ribasso",
    dbdFlatCount: "invariate",
    dbdUniverse: "societa' misurate",
    dbdUpDist: "Da quanti giorni salgono",
    dbdDownDist: "Da quanti giorni scendono",
    dbdUpTop: "Serie di rialzi piu' lunghe",
    dbdDownTop: "Serie di ribassi piu' lunghe",
    dbdDay: "giorno",
    dbdDays: "giorni",
    dbdDayShort: "g",
    dbdNoStreaks: "Per questa seduta le serie non ci sono ancora: si scrivono una volta al giorno, dopo la chiusura.",
    dbdDiaryHead: "Il diario",
    dbdNoDays: "Nessuna edizione in archivio.",
    dbdShotAlt: "Screenshot del sito del",
    dbdNoShot: "nessuno screenshot per questa giornata",
    dbdWeekend: "riassunto weekend",
    dbdOpenShot: "Apri lo screenshot del",
    sfHint: "Tocca l\u0027immagine per la grandezza vera \u00b7 Esc per chiudere",
    sfHintNav: "Tocca l\u0027immagine per la grandezza vera \u00b7 \u2190 \u2192 per sfogliare \u00b7 Esc per chiudere",
    csOlder: "Questa e' la foto di chiusura piu' recente disponibile: per la seduta qui sopra la lista LIVE non ne aveva una, quindi si tiene l'ultima invece di lasciare la tabella fuori — la data accanto al titolo e' la seduta che mostra.",
    csNote: "Foto della lista LIVE al momento della chiusura di Wall Street: tutto il mercato USA liquido, non solo i tre indici qui sopra, quindi un titolo assente dalla classifica di seduta puo' comparire qui. Resta ferma fino all'edizione successiva.",
    scTitle: "Seduta chiusa",
    scBody: "Wall Street ha suonato la campana di chiusura. L'edizione di oggi, con i numeri della seduta appena conclusa, viene pubblicata alle",
    scCountdown: "fra",
    scPublishing: "in pubblicazione — ricarica fra qualche minuto.",
    scMeanwhile: "Per ora stai leggendo la seduta del",
    allLabel: "Tutte",
    archiveLabel: "Archivio edizioni",
    archiveShow: "Mostra",
    archiveHide: "Nascondi",
    editionOf: "Edizione del",
    sessionOf: "seduta del",
    updatedOn: "Aggiornato il",
    statUp: "In rialzo",
    statDown: "In ribasso",
    statFlat: "Invariate",
    statAvg: "Variazione media",
    statTotal: "Titoli monitorati",
    bestMovers: "Migliori della seduta",
    worstMovers: "Peggiori della seduta",
    noCatalyst: "Nessun catalizzatore societario riportato dalle testate seguite",
    commentaryLabel: "Commento della giornata",
    marketsBriefLabel: "Top Mercati",
    indexLabels: { sp500: "S&P 500", dow: "Dow Jones", nasdaq100: "Nasdaq-100", ftsemib: "FTSE MIB", combined: "Combinata" },
    newsFrom: "notizie del",
    noSessionNote: "Wall Street era chiusa. L'ultima seduta e' gia' stata coperta dall'edizione precedente: i suoi numeri qui non vengono ripetuti.",
    signalsTitle: "Cosa ha scambiato a Wall Street chiusa",
    signalsNote: "Variazione dall'ultima chiusura americana. Sono quotazioni di mercati rimasti aperti, non previsioni.",
    watchTitle: "In calendario",
    watchNote: "Appuntamenti gia' fissati e anteprime pubblicate dalle testate stesse: elencati, non previsti.",
    digestTitle: "Il fine settimana in sintesi",
    moreTitle: "Altre notizie di questi giorni",
    weekendCommentaryLabel: "Commento del fine settimana",
    nicheTitle: "Nominate nella copertura del weekend",
    nicheNote: "Un punteggio lessicale (0–10) su quanto intensamente ne hanno scritto le testate — non una previsione, non un consiglio di investimento, non verificato contro i movimenti di prezzo reali.",
  },
};

function esc(s) {
  return String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;" }[c]));
}
// lang di default "it": le chiamate della vista LEGACY (edizioni pre-multi-indice,
// vedi renderEditionHeaderLegacy) non passano un argomento e devono continuare a
// dare la virgola decimale italiana, esattamente come prima di questa modifica.
function fmtPct(v, lang = "it") {
  const s = (v > 0 ? "+" : "") + Number(v).toFixed(2) + "%";
  return lang === "it" ? s.replace(".", ",") : s;
}

function pctColor(pct) {
  if (pct <= -5) return { bg: "var(--red-3)", fg: "#fff" };
  if (pct < 0) return { bg: "var(--red-1)", fg: "var(--red-5)" };
  if (pct <= 2.5) return { bg: "var(--green-1)", fg: "var(--green-5)" };
  if (pct <= 10) return { bg: "var(--green-2)", fg: "var(--green-5)" };
  if (pct <= 20) return { bg: "var(--green-3)", fg: "#fff" };
  return { bg: "var(--green-4)", fg: "#0b0d12" };
}

function moverRow(m, lang = "it", showBadge = false) {
  const col = pctColor(m.pct_change);
  const r = m.reason;
  const t = I18N[lang];
  const reason = r
    ? `<a class="mover-reason" href="${esc(r.link)}" target="_blank" rel="noopener noreferrer">
         <span class="mr-source">${esc(r.source)}</span>${esc(r.title)}</a>`
    : `<div class="mover-reason none">${esc(t.noCatalyst)}</div>`;
  // Il badge indice serve solo nella scheda "Combined": altrove il titolo e' gia'
  // nella lista di UN indice, quindi l'indice e' implicito e il badge sarebbe rumore.
  const badge = showBadge && m.indices && m.indices.length
    ? `<span class="index-badge">${m.indices.map(i => esc(INDEX_BADGE[i] || i)).join(" ")}</span>`
    : "";
  return `<div class="mover">
    <div class="mover-head">
      <span class="sym">${esc(m.symbol)}</span>
      <span class="mname">${esc(m.name)}</span>
      ${badge}
      <span class="pct" style="background:${col.bg};color:${col.fg}">${fmtPct(m.pct_change, lang)}</span>
    </div>
    ${reason}
  </div>`;
}

function feedCard(item, lang = "it") {
  const cat = CATEGORIES.find(c => c.key === item.category);
  const dot = `<span class="cat-dot" style="background:var(--cat-${esc(item.category || "mercati")})"></span>`;
  const thumb = item.image
    ? `<div class="feed-thumb"><img src="${esc(item.image)}" alt="" loading="lazy"
         onerror="this.closest('.feed-thumb').classList.add('no-img')"></div>`
    : "";
  // [+-] e non \+? : i fusi negativi ("... 17:41:36 -0400") lasciavano un "-" orfano.
  const date = (item.published || "").replace(/\s*[+-]?\d{4}$|\s*GMT$/, "");
  return `<a class="feed-card" href="${esc(item.link)}" target="_blank" rel="noopener noreferrer">
    ${thumb}
    <div class="feed-card-body">
      <div class="feed-source">${dot}${esc(item.source)}</div>
      <div class="feed-title">${esc(item.title)}</div>
      ${item.summary ? `<div class="feed-summary">${esc(item.summary)}</div>` : ""}
      <div class="feed-date">${esc(date)}${cat ? " &middot; " + esc(cat.label[lang]) : ""}</div>
    </div>
  </a>`;
}

// ====== Vista LEGACY: edizioni create prima del multi-indice/bilingue ======
// Copia esatta del rendering di sempre. Non tocca ne' lang ne' indexTab: le
// edizioni del 5-7 agosto 2026 (e ogni edizione senza "auto_report_by_index")
// devono continuare ad apparire cosi' com'erano, senza pulsante lingua ne' schede.
function renderEditionHeaderLegacy(ed) {
  const s = ed.auto_report.stats;
  const autoParas = ed.auto_report.paragraphs.map(p => `<p>${esc(p)}</p>`).join("");
  const commentary = ed.manual_commentary_html
    ? `<div class="commentary">
         <div class="commentary-label">Commento della giornata</div>
         ${ed.manual_commentary_html}
       </div>`
    : "";
  return `
    <div class="eyebrow">Edizione del ${esc(ed.edition_date_it)} <span class="dim">&middot; seduta del ${esc(ed.session_date_it)}</span></div>
    <h2 class="edition-headline">${esc(ed.headline)}</h2>
    <div class="edition-meta">Aggiornato il ${esc(ed.generated_at || "")}</div>

    <div class="stat-strip">
      <div class="stat"><div class="v" style="color:var(--green-4)">${s.n_up}</div><div class="k">In rialzo</div></div>
      <div class="stat"><div class="v" style="color:var(--red-4)">${s.n_down}</div><div class="k">In ribasso</div></div>
      <div class="stat"><div class="v">${s.n_flat}</div><div class="k">Invariate</div></div>
      <div class="stat"><div class="v">${fmtPct(s.avg_pct)}</div><div class="k">Variazione media</div></div>
      <div class="stat"><div class="v">${s.n_total}</div><div class="k">Titoli monitorati</div></div>
    </div>

    <div class="edition-body">
      <div class="edition-text auto-report">${autoParas}${commentary}</div>
      <div class="movers-split">
        <div class="movers-col">
          <h4>Migliori della seduta</h4>
          ${ed.auto_report.gainers.map(m => moverRow(m)).join("")}
        </div>
        <div class="movers-col">
          <h4>Peggiori della seduta</h4>
          ${ed.auto_report.losers.map(m => moverRow(m)).join("")}
        </div>
      </div>
    </div>
  `;
}

// ====== Vista NUOVA: bilingue + 3 indici + combinata ======
// Riga laterale "Top Mercati": bordo colorato (viola nei giorni di borsa,
// arancione nel weekend) con il riassunto delle notizie top della sezione
// Mercati. Preferisce la prosa scritta da Claude; se non c'e', elenca i titoli
// top (sempre presenti), cosi' il blocco non e' mai vuoto. Vedi build_edition.py.
function marketsBrief(ed, lang, isWeekend) {
  const mb = ed.markets_brief;
  if (!mb) return "";
  const t = I18N[lang];
  const prose = lang === "en" ? mb.prose_html_en : mb.prose_html;
  const items = mb.items || [];
  if (!prose && !items.length) return "";
  const body = prose
    ? `<div class="mb-prose">${prose}</div>`
    : `<ul class="mb-list">${items.map(i =>
        `<li><a href="${esc(i.link)}" target="_blank" rel="noopener noreferrer"><span class="mb-src">${esc(i.source)}</span>${esc(i.title)}</a></li>`
      ).join("")}</ul>`;
  return `<div class="markets-brief${isWeekend ? " weekend" : ""}">
      <div class="mb-label">${esc(t.marketsBriefLabel)}</div>
      ${body}
    </div>`;
}

function renderEditionHeaderNew(ed, lang, indexTab) {
  const t = I18N[lang];
  const block = ed.auto_report_by_index[indexTab] || ed.auto_report_by_index.sp500;
  const s = block.stats;
  const paragraphs = (block.paragraphs && block.paragraphs[lang]) || [];
  const autoParas = paragraphs.map(p => `<p>${esc(p)}</p>`).join("");

  const commentaryHtml = lang === "it" ? ed.manual_commentary_html : ed.manual_commentary_html_en;
  const commentary = commentaryHtml
    ? `<div class="commentary">
         <div class="commentary-label">${esc(t.commentaryLabel)}</div>
         ${commentaryHtml}
       </div>`
    : "";

  // Le edizioni piu' vecchie in archivio potrebbero non avere ancora il campo
  // *_en (le prime edizioni bilingui): si ricade sull'italiano invece di mostrare
  // un buco. Per l'edizione in testa (quella con auto_report_by_index) questo non
  // scatta mai, perche' entrambe le lingue si generano sempre insieme.
  const editionDate = lang === "en" ? (ed.edition_date_en || ed.edition_date_it) : ed.edition_date_it;
  const sessionDate = lang === "en" ? (ed.session_date_en || ed.session_date_it) : ed.session_date_it;
  const headline = lang === "en" ? (ed.headline_en || ed.headline) : ed.headline;

  const langToggle = `<div class="lang-toggle">
      <div class="lang-chip ${lang === "en" ? "active" : ""}" data-lang="en">EN</div>
      <div class="lang-chip ${lang === "it" ? "active" : ""}" data-lang="it">IT</div>
    </div>`;

  const indexTabsHtml = `<div class="index-tabs">
      ${INDEX_TABS.map(k => `<div class="index-chip ${indexTab === k ? "active" : ""}" data-index="${k}">${esc(t.indexLabels[k])}</div>`).join("")}
    </div>`;

  return `
    <div class="eyebrow-row">
      <div class="eyebrow">${esc(t.editionOf)} ${esc(editionDate)} <span class="dim">&middot; ${esc(t.sessionOf)} ${esc(sessionDate)}</span></div>
      ${langToggle}
    </div>
    <h2 class="edition-headline">${esc(headline)}</h2>
    <div class="edition-meta">${esc(t.updatedOn)} ${esc(ed.generated_at || "")}</div>

    <div class="stat-strip">
      <div class="stat"><div class="v" style="color:var(--green-4)">${s.n_up}</div><div class="k">${esc(t.statUp)}</div></div>
      <div class="stat"><div class="v" style="color:var(--red-4)">${s.n_down}</div><div class="k">${esc(t.statDown)}</div></div>
      <div class="stat"><div class="v">${s.n_flat}</div><div class="k">${esc(t.statFlat)}</div></div>
      <div class="stat"><div class="v">${fmtPct(s.avg_pct, lang)}</div><div class="k">${esc(t.statAvg)}</div></div>
      <div class="stat"><div class="v">${s.n_total}</div><div class="k">${esc(t.statTotal)}</div></div>
    </div>

    ${indexTabsHtml}

    <div class="edition-body">
      <div class="edition-text auto-report">${autoParas}${marketsBrief(ed, lang, false)}${commentary}</div>
      <div class="movers-split">
        <div class="movers-col">
          <h4>${esc(t.bestMovers)}</h4>
          ${block.gainers.map(m => moverRow(m, lang, indexTab === "combined")).join("")}
        </div>
        <div class="movers-col">
          <h4>${esc(t.worstMovers)}</h4>
          ${block.losers.map(m => moverRow(m, lang, indexTab === "combined")).join("")}
        </div>
      </div>
    </div>
  `;
}

// ====== Vista FINE SETTIMANA: nessuna seduta nuova da raccontare ======
// Domenica, lunedi' e il giorno dopo una festivita' di borsa l'ultima seduta
// chiusa e' la stessa gia' pubblicata: ripeterne percentuali, top gainer e top
// loser per tre giorni di fila e' inutile per chi legge. Questa vista mostra
// invece il riassunto delle notizie del giorno appena passato, i mercati che
// restano aperti e gli appuntamenti in calendario. Vedi weekend_edition.py.
//
// Volutamente NON disegna: stat-strip della seduta, schede indice, elenchi di
// mover. Se un giorno ricomparissero qui, sarebbe tornato il difetto.

// I movimenti macro non si leggono con la scala di un singolo titolo: per un
// future sull'S&P 500 lo 0,8% e' una giornata vera, per un'azione e' rumore.
// Da qui una scala propria, molto piu' stretta di pctColor().
function signalColor(pct) {
  const a = Math.abs(pct);
  if (a < 0.25) return { bg: "var(--panel-2)", fg: "var(--muted)" };
  if (pct > 0) return a < 1 ? { bg: "var(--green-1)", fg: "var(--green-5)" } : { bg: "var(--green-3)", fg: "#fff" };
  return a < 1 ? { bg: "var(--red-1)", fg: "var(--red-5)" } : { bg: "var(--red-3)", fg: "#fff" };
}

function signalPanel(signals, lang) {
  if (!signals || !signals.groups || !signals.groups.length) return "";
  const t = I18N[lang];
  const groups = signals.groups.map(g => `
    <div class="signal-group">
      <div class="sg-label">${esc(g.label[lang] || g.label.en)}</div>
      ${g.instruments.map(i => {
        const c = signalColor(i.pct_change);
        const name = lang === "it" ? (i.name_it || i.name_en) : i.name_en;
        return `<div class="signal-row">
          <span class="sig-name">${esc(name)}</span>
          <span class="pct" style="background:${c.bg};color:${c.fg}">${fmtPct(i.pct_change, lang)}</span>
        </div>`;
      }).join("")}
    </div>`).join("");
  return `<div class="signal-panel">
    <div class="signal-head">
      <h4>${esc(t.signalsTitle)}</h4>
      <div class="signal-note">${esc(t.signalsNote)}</div>
    </div>
    <div class="signal-grid">${groups}</div>
  </div>`;
}

// Punteggio 0-10 -> colore. Volutamente NEUTRO (mai rosso/verde): in questo
// sito rosso e verde significano sempre "il prezzo e' sceso/salito", ma questo
// punteggio non ha una direzione — un richiamo prodotti e un utile record
// possono avere lo stesso punteggio alto, perche' misura solo quanto
// intensamente ne ha scritto la testata. Colorarlo come una percentuale
// smentirebbe in un'occhiata cio' che nicheNote dice a parole.
function scoreColor(score) {
  if (score >= 8) return { bg: "var(--accent)", fg: "#fff" };
  if (score >= 6.5) return { bg: "var(--panel-2)", fg: "var(--accent)" };
  return { bg: "var(--panel-2)", fg: "var(--muted)" };
}

function nichePanel(signals, lang) {
  if (!signals || !signals.length) return "";
  const t = I18N[lang];
  const rows = signals.map(s => {
    const c = scoreColor(s.score);
    return `<a class="niche-item" href="${esc(s.link)}" target="_blank" rel="noopener noreferrer">
      <div class="niche-head">
        <span class="sym">${esc(s.symbol)}</span>
        <span class="mname">${esc(s.name)}</span>
        <span class="score-badge" style="background:${c.bg};color:${c.fg}">${s.score}/10</span>
      </div>
      <div class="mover-reason"><span class="mr-source">${esc(s.source)}</span>${esc(s.title)}</div>
    </a>`;
  }).join("");
  return `<div class="watch-col">
    <h4>${esc(t.nicheTitle)}</h4>
    ${rows}
    <div class="watch-note">${esc(t.nicheNote)}</div>
  </div>`;
}

function watchPanel(watchlist, lang) {
  if (!watchlist || !watchlist.length) return "";
  const t = I18N[lang];
  const rows = watchlist.map(w => `
    <a class="watch-item" href="${esc(w.link)}" target="_blank" rel="noopener noreferrer">
      <span class="mr-source">${esc(w.source)}</span>${esc(w.title)}
    </a>`).join("");
  return `<div class="watch-col">
    <h4>${esc(t.watchTitle)}</h4>
    ${rows}
    <div class="watch-note">${esc(t.watchNote)}</div>
  </div>`;
}

function renderEditionHeaderWeekend(ed, lang) {
  const t = I18N[lang];
  const w = ed.weekend_report;
  const paragraphs = (w.paragraphs && w.paragraphs[lang]) || [];
  const autoParas = paragraphs.map(p => `<p>${esc(p)}</p>`).join("");

  const commentaryHtml = lang === "it" ? ed.weekend_commentary_html : ed.weekend_commentary_html_en;
  const commentary = commentaryHtml
    ? `<div class="commentary">
         <div class="commentary-label">${esc(t.weekendCommentaryLabel)}</div>
         ${commentaryHtml}
       </div>`
    : "";

  const editionDate = lang === "en" ? (ed.edition_date_en || ed.edition_date_it) : ed.edition_date_it;
  const coversDate = lang === "en" ? w.covers_date_en : w.covers_date_it;
  const headline = lang === "en" ? (ed.headline_en || ed.headline) : ed.headline;

  const langToggle = `<div class="lang-toggle">
      <div class="lang-chip ${lang === "en" ? "active" : ""}" data-lang="en">EN</div>
      <div class="lang-chip ${lang === "it" ? "active" : ""}" data-lang="it">IT</div>
    </div>`;

  return `
    <div class="eyebrow-row">
      <div class="eyebrow">${esc(t.editionOf)} ${esc(editionDate)} <span class="dim">&middot; ${esc(t.newsFrom)} ${esc(coversDate)}</span></div>
      ${langToggle}
    </div>
    <h2 class="edition-headline">${esc(headline)}</h2>
    <div class="edition-meta">${esc(t.updatedOn)} ${esc(ed.generated_at || "")}</div>

    <div class="no-session-note">${esc(t.noSessionNote)}</div>

    ${signalPanel(w.signals, lang)}

    <div class="edition-body">
      <div class="edition-text auto-report">${autoParas}${marketsBrief(ed, lang, true)}${commentary}</div>
      <div class="weekend-side">
        ${watchPanel(w.watchlist, lang)}
        ${nichePanel(w.niche_signals, lang)}
      </div>
    </div>
  `;
}

function weekendDigest(w, lang) {
  if (!w.sections || !w.sections.length) return "";
  const t = I18N[lang];
  let html = `<div class="section-head"><h3>${esc(t.digestTitle)}</h3></div>`;
  w.sections.forEach(s => {
    // Solo il nome del tema: mostrare accanto il totale disponibile (59) sopra
    // sei schede fa sembrare la pagina incompleta. I totali stanno nel testo,
    // dove sono una misura di copertura e non una promessa non mantenuta.
    html += `<div class="digest-theme">${esc(s.label[lang] || s.label.en)}</div>`;
    html += `<div class="feed-grid">${s.items.map(i => feedCard(i, lang)).join("")}</div>`;
  });
  return html;
}

// Testo fisso fuori da #editionsContent (sottotitolo/disclaimer/footer): segue la
// stessa lingua effettiva della vista, calcolata una sola volta in renderEditions().
function applyShellI18n(effectiveLang) {
  const t = I18N[effectiveLang];
  const subtitleEl = document.getElementById("subtitle-text");
  const disclaimerEl = document.getElementById("disclaimer-text");
  const footerEl = document.getElementById("footer-text");
  if (subtitleEl) subtitleEl.textContent = t.subtitle;
  if (disclaimerEl) disclaimerEl.innerHTML = t.disclaimerHtml;
  const scopeNoteEl = document.getElementById("edition-scope-note");
  if (scopeNoteEl) scopeNoteEl.innerHTML = t.editionScopeNote || "";
  if (footerEl) footerEl.textContent = t.footer;
}

// "Le notizie dietro i mover": i catalizzatori dei top gainer/loser della seduta,
// in cima a "Tutte". Sono gli stessi articoli-motivazione gia' scelti da
// mover_reason.py (fonte affidabile, recente, specifica sul titolo): qui li
// raccogliamo da tutti gli indici, deduplicati per titolo e ordinati per ampiezza
// del movimento, cosi' la sera e la mattina si capisce PERCHE' un titolo e' salito
// o sceso, prima di decidere long o short. Se un mover non ha un catalizzatore
// affidabile, semplicemente non compare (niente motivazioni inventate).
function moverNewsHtml(ed, lang) {
  const t = I18N[lang];
  const byIdx = ed.auto_report_by_index;
  if (!byIdx) return "";  // edizioni weekend/legacy: nessun mover da spiegare
  const block = byIdx.combined || byIdx.sp500;
  if (!block) return "";
  const seen = new Set();
  const picks = [];
  [...(block.gainers || []), ...(block.losers || [])].forEach(m => {
    if (!m.reason || seen.has(m.symbol)) return;
    seen.add(m.symbol);
    picks.push(m);
  });
  if (!picks.length) return "";
  picks.sort((a, b) => Math.abs(b.pct_change) - Math.abs(a.pct_change));
  const cards = picks.map(m => {
    const col = pctColor(m.pct_change);
    const r = m.reason;
    return `<a class="mn-card" href="${esc(r.link)}" target="_blank" rel="noopener noreferrer">
      <div class="mn-head">
        <span class="mn-sym">${esc(m.symbol)}</span>
        <span class="mn-name">${esc(m.name)}</span>
        <span class="mn-pct" style="background:${col.bg};color:${col.fg}">${fmtPct(m.pct_change, lang)}</span>
      </div>
      <div class="mn-title"><span class="mn-src">${esc(r.source)}</span>${esc(r.title)}</div>
    </a>`;
  }).join("");
  return `<div class="mover-news">
      <div class="section-head"><h3>${esc(t.moverNewsTitle)}</h3></div>
      <div class="mn-grid">${cards}</div>
    </div>`;
}

// Foto di CHIUSURA della lista LIVE (top 10 / worst 10 di tutto il mercato USA
// liquido), congelata da build_edition.py quando Wall Street ha chiuso — vedi
// load_live_close_movers(). Vive SOLO nella vista edizione: LIVE racconta il
// momento e si sovrascrive alla riapertura, questa dice come si era chiuso e
// resta ferma fino all'edizione dopo. Non sostituisce i "Migliori/Peggiori della
// seduta": quelli sono i tre indici, chiusura su chiusura; questa e' tutto il
// mercato, e le due liste possono legittimamente non coincidere.
/* La data della foto di chiusura, scritta per esteso. La foto porta la propria
   seduta in forma ISO (le due lingue non hanno un campo precalcolato come
   l'edizione, perche' la foto puo' venire da un'edizione diversa da questa). */
function isoDateLabel(iso, lang) {
  const p = String(iso || "").split("-");
  if (p.length !== 3) return "";
  try {
    return new Intl.DateTimeFormat(lang === "en" ? "en-GB" : "it-IT",
      { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" })
      .format(new Date(Date.UTC(+p[0], +p[1] - 1, +p[2])));
  } catch (e) { return iso; }
}

function liveCloseBox(ed, lang) {
  const snap = ed.live_close_movers;
  if (!snap) return "";
  const gainers = snap.gainers || [], losers = snap.losers || [];
  if (!gainers.length && !losers.length) return "";
  const t = I18N[lang];
  /* SEMPRE la seduta ritratta, nel titolo. Non e' un ornamento: da quando la foto
     puo' essere EREDITATA da un'edizione precedente (build_edition.py la tiene
     invece di lasciare l'edizione senza tabella), il lettore deve poter vedere di
     che chiusura si tratta. Se e' una seduta diversa da quella raccontata
     dall'edizione, la nota lo dice a parole. */
  const snapSession = snap.session_date || "";
  const when = isoDateLabel(snapSession, lang);
  const older = !!(snapSession && ed.session_date && snapSession !== ed.session_date);
  const col = (label, list, dir) => {
    const rows = list.map(m => {
      const cls = m.pct >= 0 ? "up" : "down";
      return `<div class="cs-row"><span class="cs-sym">${esc(m.symbol)}</span>`
           + `<span class="cs-name">${esc(m.name || "")}</span>`
           + `<span class="cs-pct ${cls}">${fmtPct(m.pct, lang)}</span></div>`;
    }).join("");
    return `<div class="cs-col"><div class="cs-head ${dir}">${esc(label)}</div>${rows}</div>`;
  };
  return `<div class="close-snapshot">
      <div class="cs-title">${esc(t.csTitle)}${when ? `<span class="cs-when">${esc(t.csSession)} ${esc(when)}</span>` : ""}</div>
      <div class="cs-note">${esc(t.csNote)}${older ? " " + esc(t.csOlder) : ""}</div>
      <div class="cs-grid">
        ${col(t.liveMoversTop, gainers, "up")}
        ${col(t.liveMoversWorst, losers, "down")}
      </div>
    </div>`;
}

/* ====== "Day by day": diario delle giornate + serie in corso ==================
   Due cose in una vista, per scelta dell'autore:

   1) LE SERIE (streaks.json, scritto da fetch_streaks.py): da quanti giorni di
      fila ogni societa' chiude in rialzo o in ribasso. Non e' la stessa domanda
      dell'edizione, che racconta UNA seduta: qui conta la persistenza. Prima i
      due conteggi grandi — quante societa' in serie positiva, quante in negativa
      — poi la distribuzione per lunghezza, poi le due classifiche.

   2) IL DIARIO: una scheda per giornata, dalla piu' recente, costruita
      dall'archivio delle edizioni (che c'e' per tutte le giornate) con lo
      SCREENSHOT quando esiste. Gli screenshot esistono solo dal giorno in cui la
      cattura automatica e' entrata nella pipeline: per le giornate precedenti
      nessuno li ha mai fatti, e la scheda lo DICE invece di mostrare un
      segnaposto che sembri un'immagine mancante per errore. Inventarli
      renderizzando oggi il vecchio archivio darebbe finte fotografie con
      l'aspetto di oggi: sarebbe una ricostruzione spacciata per documento.
   ============================================================================ */
/* ====== Lo scatto a schermo intero ===========================================
   Cliccando una miniatura del diario si apre l'immagine grande. Tre cose che
   sembrano dettagli e non lo sono:

   - L'IMMAGINE GRANDE SI CARICA QUI, non nella scheda. Le miniature sono PNG da
     134 KB a 480px; la versione leggibile e' un JPEG a 1280px da ~300 KB.
     Metterla nelle schede vorrebbe dire scaricare trenta file da 300 KB per
     mostrare trenta riquadri larghi 300 pixel. Si carica al clic, e solo quella.
   - IL PALCO SCORRE invece di rimpicciolire l'immagine per farla stare tutta:
     lo scatto e' 1280x1500, e su un portatile "tutta a schermo" vorrebbe dire
     illeggibile — cioe' il contrario del motivo per cui si apre.
   - SE LA GRANDE MANCA si mostra la miniatura ingrandita, non un errore. Puo'
     succedere se lo step di ridimensionamento salta: meglio un'immagine sfocata
     che un riquadro rotto. L'elenco SHOTS_FULL dice per quali giorni c'e'.
   ============================================================================ */
var shotViewer = (function () {
  var box = document.getElementById("shotFull");
  if (!box) return { open: function () {} };
  var img = document.getElementById("shotImg");
  var titolo = document.getElementById("shotFullTitle");
  var hint = document.getElementById("shotHint");
  var apri = document.getElementById("shotOpen");
  var bPrev = document.getElementById("shotPrev");
  var bNext = document.getElementById("shotNext");
  var bClose = document.getElementById("shotClose");
  var giorni = [];          // i giorni con uno scatto, dal piu' recente
  var i = -1;
  var tornaA = null;        // il bottone da cui si e' aperto, per il fuoco

  function urlGrande(g) {
    var full = (typeof SHOTS_FULL !== "undefined" && SHOTS_FULL) ? SHOTS_FULL : [];
    return full.indexOf(g) >= 0 ? "shots/full/" + g + ".jpg" : "shots/" + g + ".png";
  }
  function etichetta(g) {
    var t = I18N[lang] || I18N.en;
    var ed = (typeof EDITIONS !== "undefined" ? EDITIONS : []).filter(function (e) { return e.edition_date === g; })[0];
    var d = ed ? ((lang === "en" ? (ed.edition_date_en || ed.edition_date_it) : ed.edition_date_it) || g) : isoDateLabel(g, lang);
    var sess = ed ? (lang === "en" ? (ed.session_date_en || ed.session_date_it) : ed.session_date_it) : "";
    return d + (sess ? " \u00b7 " + t.csSession + " " + sess : "");
  }
  function mostra(n) {
    if (n < 0 || n >= giorni.length) return;
    i = n;
    var g = giorni[i], t = I18N[lang] || I18N.en;
    img.src = urlGrande(g);
    img.alt = t.dbdShotAlt + " " + etichetta(g);
    titolo.textContent = etichetta(g);
    apri.href = urlGrande(g);
    bPrev.disabled = i <= 0;
    bNext.disabled = i >= giorni.length - 1;
    hint.textContent = giorni.length > 1 ? t.sfHintNav : t.sfHint;
    // Ogni giorno si riparte dall'alto: restando a meta' pagina, aprendo il
    // giorno dopo si vedrebbe un pezzo di mezzo senza sapere di cosa.
    var stage = document.getElementById("shotStage");
    if (stage) { stage.classList.remove("zoom"); stage.scrollTop = 0; stage.scrollLeft = 0; }
  }
  function open(g, sorgente) {
    var shots = (typeof SHOTS !== "undefined" && SHOTS) ? SHOTS : [];
    giorni = shots.slice().sort().reverse();
    var n = giorni.indexOf(g);
    if (n < 0) return;
    tornaA = sorgente || null;
    box.classList.add("open");
    document.body.classList.add("sf-open");
    mostra(n);
    bClose.focus();
  }
  function close() {
    box.classList.remove("open");
    document.body.classList.remove("sf-open");
    var stage = document.getElementById("shotStage");
    if (stage) stage.classList.remove("zoom");
    // L'immagine si scarica: tenerne una da 300 KB in memoria per una schermata
    // chiusa non serve, e al riapertura si ricarica dalla cache del browser.
    img.removeAttribute("src");
    if (tornaA && tornaA.focus) tornaA.focus();
    tornaA = null;
  }

  // Tocco/clic sull'immagine: misura schermo <-> grandezza naturale. NON chiude,
  // perche' chiudere per sbaglio mentre si cerca di leggere e' la cosa piu'
  // fastidiosa di un visore. Per chiudere ci sono il fondo, la X e Esc.
  img.addEventListener("click", function () {
    var stage = document.getElementById("shotStage");
    if (!stage) return;
    stage.classList.toggle("zoom");
    if (!stage.classList.contains("zoom")) { stage.scrollLeft = 0; }
  });

  bClose.addEventListener("click", close);
  bPrev.addEventListener("click", function () { mostra(i - 1); });
  bNext.addEventListener("click", function () { mostra(i + 1); });
  // Clic sul fondo (non sull'immagine) = chiudi, come ci si aspetta da un visore.
  box.addEventListener("click", function (e) {
    if (e.target === box || e.target.id === "shotStage") close();
  });
  document.addEventListener("keydown", function (e) {
    if (!box.classList.contains("open")) return;
    if (e.key === "Escape") { e.stopPropagation(); close(); }
    else if (e.key === "ArrowLeft") mostra(i - 1);
    else if (e.key === "ArrowRight") mostra(i + 1);
  }, true);   // in cattura: l'Escape non deve arrivare anche al modale iscrizione

  // Delega sul contenitore, non sui bottoni: renderDayByDay() riscrive tutto
  // l'HTML al cambio lingua, e i listener appesi ai bottoni morirebbero.
  var host = document.getElementById("dayByDay");
  if (host) host.addEventListener("click", function (e) {
    var b = e.target.closest && e.target.closest(".dbd-shotbtn");
    if (b && b.dataset.day) open(b.dataset.day, b);
  });

  return { open: open, close: close };
})();

function renderDayByDay() {
  const host = document.getElementById("dayByDay");
  if (!host) return;
  const t = I18N[lang] || I18N.en;
  const shots = (typeof SHOTS !== "undefined" && SHOTS) ? SHOTS : [];
  const eds = (typeof EDITIONS !== "undefined" && EDITIONS) ? EDITIONS : [];
  const st = (typeof STREAKS !== "undefined" && STREAKS) ? STREAKS : null;

  let html = `<div class="dbd-head">
      <div class="dbd-title">${esc(t.dbdTitle)}</div>
      <div class="dbd-sub">${esc(t.dbdSub)}</div>
    </div>`;

  /* --- le serie ------------------------------------------------------------ */
  if (st && st.up && st.down) {
    const dist = (grp, dir) => {
      const keys = Object.keys(grp.by_length || {});
      if (!keys.length) return "";
      const max = Math.max(...keys.map(k => grp.by_length[k]));
      return `<div class="st-dist">` + keys.map(k => {
        const n = grp.by_length[k], w = max ? Math.max(2, Math.round(n / max * 100)) : 2;
        return `<div class="st-row"><div class="st-lab">${esc(k)} ${esc(k === "1" ? t.dbdDay : t.dbdDays)}</div>`
             + `<div class="st-bar ${dir}" style="width:${w}%"></div>`
             + `<div class="st-n">${n}</div></div>`;
      }).join("") + `</div>`;
    };
    const lista = (grp, dir) => (grp.top || []).map(r => {
      const g = Math.abs(r.days), sign = r.cum_pct > 0 ? "+" : "";
      const mib = (r.indices || []).indexOf("ftsemib") >= 0 ? `<span class="st-mib">MIB</span>` : "";
      return `<div class="st-item ${dir}"><div class="st-days">${dir === "up" ? "+" : "\u2212"}${g}${esc(t.dbdDayShort)}</div>`
           + `<div class="st-sym">${esc(r.symbol)}</div>`
           + `<div class="st-name"><span class="st-nm">${esc(r.name || "")}</span>${mib}</div>`
           + `<div class="st-cum">${sign}${Number(r.cum_pct).toFixed(2)}%</div></div>`;
    }).join("");

    html += `<div class="dbd-section-head">${esc(t.dbdStreaksHead)}${st.session_date ? " &middot; " + esc(t.csSession) + " " + esc(isoDateLabel(st.session_date, lang)) : ""}</div>
      <div class="st-counters">
        <div class="st-count up"><div class="v">${st.up.count}</div><div class="k">${esc(t.dbdUpCount)}</div></div>
        <div class="st-count down"><div class="v">${st.down.count}</div><div class="k">${esc(t.dbdDownCount)}</div></div>
        <div class="st-count"><div class="v">${(st.flat && st.flat.count) || 0}</div><div class="k">${esc(t.dbdFlatCount)}</div></div>
        <div class="st-count"><div class="v">${st.universe || 0}</div><div class="k">${esc(t.dbdUniverse)}</div></div>
      </div>
      <div class="st-cols">
        <div class="st-col up"><h4>${esc(t.dbdUpDist)}</h4>${dist(st.up, "up")}</div>
        <div class="st-col down"><h4>${esc(t.dbdDownDist)}</h4>${dist(st.down, "down")}</div>
      </div>
      <div class="st-cols" style="margin-top:30px">
        <div class="st-col up"><h4>${esc(t.dbdUpTop)}</h4>${lista(st.up, "up")}</div>
        <div class="st-col down"><h4>${esc(t.dbdDownTop)}</h4>${lista(st.down, "down")}</div>
      </div>`;
  } else {
    html += `<div class="dbd-section-head">${esc(t.dbdStreaksHead)}</div>
      <div class="dbd-empty">${esc(t.dbdNoStreaks)}</div>`;
  }

  /* --- il diario ---------------------------------------------------------- */
  html += `<div class="dbd-section-head">${esc(t.dbdDiaryHead)} (${eds.length})</div>`;
  if (!eds.length) {
    html += `<div class="dbd-empty">${esc(t.dbdNoDays)}</div>`;
  } else {
    html += `<div class="dbd-grid">` + eds.map(ed => {
      const d = ed.edition_date || "";
      const dateLab = (lang === "en" ? (ed.edition_date_en || ed.edition_date_it) : ed.edition_date_it) || d;
      const sess = (lang === "en" ? (ed.session_date_en || ed.session_date_it) : ed.session_date_it) || "";
      // L'edizione in testa conserva auto_report; le precedenti sono potate a
      // "day_stats" (vedi slim_editions in build_public_page.py). Il diario deve
      // leggere entrambe le forme, altrimenti solo la prima scheda ha i numeri.
      const stats = ed.day_stats || (ed.auto_report && ed.auto_report.stats) || {};
      const hasShot = shots.indexOf(d) >= 0;
      // Un BOTTONE attorno alla miniatura, non un <img> con un onclick: cosi'
      // ci arriva il tabulatore, Invio la apre e i lettori di schermo la
      // annunciano. La grande la carica openShot() al momento del clic.
      const top = hasShot
        ? `<button type="button" class="dbd-shotbtn" data-day="${esc(d)}" aria-label="${esc(t.dbdOpenShot)} ${esc(dateLab)}">`
          + `<img class="dbd-shot" src="shots/${esc(d)}.png" alt="${esc(t.dbdShotAlt)} ${esc(dateLab)}" loading="lazy" decoding="async"></button>`
        : `<div class="dbd-noshot">${esc(t.dbdNoShot)}</div>`;
      const kind = ed.edition_kind === "weekend_recap" ? `<div class="dbd-kind">${esc(t.dbdWeekend)}</div>` : "";
      const nums = (stats.n_up != null)
        ? `<div class="dbd-nums"><span class="u">&#9650; ${stats.n_up}</span><span class="d">&#9660; ${stats.n_down}</span>`
          + (stats.avg_pct != null ? `<span class="a">${fmtPct(stats.avg_pct, lang)}</span>` : "") + `</div>`
        : "";
      return `<div class="dbd-card">${top}<div class="dbd-body">
          <div class="dbd-date">${esc(dateLab)}</div>
          ${sess ? `<div class="dbd-session">${esc(t.csSession)} ${esc(sess)}</div>` : ""}
          ${nums}${kind}
        </div></div>`;
    }).join("") + `</div>`;
  }

  host.innerHTML = html;
}

function renderEditions() {
  const el = document.getElementById("editionsContent");
  if (!EDITIONS.length) {
    applyShellI18n(lang);
    el.innerHTML = `<div class="no-edition">${esc(I18N[lang].noEdition)}</div>`;
    return;
  }

  const latest = EDITIONS[0];
  const older = EDITIONS.slice(1);
  const hasMultiIndex = !!latest.auto_report_by_index;
  // Un'edizione di riassunto ha comunque auto_report_by_index (e' l'archivio dei
  // dati della seduta), quindi il controllo va fatto PRIMA: qui si sceglie che
  // cosa disegnare, e per il fine settimana la risposta non e' "la seduta".
  const isWeekend = latest.edition_kind === "weekend_recap" && !!latest.weekend_report;
  // Le edizioni pre-multi-indice non hanno testo inglese: quando sono in testa,
  // TUTTA la pagina (non solo l'edizione) resta in italiano, senza pulsante
  // lingua ne' schede — esattamente come prima di questa funzionalita'.
  const L = (hasMultiIndex || isWeekend) ? lang : "it";
  const t = I18N[L];
  applyShellI18n(L);

  const feedItems = latest.feed || [];
  const shown = feedState.category ? feedItems.filter(i => i.category === feedState.category) : feedItems;
  const available = CATEGORIES.filter(c => feedItems.some(i => i.category === c.key));

  const header = isWeekend
    ? renderEditionHeaderWeekend(latest, L)
    : (hasMultiIndex ? renderEditionHeaderNew(latest, lang, indexTab) : renderEditionHeaderLegacy(latest));
  // DUE VISTE distinte, scelte dalla nav via body[data-view]:
  //  - "edition" = l'editoriale (statistiche, movers, Top Mercati, commento) +
  //    l'archivio: il notiziario del giorno, come lo screenshot dell'edizione.
  //  - "live" = la striscia indici LIVE + il feed di notizie del giorno.
  // Si disegnano SEMPRE entrambi i pannelli; la CSS ne mostra uno solo, cosi' il
  // cambio vista non ridisegna nulla (la striscia LIVE mantiene i suoi dati).
  // Riquadro arancione "seduta chiusa": lo riempie paintSessionClosed() dentro
  // heroLayer(), che conosce l'ora di New York. Vive solo nella finestra fra la
  // campana di chiusura e la pubblicazione della nuova edizione.
  let editorial = `<div id="sessionClosedNote"></div><div class="edition">${header}</div>`;
  if (isWeekend) editorial += weekendDigest(latest.weekend_report, L);
  // Edizione di seduta: sotto l'editoriale, il feed "notizie dietro i mover" con i
  // catalizzatori dei 10 top gainer e 10 top loser (una scheda per titolo, i piu'
  // forti prima). E' lo stesso blocco che compare in LIVE; qui resta dalla chiusura
  // della sera fino alla nuova edizione. La vista LIVE non viene toccata.
  else editorial += liveCloseBox(latest, L) + moverNewsHtml(latest, L);

  let archiveHtml = "";
  if (older.length) {
    archiveHtml = `<div class="section-head" style="margin-top:56px">
        <h3>${esc(t.archiveLabel)} (${older.length})</h3>
        <button class="archive-toggle" id="archiveToggle">${feedState.showArchive ? esc(t.archiveHide) : esc(t.archiveShow)}</button>
      </div>`;
    if (feedState.showArchive) {
      archiveHtml += older.map(ed => {
        const edDate = L === "en" ? (ed.edition_date_en || ed.edition_date_it) : ed.edition_date_it;
        const headline = L === "en" ? (ed.headline_en || ed.headline) : ed.headline;
        // Le edizioni del fine settimana si datano sulle NOTIZIE che riassumono,
        // non sulla seduta: scritte "seduta del 14 agosto" apparirebbero come tre
        // voci identiche in fila, che e' esattamente cio' che si voleva togliere.
        const weekend = ed.edition_kind === "weekend_recap";
        const subLabel = weekend ? t.newsFrom : t.sessionOf;
        const sDate = weekend
          ? (L === "en" ? (ed.covers_date_en || ed.covers_date_it) : ed.covers_date_it)
          : (L === "en" ? (ed.session_date_en || ed.session_date_it) : ed.session_date_it);
        return `
        <div class="archive-item">
          <div class="a-date">${esc(t.editionOf)} ${esc(edDate)} &middot; ${esc(subLabel)} ${esc(sDate)}</div>
          <div class="a-title">${esc(headline)}</div>
        </div>
      `;
      }).join("");
    }
  }

  // Scheda LIVE: al posto delle "notizie dietro i mover" (che ora vivono SOLO
  // nell'edizione) va la lista dei top 10 / worst 10 del MOMENTO. Il contenitore
  // resta vuoto qui: lo riempie il poller di live.json (funzione live() sotto),
  // cosi' cambia a ogni aggiornamento (ogni 15 min) come lo striscione in basso.
  // A mercati chiusi ricade sui mover della seduta. Nel weekend non c'e' seduta.
  const liveMoversSlot = isWeekend ? "" : `<div id="liveMovers" class="live-movers"></div>`;

  const feedHtml = liveMoversSlot + `<div class="section-head">
      <h3>${esc(isWeekend ? t.moreTitle : t.feedTitle)}</h3>
      <div class="cat-filters">
        <div class="cat-chip ${feedState.category === null ? "active" : ""}" data-cat="">${esc(t.allLabel)} (${feedItems.length})</div>
        ${available.map(c => {
          const n = feedItems.filter(i => i.category === c.key).length;
          return `<div class="cat-chip ${feedState.category === c.key ? "active" : ""}" data-cat="${esc(c.key)}">${esc(c.label[L])} (${n})</div>`;
        }).join("")}
      </div>
    </div>
    <div class="feed-grid">${shown.map(item => feedCard(item, L)).join("")}</div>`;

  const html = `<div class="only-edition">${editorial}${archiveHtml}</div>`
             + `<div class="only-live">${feedHtml}</div>`;

  el.innerHTML = html;

  el.querySelectorAll(".cat-chip").forEach(chip => {
    chip.addEventListener("click", () => {
      feedState.category = chip.dataset.cat || null;
      renderEditions();
    });
  });
  const at = document.getElementById("archiveToggle");
  if (at) at.addEventListener("click", () => { feedState.showArchive = !feedState.showArchive; renderEditions(); });

  if (hasMultiIndex || isWeekend) {
    el.querySelectorAll(".lang-chip").forEach(chip => {
      chip.addEventListener("click", () => {
        lang = chip.dataset.lang;
        localStorage.setItem("lang", lang);
        renderEditions();
        renderDayByDay();   // stessa lingua anche nella terza vista
      });
    });
    // Le schede indice esistono solo nella vista di seduta: nel fine settimana
    // non c'e' nessun elenco per indice da filtrare, quindi il selettore non
    // viene disegnato e questo ciclo non trova nulla.
    el.querySelectorAll(".index-chip").forEach(chip => {
      chip.addEventListener("click", () => {
        indexTab = chip.dataset.index;
        localStorage.setItem("indexTab", indexTab);
        renderEditions();
      });
    });
  }
}

document.getElementById("gendate").textContent = EDITIONS.length ? EDITIONS[0].edition_date : "n/d";
renderEditions();
renderDayByDay();

// ====== Layer cinematografico: hero, viste LIVE/edition, weekend, quotazioni ======
// Solo presentazione e navigazione: nessun dato nuovo oltre a live.json (le
// quotazioni degli indici, raccolte da un workflow perche' il browser non puo'
// leggere Yahoo per via del CORS). Tutto degrada con grazia se un pezzo manca.
(function heroLayer() {
  // Altezza della barra fissa, MISURATA e non cablata: su mobile la nav va a capo
  // (vedi la media query 780px in style.css) e diventa piu' alta, quindi un 64 fisso
  // faceva finire il punto di arrivo dello scroll sotto la barra. Si misura a ogni
  // scroll, cosi' vale anche se la barra cambia altezza ruotando il telefono.
  var HEADER_H = 64;
  function headerH() {
    var n = document.getElementById("siteNav");
    return n && n.offsetHeight ? n.offsetHeight : HEADER_H;
  }
  var reduce = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* --- mover del MOMENTO: da live.json se il mercato e' aperto e li ha, altrimenti
         i mover della SEDUTA dall'edizione (a mercato chiuso). Stessa identica fonte
         per lo striscione in basso e per la lista nella scheda LIVE, cosi' coincidono
         sempre e cambiano insieme a ogni refresh di live.json (~15 min). --- */
  // Quanto puo' essere vecchio live.json e valere ancora come "ora". Il ciclo del
  // workflow aggiorna ogni 15 minuti, quindi 45 lasciano margine a un giro perso.
  // Serve perche' i mover di live.json si mostrano ANCHE a mercati chiusi (sono la
  // classifica di chiusura): senza questo controllo, un job che non parte lascia
  // dati di ieri etichettati "ora" mentre la borsa e' aperta — cioe' una bugia.
  // E' successo il 27/08/2026, con live.json fermo da 20 ore.
  var LIVE_FRESH_MS = 45 * 60 * 1000;
  function liveIsFresh(live) {
    if (!live || !live.updated) return false;
    var t = Date.parse(live.updated);
    return isFinite(t) && (Date.now() - t) < LIVE_FRESH_MS;
  }

  function moversFor(live) {
    // I mover di live.json valgono ANCHE a mercati chiusi: l'ultimo run della
    // giornata cade dopo la campana, quindi quella lista E' la classifica di
    // chiusura, e va lasciata li' fino alla seduta successiva. Prima si usavano
    // solo con "market_open", e alle 22:00 la vista tornava di colpo ai mover
    // dell'edizione (universo dei soli tre indici): la classifica cambiava sotto
    // gli occhi appena chiudeva la borsa. L'etichetta distingue i due casi:
    // "ora" a mercati aperti, "ultima chiusura" dopo la campana.
    if (live && live.movers && (live.movers.gainers || []).length) {
      var mapL = function (m) { return { s: m.symbol, p: m.pct, n: m.name || "" }; };
      // "now" dallo stato calcolato dal BROWSER, non da live.market_open: quel flag
      // dice com'era il mercato quando il file e' stato scritto, quindi dopo la
      // campana resterebbe "aperto" ed etichetterebbe "ora" una classifica di
      // chiusura. Lo stato vero lo sa il browser, in ora di New York.
      return { live: true, now: usMarketState().open && liveIsFresh(live),
               gainers: live.movers.gainers.map(mapL), losers: (live.movers.losers || []).map(mapL) };
    }
    if (typeof EDITIONS !== "undefined" && EDITIONS.length) {
      var ed = EDITIONS[0];
      var blk = ed.auto_report_by_index ? (ed.auto_report_by_index.combined || ed.auto_report_by_index.sp500) : ed.auto_report;
      if (blk && (blk.gainers || []).length) {
        var mapE = function (m) { return { s: m.symbol, p: m.pct_change, n: m.name || "" }; };
        return { live: false, now: false, gainers: (blk.gainers || []).slice(0, 10).map(mapE), losers: (blk.losers || []).slice(0, 10).map(mapE) };
      }
      if (ed.weekend_report && ed.weekend_report.signals) {
        var rows = [];
        (ed.weekend_report.signals.groups || []).forEach(function (g) { (g.instruments || []).forEach(function (it) { rows.push({ s: it.name_en || it.name, p: it.pct_change, n: "" }); }); });
        return { live: false, now: false, gainers: rows, losers: [] };
      }
    }
    return { live: false, now: false, gainers: [], losers: [] };
  }

  function renderTicker(live) {
    var track = document.getElementById("tickerTrack"), bar = document.getElementById("tickerBar");
    if (!track || !bar) return;
    var mv = moversFor(live), rows = mv.gainers.concat(mv.losers);
    if (!rows.length) { bar.style.display = "none"; document.body.style.paddingBottom = "0"; return; }
    bar.style.display = "";
    var cell = function (r) { var cls = r.p >= 0 ? "up" : "down", sign = r.p >= 0 ? "+" : ""; return '<span class="tk"><span class="sym">' + r.s + '</span><span class="' + cls + '">' + sign + Number(r.p).toFixed(2) + '%</span></span>'; };
    var h = rows.map(cell).join(""); track.innerHTML = h + h;
  }

  function paintLiveMovers(live) {
    var box = document.getElementById("liveMovers"); if (!box) return;
    var mv = moversFor(live);
    if (!mv.gainers.length && !mv.losers.length) { box.innerHTML = ""; return; }
    var t = I18N[lang], tag = mv.now ? t.liveMoversNow : t.liveMoversClose;
    var col = function (label, list, dir) {
      var body = list.map(function (r) {
        var cls = r.p >= 0 ? "up" : "down", sign = r.p >= 0 ? "+" : "";
        return '<div class="lm-row"><span class="lm-sym">' + r.s + '</span><span class="lm-name">' + r.n + '</span><span class="lm-pct ' + cls + '">' + sign + Number(r.p).toFixed(2) + '%</span></div>';
      }).join("");
      return '<div class="lm-col"><div class="lm-head ' + dir + '">' + label + ' <span class="lm-tag">&middot; ' + tag + '</span></div>' + body + '</div>';
    };
    box.innerHTML = col(t.liveMoversTop, mv.gainers, "up") + col(t.liveMoversWorst, mv.losers, "down");
  }

  /* --- riquadro arancione "SEDUTA CHIUSA": dalla campana di chiusura fino alla
         pubblicazione della nuova edizione (cron di daily.yml, 21:30 UTC = 23:30
         italiane d'estate, 22:30 d'inverno). Fuori da quella finestra non si
         disegna: di mattina l'edizione di ieri E' quella giusta e non c'e' nessun
         aggiornamento in attesa, quindi l'avviso sarebbe solo rumore. --- */
  var EDITION_UTC_H = 21, EDITION_UTC_M = 30;   // deve restare allineato a daily.yml
  var SC_FROM = 960;    // 16:00 ET: la campana di chiusura
  var SC_TO = 1110;     // 18:30 ET: oltre questa, se l'edizione non e' arrivata e' un
                        // guasto del job, non un'attesa — non si lascia l'avviso tutta notte.
  function etToday() {
    // en-CA da' "YYYY-MM-DD", lo stesso formato di session_date.
    return new Intl.DateTimeFormat("en-CA", { timeZone: "America/New_York",
      year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
  }
  function editionPublishAt() {
    var n = new Date();
    return new Date(Date.UTC(n.getUTCFullYear(), n.getUTCMonth(), n.getUTCDate(), EDITION_UTC_H, EDITION_UTC_M, 0));
  }
  var scLast = null;
  function paintSessionClosed() {
    var box = document.getElementById("sessionClosedNote"); if (!box) return;
    var st = usMarketState();
    var ed = (typeof EDITIONS !== "undefined" && EDITIONS.length) ? EDITIONS[0] : null;
    var inWindow = st.weekday && !st.open && st.mins >= SC_FROM && st.mins < SC_TO;
    // L'avviso serve solo se l'edizione in testa NON racconta ancora la seduta di
    // oggi: appena il job notturno pubblica, la condizione cade da sola. Nessuna
    // data cablata, nessun avviso da spegnere a mano.
    var pending = ed && ed.edition_kind !== "weekend_recap" && ed.session_date !== etToday();
    var html = "";
    if (inWindow && pending && !forceWeekend) {
      var t = I18N[lang], at = editionPublishAt(), left = at - new Date();
      var when = new Intl.DateTimeFormat(lang === "it" ? "it-IT" : "en-GB",
        { timeZone: "Europe/Rome", hour: "2-digit", minute: "2-digit" }).format(at);
      var tail = left > 0
        ? esc(t.scCountdown) + ' <span class="sc-eta">' + fmtDur(left) + "</span>"
        : '<span class="sc-eta">' + esc(t.scPublishing) + "</span>";
      var edDate = lang === "en" ? (ed.session_date_en || ed.session_date_it) : ed.session_date_it;
      html = '<div class="session-closed">'
           + '<div class="sc-title"><span class="dot"></span>' + esc(t.scTitle) + "</div>"
           + '<div class="sc-body">' + esc(t.scBody) + ' <span class="sc-eta">' + esc(when)
           + "</span> &middot; " + tail + "<br>" + esc(t.scMeanwhile) + " " + esc(edDate) + ".</div>"
           + "</div>";
    }
    if (html !== scLast) { box.innerHTML = html; scLast = html; }
  }

  /* --- campo stellare --- */
  (function stars() {
    var c = document.getElementById("stars"); if (!c || reduce) return;
    var x = c.getContext("2d"); if (!x) return;
    var W, H, st, mx = 0, my = 0, t = 0, raf;
    function rs() { W = c.width = innerWidth; H = c.height = innerHeight; var n = Math.min(180, Math.floor(W * H / 12000));
      st = Array.from({ length: n }, function () { return { x: Math.random() * W, y: Math.random() * H, z: Math.random() * .8 + .2, r: Math.random() * 1.2 + .2, tw: Math.random() * Math.PI * 2 }; }); }
    function draw() { t += .012; x.clearRect(0, 0, W, H); for (var i = 0; i < st.length; i++) { var s = st[i]; var px = s.x + mx * 24 * s.z, py = s.y + my * 24 * s.z, a = .28 + Math.sin(t + s.tw) * .22; x.beginPath(); x.arc(px, py, s.r * s.z * 1.3, 0, 7); x.fillStyle = "rgba(200,214,255," + a.toFixed(2) + ")"; x.fill(); } raf = requestAnimationFrame(draw); }
    rs(); draw(); addEventListener("resize", rs); addEventListener("mousemove", function (e) { mx = e.clientX / W - .5; my = e.clientY / H - .5; });
    document.addEventListener("visibilitychange", function () { if (document.hidden) { cancelAnimationFrame(raf); } else { draw(); } });
  })();

  /* --- titolo a macchina da scrivere --- */
  (function tw() { var el = document.getElementById("heroType"); if (!el) return; var p = "See the close. Read the why.", cur = '<span class="type-cursor">&nbsp;</span>';
    if (reduce) { el.innerHTML = p + cur; return; } var i = 0; (function s() { el.innerHTML = p.slice(0, i) + cur; if (i < p.length) { var pause = p[i] === "." ? 260 : 0; i++; setTimeout(s, 55 + pause); } })(); })();

  /* --- striscione + lista LIVE: primo disegno dai mover della seduta (fallback);
         il poller live() sotto li sostituisce coi mover del momento appena arriva
         live.json, e li aggiorna a ogni refresh. --- */
  renderTicker(null);
  paintLiveMovers(null);

  /* --- stato del mercato USA, in ora di New York (gestisce da solo l'ora legale) --- */
  var forceClosed = /[?&]closed\b/.test(location.search);   // anteprima "mercato chiuso" feriale
  var forceWeekend = /[?&]weekend\b/.test(location.search);  // anteprima overlay weekend
  /* "?shot" — la pagina come la vuole la CATTURA GIORNALIERA del diario (vedi la
     vista "Day by day" e lo step di screenshot in daily.yml): via l'eroe a tutta
     altezza e via il nastro dei prezzi, e vista forzata sull'edizione. Senza
     questo ogni scheda del diario mostrerebbe la stessa immagine — l'eroe, che
     non cambia mai — invece della giornata. Stessa forma dei due flag sopra:
     nessun dato nuovo, solo presentazione. */
  var forceShot = /[?&]shot\b/.test(location.search);
  if (forceShot) document.body.classList.add("shot-mode");
  function usMarketState() {
    var parts = new Intl.DateTimeFormat("en-US", { timeZone: "America/New_York", weekday: "short", hour: "2-digit", minute: "2-digit", hour12: false }).formatToParts(new Date());
    var get = function (t) { var f = parts.find(function (x) { return x.type === t; }); return f ? f.value : ""; };
    var wd = get("weekday"), hh = (+get("hour")) % 24, mm = +get("minute");
    var weekday = wd !== "Sat" && wd !== "Sun";
    var mins = hh * 60 + mm;
    return { open: weekday && mins >= 570 && mins < 960, weekday: weekday, mins: mins };   // 9:30–16:00 ET
  }
  function nextUsOpenLabel() {
    var now = new Date(new Date().toLocaleString("en-US", { timeZone: "America/New_York" }));
    var d = new Date(now); d.setHours(9, 30, 0, 0);
    while (d <= now || d.getDay() === 0 || d.getDay() === 6) { d.setDate(d.getDate() + 1); d.setHours(9, 30, 0, 0); }
    var days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"], mons = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    return days[d.getDay()] + " " + mons[d.getMonth()] + " " + d.getDate() + ", 9:30 AM ET";
  }
  // isWeekend pilota SOLO l'overlay a tutto schermo MERCATI CHIUSI (evento "grosso");
  // la chiusura feriale di sera usa invece il segno arancione dentro la vista LIVE.
  var isWeekend = (!usMarketState().weekday) || forceWeekend;

  /* --- viste: edition (editoriale) / live (indici + notizie) --- */
  function setView(v) {
    document.body.setAttribute("data-view", v);
    try { localStorage.setItem("view", v); } catch (e) {}
    document.querySelectorAll(".nav-link[data-go]").forEach(function (b) { b.classList.toggle("active", b.dataset.go === v); });
    if (v === "live" && isWeekend) openMcFull();
  }
  // Vista d'ingresso: a mercati APERTI si apre su LIVE (il dato corrente), a mercati
  // CHIUSI sull'edizione (il resoconto della seduta). La nav resta libera di passare
  // all'altra vista, e la scelta manuale vale per la sessione.
  var initialView = forceShot ? "edition" : (usMarketState().open ? "live" : "edition");
  document.body.setAttribute("data-view", initialView);

  function scrollToEl(sel) { var el = typeof sel === "string" ? document.querySelector(sel) : sel; if (!el) return false; var y = el.getBoundingClientRect().top + window.pageYOffset - headerH() - 14; window.scrollTo({ top: y < 0 ? 0 : y, behavior: "smooth" }); return true; }
  function goLive() { setView("live"); if (!isWeekend) scrollToEl("#liveStrip") || scrollToEl(".only-live"); }
  function goEdition() { closeMcFull(); setView("edition"); scrollToEl(".edition") || scrollToEl("#editionsContent"); }
  // Terza vista. closeMcFull() come per l'edizione: se l'overlay del fine
  // settimana e' aperto va chiuso, altrimenti coprirebbe la pagina appena aperta.
  function goDayByDay() { closeMcFull(); setView("daybyday"); scrollToEl("#dayByDay"); }
  function openArchive() { closeMcFull(); setView("edition"); var t = document.getElementById("archiveToggle"); if (t && !document.querySelector(".archive-item")) { t.click(); setTimeout(function () { var n = document.getElementById("archiveToggle"); scrollToEl(n ? n.closest(".section-head") : "#editionsContent"); }, 90); } else { var n2 = document.getElementById("archiveToggle"); scrollToEl(n2 ? n2.closest(".section-head") : "#editionsContent"); } }

  document.querySelectorAll(".nav-link[data-go]").forEach(function (b) { b.addEventListener("click", function () { var g = b.dataset.go; if (g === "live") goLive(); else if (g === "edition") goEdition(); else if (g === "archive") openArchive(); else if (g === "daybyday") goDayByDay(); }); });
  var gl = document.getElementById("goLiveBtn"); if (gl) gl.addEventListener("click", goLive);
  var ge = document.getElementById("goEditionBtn"); if (ge) ge.addEventListener("click", goEdition);
  document.querySelectorAll(".nav-link[data-go]").forEach(function (b) { b.classList.toggle("active", b.dataset.go === initialView); });

  /* --- banner weekend nell'hero --- */
  (function heroBanner() { var box = document.getElementById("marketClosed"); if (!box || !isWeekend) return;
    box.innerHTML = '<div class="mc-title"><span class="dot"></span>Markets closed</div><div class="mc-body">Wall Street is shut for the weekend. Tap <strong>LIVE</strong> for the countdown to the next opening bell; the edition below covers the last close.</div>'; box.hidden = false; })();

  /* --- overlay MERCATI CHIUSI + countdown --- */
  var EXCH = [
    { name: "Nasdaq-100", tz: "America/New_York", h: 9, m: 30 },
    { name: "S&P 500", tz: "America/New_York", h: 9, m: 30 },
    { name: "Dow Jones", tz: "America/New_York", h: 9, m: 30 },
    { name: "FTSE MIB", tz: "Europe/Rome", h: 9, m: 0 }
  ];
  function msToOpen(tz, h, m) { var now = new Date(new Date().toLocaleString("en-US", { timeZone: tz })); var d = new Date(now); d.setHours(h, m, 0, 0); while (d <= now || d.getDay() === 0 || d.getDay() === 6) { d.setDate(d.getDate() + 1); d.setHours(h, m, 0, 0); } return d - now; }
  function fmtDur(ms) { var s = Math.max(0, Math.floor(ms / 1000)); var d = Math.floor(s / 86400); s -= d * 86400; var hh = Math.floor(s / 3600); s -= hh * 3600; var mm = Math.floor(s / 60); var ss = s - mm * 60; var p = function (n) { return (n < 10 ? "0" : "") + n; }; return (d > 0 ? d + "d " : "") + p(hh) + ":" + p(mm) + ":" + p(ss); }
  var mcFull = document.getElementById("mcFull"), mcGrid = document.getElementById("mcGrid"), mcTimer = null;
  function renderMc() { if (!mcGrid) return; mcGrid.innerHTML = EXCH.map(function (e) { return '<div class="mc-ex"><div class="ex-name">' + e.name + '</div><div class="ex-time" data-tz="' + e.tz + '" data-h="' + e.h + '" data-m="' + e.m + '">--:--:--</div><div class="ex-sub">to open</div></div>'; }).join(""); tickMc(); }
  function tickMc() { if (!mcGrid) return; mcGrid.querySelectorAll(".ex-time").forEach(function (el) { el.textContent = fmtDur(msToOpen(el.dataset.tz, +el.dataset.h, +el.dataset.m)); }); }
  function openMcFull() { if (!mcFull) return; renderMc(); mcFull.classList.add("open"); if (mcTimer) clearInterval(mcTimer); mcTimer = setInterval(tickMc, 1000); }
  function closeMcFull() { if (!mcFull) return; mcFull.classList.remove("open"); if (mcTimer) { clearInterval(mcTimer); mcTimer = null; } }
  var mcClose = document.getElementById("mcCloseBtn"); if (mcClose) mcClose.addEventListener("click", function () { closeMcFull(); goEdition(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") closeMcFull(); });

  /* --- Area abbonati: il cancello di Maxoquantic. ----------------------------

     COSA PROTEGGE, E COSA NO. Questa pagina e' statica su GitHub Pages: viene
     servita identica a chiunque, e nessun controllo scritto qui dentro puo'
     impedire niente, perche' gira sul computer del lettore e il lettore lo puo'
     cambiare. Quello che protegge davvero il prodotto e' che i punteggi NON
     SONO IN QUESTA PAGINA: arrivano da una richiesta autenticata al Worker, che
     risponde solo a chi risulta pagante nel momento in cui chiede. Il codice qui
     sotto e' l'interfaccia di quel cancello, non il cancello.

     NIENTE COOKIE. Il sito sta su maxodave.github.io e il Worker su un altro
     dominio: per Safari un cookie del Worker e' di terze parti e viene buttato.
     Un accesso a cookie funzionerebbe su Chrome e si romperebbe su iPhone, cioe'
     proprio dove la gente legge. Quindi token in localStorage, spedito
     nell'header Authorization.

     Non passa da setView() ne' tocca body[data-view]: apre e chiude solo se
     stesso, quindi la vista sotto (LIVE o edizione) resta dov'era. --- */
  var subsFull = document.getElementById("subsFull");
  var subsBody = document.getElementById("subsBody");

  /* L'indirizzo del Worker non e' un segreto, e va bene che si veda: cio' che
     protegge l'area non e' l'indirizzo, e' la firma del token. */
  var CASSA_VERA = "https://abbonamenti.pim-daverio.workers.dev";

  /* Aggancio per le prove in locale, e solo per quelle. Il Worker vero accetta
     richieste unicamente da maxodave.github.io — giustamente — quindi una copia
     del sito aperta su 127.0.0.1 non potrebbe parlarci e si vedrebbero solo
     schermate d'errore. L'alternativa sarebbe allargare l'origine consentita
     del Worker per il tempo di una prova: un buco che resta aperto il giorno in
     cui ci si dimentica di richiuderlo. Meglio questa riga, che sul sito
     pubblico non puo' fare assolutamente niente: fuori da localhost il valore
     non viene nemmeno letto. */
  var CASSA = CASSA_VERA;
  if (location.hostname === "127.0.0.1" || location.hostname === "localhost") {
    // ?cassa=... la imposta una volta e resta: cosi' la copia di prova si apre
    // con un indirizzo solo, senza passare dalla console del browser.
    var q = new URLSearchParams(location.search).get("cassa");
    try {
      if (q) localStorage.setItem("maxoquantic.cassa", q);
      CASSA = localStorage.getItem("maxoquantic.cassa") || CASSA_VERA;
    } catch (e) {}
  }
  var CHIAVE_ACCESSO = "maxoquantic.accesso";

  function leggiToken() { try { return localStorage.getItem(CHIAVE_ACCESSO) || ""; } catch (e) { return ""; } }
  function salvaToken(t) { try { localStorage.setItem(CHIAVE_ACCESSO, t); } catch (e) {} }
  function scordaToken() { try { localStorage.removeItem(CHIAVE_ACCESSO); } catch (e) {} }

  function titoloArea(nome) {
    var t = document.getElementById("subsFullTitle");
    if (t) t.textContent = nome.toUpperCase();
  }
  function scrivi(html) { if (subsBody) subsBody.innerHTML = html; }
  function messaggio(testo, classe) {
    var m = document.getElementById("subsMsg");
    if (m) { m.textContent = testo; m.className = "subs-msg " + (classe || ""); }
  }

  function chiediAllaCassa(percorso, opzioni) {
    var o = opzioni || {};
    var t = leggiToken();
    o.headers = o.headers || {};
    if (t) o.headers.Authorization = "Bearer " + t;
    return fetch(CASSA + percorso, o).then(function (r) {
      return r.json().then(function (d) { d.__http = r.status; return d; },
                           function () { return { __http: r.status }; });
    });
  }

  function openSubsFull() {
    if (!subsFull) return;
    closeMcFull();
    /* La vetrina va disegnata PRIMA di aggiungere .open: il primo fotogramma
       visibile deve gia' avere i tre piani, senza "Checking…" ne' "Loading…". */
    if (!leggiToken()) {
      if (!vetrinaGiaPronta()) mostraVetrina();
      else {
        collegaVetrina();
        caricaPiani();
      }
    } else {
      verificaAccesso();
    }
    subsFull.classList.add("open");
  }
  function closeSubsFull() {
    chiudiOffline();
    if (subsFull) subsFull.classList.remove("open");
  }

  /* Si richiede lo stato A OGNI APERTURA, non una volta per sessione. Il token
     dura trenta giorni: fidarsi solo di lui vorrebbe dire che una disdetta ha
     effetto fra trenta giorni invece che subito. Costa una richiesta e vale la
     differenza fra un abbonamento e un lasciapassare. Senza token non c'e'
     niente da chiedere: la vetrina e' gia' nel markup. */
  function verificaAccesso() {
    if (!leggiToken()) return mostraVetrina();
    scrivi('<div class="subs-note">Checking your access&hellip;</div>');
    chiediAllaCassa("/stato").then(function (r) {
      if (r && r.attivo) return mostraStrumento(r);
      scordaToken();
      mostraVetrina("Your access is not active any more. Pick a plan to come back in.");
    }).catch(function () {
      scrivi('<div class="subs-note">Cannot reach the subscription service right now. ' +
             'Your access is not lost &mdash; try again in a moment.</div>');
    });
  }

  /* --- la vetrina: i tre piani ------------------------------------------- */
  /* Listino pubblico, allineato a /piani. Serve al primo disegno: il Worker
     resta la fonte viva e, se un importo cambia, aggiorna solo il testo. */
  var PIANI_RISERVA = [
    { piano: "settimana", etichetta: "Weekly", intervallo: "week", importo: 1900, valuta: "eur" },
    { piano: "mese", etichetta: "Monthly", intervallo: "month", importo: 3900, valuta: "eur" },
    { piano: "anno", etichetta: "Yearly", intervallo: "year", importo: 36900, valuta: "eur" }
  ];
  var pianiCorrenti = PIANI_RISERVA;
  var pianiRichiesta = null;

  function htmlPiano(p) {
    var prezzo = (p.importo == null) ? "—" : prezzoLeggibile(p.importo, p.valuta);
    return '<button type="button" class="piano" data-piano="' + esc(p.piano) + '">' +
      '<div class="p-nome">' + esc(p.etichetta || p.piano) + '</div>' +
      '<div class="p-prezzo">' + esc(prezzo) + '</div>' +
      '<div class="p-cadenza">' + esc(cadenza(p.intervallo)) + '</div>' +
      '<span class="btn ghost">Choose</span>' +
      '</button>';
  }

  function htmlPiani(piani) {
    var lista = (piani && piani.length) ? piani : PIANI_RISERVA;
    return lista.map(htmlPiano).join("");
  }

  function vetrinaGiaPronta() {
    return !!(document.getElementById("piani") && document.getElementById("giaAbbonato"));
  }

  function collegaVetrina() {
    var g = document.getElementById("giaAbbonato");
    if (g) g.onclick = mostraAccesso;
  }

  function caricaPiani() {
    if (pianiRichiesta) return pianiRichiesta;
    pianiRichiesta = fetch(CASSA + "/piani").then(function (r) {
      return r.json();
    }).then(function (d) {
      var lista = (d && d.piani) || [];
      if (lista.length) {
        pianiCorrenti = lista;
        aggiornaPianiSeCambiati(lista);
      }
      return pianiCorrenti;
    }).catch(function () {
      /* Origine non consentita (anteprima locale) o rete assente: restano
         i prezzi gia' disegnati. Un secondo tentativo al prossimo clic
         non serve: la vetrina e' gia' completa. */
      return pianiCorrenti;
    });
    return pianiRichiesta;
  }

  function aggiornaPianiSeCambiati(piani) {
    var box = document.getElementById("piani");
    if (!box) return;
    var lista = (piani && piani.length) ? piani : PIANI_RISERVA;
    var cards = box.querySelectorAll(".piano");
    if (cards.length !== lista.length) {
      box.innerHTML = htmlPiani(lista);
      return;
    }
    for (var i = 0; i < lista.length; i++) {
      var p = lista[i];
      var card = cards[i];
      if (card.getAttribute("data-piano") !== String(p.piano)) {
        box.innerHTML = htmlPiani(lista);
        return;
      }
      var prezzo = (p.importo == null) ? "—" : prezzoLeggibile(p.importo, p.valuta);
      var nome = card.querySelector(".p-nome");
      var prezzoEl = card.querySelector(".p-prezzo");
      var cadenzaEl = card.querySelector(".p-cadenza");
      var etichetta = String(p.etichetta || p.piano);
      var cad = cadenza(p.intervallo);
      if (nome && nome.textContent !== etichetta) nome.textContent = etichetta;
      if (prezzoEl && prezzoEl.textContent !== prezzo) prezzoEl.textContent = prezzo;
      if (cadenzaEl && cadenzaEl.textContent !== cad) cadenzaEl.textContent = cad;
    }
  }

  function mostraVetrina(avviso) {
    titoloArea("Maxoquantic");
    scrivi(
      '<div class="subs-note">Daily fundamental scores for the 150 most traded U.S. stocks, ' +
        'rebuilt after every close. Choose how long you want in.</div>' +
      '<div class="piani" id="piani">' + htmlPiani(pianiCorrenti) + '</div>' +
      '<div class="subs-riga">' +
        '<button type="button" class="subs-link" id="giaAbbonato">Already a subscriber? Sign in</button>' +
      '</div>' +
      '<div class="subs-msg" id="subsMsg"></div>'
    );
    collegaVetrina();
    if (avviso) messaggio(avviso, "");
    caricaPiani();
  }

  function prezzoLeggibile(centesimi, valuta) {
    var v = Number(centesimi);
    if (!isFinite(v)) return "—";
    try {
      return new Intl.NumberFormat("en-US", { style: "currency", currency: String(valuta || "eur").toUpperCase(),
        minimumFractionDigits: 0, maximumFractionDigits: 0 }).format(v / 100);
    } catch (e) { return (v / 100) + " " + String(valuta || "").toUpperCase(); }
  }
  function cadenza(i) {
    return i === "week" ? "every week" : i === "month" ? "every month" : i === "year" ? "every year" : "";
  }

  /* Il checkout Stripe e' spento: un clic su un piano apre lo schermo Offline
     (Coming soon... in 2027) e non manda nessuno sulla pagina di pagamento. */
  var mqOffline = document.getElementById("mqOffline");
  var mqOfflineCanvas = document.getElementById("mqOfflineCanvas");
  var mqOfflineRaf = 0;
  var mqOfflineTickers = null;
  var MQ_TICKER_FALLBACK = [
    { s: "MRK", up: false }, { s: "TJX", up: true }, { s: "SMCI", up: true },
    { s: "HPE", up: true }, { s: "NKE", up: false }, { s: "VIK", up: true },
    { s: "TXN", up: true }, { s: "GOOGL", up: true }, { s: "APH", up: true },
    { s: "MSFT", up: true }, { s: "MDLZ", up: true }, { s: "COIN", up: true },
    { s: "ANET", up: true }, { s: "AMZN", up: true }, { s: "AAPL", up: true },
    { s: "NVDA", up: true }, { s: "META", up: true }, { s: "TSLA", up: false },
    { s: "NFLX", up: true }, { s: "AMD", up: false }, { s: "AVGO", up: true },
    { s: "CRM", up: false }, { s: "ORCL", up: true }, { s: "ADBE", up: true },
    { s: "INTC", up: false }, { s: "QCOM", up: true }, { s: "COST", up: true },
    { s: "PEP", up: true }, { s: "KO", up: true }, { s: "JPM", up: true },
    { s: "V", up: true }, { s: "MA", up: true }, { s: "UNH", up: false },
    { s: "XOM", up: true }, { s: "CVX", up: false }, { s: "BA", up: false },
    { s: "DIS", up: true }, { s: "NKE", up: false }, { s: "WMT", up: true },
    { s: "PG", up: true }, { s: "HD", up: true }, { s: "CAT", up: true }
  ];

  function tickerDaLive(d) {
    var out = [];
    var movers = (d && d.movers) || {};
    (movers.gainers || []).forEach(function (m) {
      if (m && m.symbol) out.push({ s: String(m.symbol).toUpperCase(), up: true });
    });
    (movers.losers || []).forEach(function (m) {
      if (m && m.symbol) out.push({ s: String(m.symbol).toUpperCase(), up: false });
    });
    return out;
  }

  function caricaTickerOffline() {
    if (mqOfflineTickers && mqOfflineTickers.length) return Promise.resolve(mqOfflineTickers);
    return fetch("live.json?t=" + Date.now(), { cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (d) {
        var live = tickerDaLive(d);
        mqOfflineTickers = live.length >= 8 ? live.concat(MQ_TICKER_FALLBACK) : MQ_TICKER_FALLBACK;
        return mqOfflineTickers;
      })
      .catch(function () {
        mqOfflineTickers = MQ_TICKER_FALLBACK;
        return mqOfflineTickers;
      });
  }

  function disegnaAnelliOffline(ctx, w, h, dpr, t, tickers) {
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    ctx.fillStyle = "#000";
    ctx.fillRect(0, 0, w, h);
    var cx = w / 2, cy = h / 2;
    var maxR = Math.hypot(w, h) * 0.58;
    var rings = Math.max(11, Math.round(Math.min(w, h) / 38));
    var lista = tickers && tickers.length ? tickers : MQ_TICKER_FALLBACK;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    for (var i = 0; i < rings; i++) {
      var r = 52 + i * ((maxR - 52) / Math.max(1, rings - 1));
      var fs = Math.max(8, Math.min(22, r * 0.048));
      var n = Math.max(7, Math.round((Math.PI * 2 * r) / (fs * 3.6)));
      var dir = (i % 2) ? 1 : -1;
      var rot = t * dir * (0.07 + i * 0.0035) + i * 0.37;
      var innerFade = Math.min(1, Math.max(0, (r - 46) / 70));
      var outerFade = r > maxR * 0.9 ? 0.42 : 1;
      ctx.font = "700 " + fs.toFixed(1) + "px ui-monospace, SFMono-Regular, Menlo, Consolas, monospace";
      for (var j = 0; j < n; j++) {
        var a = rot + j * (Math.PI * 2 / n);
        var item = lista[(i * 5 + j) % lista.length];
        var x = cx + Math.cos(a) * r;
        var y = cy + Math.sin(a) * r;
        ctx.save();
        ctx.translate(x, y);
        ctx.rotate(a + Math.PI / 2);
        ctx.globalAlpha = innerFade * outerFade * (0.38 + 0.62 * ((i + 1) / rings));
        ctx.fillStyle = item.up ? "#3ddc84" : "#ff4d55";
        ctx.fillText(item.s, 0, 0);
        ctx.restore();
      }
    }
    var hole = Math.min(w, h) * 0.26;
    var g = ctx.createRadialGradient(cx, cy, hole * 0.15, cx, cy, hole * 1.35);
    g.addColorStop(0, "rgba(0,0,0,.96)");
    g.addColorStop(0.55, "rgba(0,0,0,.72)");
    g.addColorStop(1, "rgba(0,0,0,0)");
    ctx.globalAlpha = 1;
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
  }

  function avviaAnelliOffline() {
    if (!mqOfflineCanvas) return;
    var ctx = mqOfflineCanvas.getContext("2d");
    if (!ctx) return;
    var still = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    var start = performance.now();
    function frame(now) {
      if (!mqOffline || !mqOffline.classList.contains("open")) return;
      var w = mqOffline.clientWidth || window.innerWidth;
      var h = mqOffline.clientHeight || window.innerHeight;
      var dpr = Math.min(window.devicePixelRatio || 1, 2);
      var W = Math.round(w * dpr), H = Math.round(h * dpr);
      if (mqOfflineCanvas.width !== W) mqOfflineCanvas.width = W;
      if (mqOfflineCanvas.height !== H) mqOfflineCanvas.height = H;
      disegnaAnelliOffline(ctx, w, h, dpr, still ? 0 : (now - start) / 1000, mqOfflineTickers);
      if (!still) mqOfflineRaf = requestAnimationFrame(frame);
    }
    cancelAnimationFrame(mqOfflineRaf);
    mqOfflineRaf = requestAnimationFrame(frame);
  }

  function mostraOffline() {
    if (!mqOffline) return;
    mqOffline.hidden = false;
    mqOffline.classList.add("open");
    caricaTickerOffline().then(function () { avviaAnelliOffline(); });
    avviaAnelliOffline();
    var back = document.getElementById("mqOfflineBack");
    if (back) back.focus();
  }

  function chiudiOffline() {
    if (!mqOffline) return;
    mqOffline.classList.remove("open");
    mqOffline.hidden = true;
    if (mqOfflineRaf) { cancelAnimationFrame(mqOfflineRaf); mqOfflineRaf = 0; }
  }

  /* --- rientrare da un altro dispositivo ---------------------------------- */
  function mostraAccesso() {
    scrivi(
      '<div class="subs-note">Enter the email you paid with. We send a link that signs you in &mdash; ' +
        'there is no password to remember, and none to lose.</div>' +
      '<form class="subs-form" id="formAccesso" novalidate>' +
        '<input type="email" id="emailAccesso" placeholder="you@example.com" autocomplete="email" required>' +
        '<button class="btn ghost" type="submit">Send the link</button>' +
      '</form>' +
      '<div class="subs-riga"><button type="button" class="subs-link" id="tornaPiani">Back to the plans</button></div>' +
      '<div class="subs-msg" id="subsMsg"></div>'
    );
    document.getElementById("tornaPiani").addEventListener("click", function () { mostraVetrina(); });
    document.getElementById("formAccesso").addEventListener("submit", function (e) {
      e.preventDefault();
      var email = (document.getElementById("emailAccesso").value || "").trim();
      if (!email) return messaggio("Enter your email address.", "ko");
      messaggio("Sending…", "");
      fetch(CASSA + "/accesso", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: email }),
      }).then(function (r) { return r.json().then(function (d) { d.__http = r.status; return d; }); })
        .then(function (d) {
          if (d.__http === 200) {
            /* La risposta e' identica che l'indirizzo esista o no: dire "questo
               indirizzo non risulta" trasformerebbe questo campo in un modo per
               scoprire chi e' abbonato provando indirizzi a caso. */
            return messaggio("If that address has an active subscription, the link is on its way.", "ok");
          }
          if (d.__http === 503) {
            /* Meglio dirlo che fingere: se l'invio non e' configurato, una
               rassicurazione falsa lascerebbe qualcuno ad aspettare un'email
               che non partira' mai. */
            return messaggio("Email sign-in is not switched on yet. Use the browser you paid with, or write to us.", "ko");
          }
          messaggio("Something went wrong. Please try again.", "ko");
        }).catch(function () { messaggio("Cannot reach the service right now.", "ko"); });
    });
  }

  /* --- l'accesso del proprietario ----------------------------------------- */
  /* Chi possiede il sito entra senza pagare se stesso, da qualunque dispositivo,
     con la chiave che sta solo nel Worker (segreto CHIAVE_PROPRIETARIO) e nel
     suo gestore di password. Il campo non compare da nessuna parte: si apre
     solo con l'indirizzo che finisce in #proprietario, e il frammento non
     arriva mai al server. Nasconderlo non e' la protezione — quella e' la
     lunghezza della chiave, verificata dal Worker — ma evita di mettere sotto
     gli occhi di tutti una porta che riguarda una persona sola. */
  function mostraProprietario() {
    scrivi(
      '<div class="subs-note">Owner access.</div>' +
      '<form class="subs-form" id="formProprietario" novalidate>' +
        '<input type="text" name="username" value="proprietario" autocomplete="username" hidden>' +
        '<input type="password" id="chiaveProprietario" placeholder="Owner key" autocomplete="current-password" required>' +
        '<button class="btn ghost" type="submit">Enter</button>' +
      '</form>' +
      '<div class="subs-riga"><button type="button" class="subs-link" id="tornaPiani">Back to the plans</button></div>' +
      '<div class="subs-msg" id="subsMsg"></div>'
    );
    document.getElementById("tornaPiani").addEventListener("click", function () { mostraVetrina(); });
    document.getElementById("formProprietario").addEventListener("submit", function (e) {
      e.preventDefault();
      var chiave = document.getElementById("chiaveProprietario").value || "";
      if (!chiave) return messaggio("Enter the key.", "ko");
      messaggio("Checking…", "");
      fetch(CASSA + "/proprietario", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ chiave: chiave }),
      }).then(function (r) { return r.json().then(function (d) { d.__http = r.status; return d; }); })
        .then(function (d) {
          if (d.__http === 200 && d.t) { salvaToken(d.t); return verificaAccesso(); }
          if (d.__http === 503) return messaggio("Owner access is not switched on in the Worker yet.", "ko");
          messaggio("Wrong key.", "ko");
        }).catch(function () { messaggio("Cannot reach the service right now.", "ko"); });
    });
  }

  /* --- lo strumento, per chi e' dentro ------------------------------------ */
  function mostraStrumento(stato) {
    scrivi(
      '<div class="mq-barra">' +
        '<div class="mq-chi">Signed in as <b>' + esc(stato.email || "") + '</b>' +
          (stato.scade ? ' &middot; access until ' + esc(giornoLeggibile(stato.scade)) : '') + '</div>' +
        '<button type="button" class="subs-link" id="esciAbbonato">Sign out</button>' +
      '</div>' +
      /* Lo strumento sta in un TELAIO, non incollato dentro questa pagina, ed e'
         una scelta ragionata. screener.html e' una pagina completa con un suo
         foglio di stile di centinaia di regole: fonderla qui vorrebbe dire far
         convivere due sistemi grafici nello stesso documento — due definizioni
         di .card, di .btn, di body — e poi rifare quella conciliazione a ogni
         modifica dello strumento, che e' ancora in lavorazione. Nel telaio resta
         esattamente com'e' e continua a essere sviluppata per conto suo.

         Stessa origine del sito, quindi il gettone se lo legge da sola: non
         glielo passiamo per indirizzo (finirebbe in cronologia) ne' per
         messaggio (codice in piu' per niente). */
      '<div class="mq-scelta" role="tablist" aria-label="Subscriber tools">' +
        STRUMENTI.map(function (s, i) {
          return '<button type="button" role="tab" id="mqTab' + i + '" data-strumento="' + i + '" aria-controls="mqTelai" aria-selected="false">' + s.nome + '</button>';
        }).join("") +
        '<a class="subs-link" id="mqIntero" target="_blank" rel="noopener">Open full screen</a>' +
      '</div>' +
      '<div id="mqTelai"></div>'
    );
    document.getElementById("esciAbbonato").addEventListener("click", esciDaAbbonato);
    document.querySelector(".mq-scelta").addEventListener("click", function (e) {
      var b = e.target.closest("button[data-strumento]");
      if (b) apriStrumento(Number(b.getAttribute("data-strumento")));
    });
    var ultimo = 0;
    try { ultimo = Number(localStorage.getItem("abbonati.strumento")) || 0; } catch (e) {}
    apriStrumento(STRUMENTI[ultimo] ? ultimo : 0);
  }

  /* Gli strumenti dell'area abbonati. Per aggiungerne uno: una riga qui, la sua
     pagina accanto a index.html, e la riga che ce la copia nei DUE script
     ("Pubblica sito.command" e update_all.sh). */
  var STRUMENTI = [
    { nome: "Maxoquantic", pagina: "maxoquantic.html", titolo: "Maxoquantic Scoring" },
    { nome: "Watchlist Review", pagina: "watchlist.html", titolo: "Watchlist Review" }
  ];

  /* Ogni strumento si carica la prima volta che lo si apre, poi resta montato:
     passando dall'uno all'altro si ritrova dove lo si era lasciato. */
  function apriStrumento(n) {
    var telai = document.getElementById("mqTelai"), scelto = STRUMENTI[n];
    if (!telai || !scelto) return;
    var telaio = document.getElementById("mqTelaio" + n);
    if (!telaio) {
      telaio = document.createElement("iframe");
      telaio.className = "mq-telaio";
      telaio.id = "mqTelaio" + n;
      telaio.title = scelto.titolo;
      telaio.src = scelto.pagina;
      telai.appendChild(telaio);
    }
    Array.prototype.forEach.call(telai.children, function (t) { t.hidden = t !== telaio; });
    document.querySelectorAll(".mq-scelta [data-strumento]").forEach(function (b) {
      b.setAttribute("aria-selected", String(Number(b.getAttribute("data-strumento")) === n));
    });
    document.getElementById("mqIntero").href = scelto.pagina;
    titoloArea(scelto.nome);
    try { localStorage.setItem("abbonati.strumento", String(n)); } catch (e) {}
  }

  /* Uscire deve voler dire uscire. Si butta il gettone E si smontano i telai:
     mostraVetrina() riscrive il corpo del pannello, quindi gli iframe spariscono
     dal documento con dentro tutto cio' che avevano scaricato. Lasciarli a video
     dopo il logout, su un portatile condiviso, vanificherebbe il cancello. */
  function esciDaAbbonato() {
    scordaToken();
    mostraVetrina("Signed out. The tool is no longer loaded on this device.");
  }

  function giornoLeggibile(epoch) {
    var d = new Date(Number(epoch) * 1000);
    return isFinite(d.getTime()) ? d.toISOString().slice(0, 10) : "";
  }

  /* --- il ritorno dal pagamento ------------------------------------------- */
  /* Stripe rimanda qui con "#accesso=ok&t=...". Il token viaggia nel FRAMMENTO
     e non nella query: il frammento non viene spedito al server, quindi non
     finisce nei log di GitHub Pages ne' nei Referer verso terzi. Appena letto
     lo togliamo dalla barra degli indirizzi, cosi' non resta in cronologia. */
  (function raccogliRitorno() {
    var h = location.hash || "";
    if (h === "#proprietario") {
      history.replaceState(null, "", location.pathname + location.search);
      if (!subsFull) return;
      closeMcFull();
      subsFull.classList.add("open");
      /* Gia' dentro? Allora lo strumento, non il campo della chiave. */
      if (leggiToken()) return verificaAccesso();
      return mostraProprietario();
    }
    if (h.indexOf("accesso=") < 0) return;
    var p = new URLSearchParams(h.slice(1));
    var esito = p.get("accesso"), t = p.get("t");
    if (esito === "ok" && t) salvaToken(t);
    history.replaceState(null, "", location.pathname + location.search);
    if (esito === "ok" && t) openSubsFull();
    else if (esito) {
      openSubsFull();
      setTimeout(function () {
        messaggio(esito === "scaduto"
          ? "That sign-in link had already been used, or it expired."
          : "Something went wrong with the payment. You have not been charged twice — check your email for a receipt.", "ko");
      }, 400);
    }
  })();

  var subsBtn = document.getElementById("subsOnlyBtn");
  if (subsBtn) subsBtn.addEventListener("click", openSubsFull);
  var subsCloseBtn = document.getElementById("subsCloseBtn");
  if (subsCloseBtn) subsCloseBtn.addEventListener("click", function () { closeSubsFull(); goEdition(); });
  /* Un listener sul corpo dell'overlay, non sui bottoni: la vetrina puo'
     essere quella gia' nel markup oppure ricostruita da mostraVetrina. */
  if (subsBody) {
    subsBody.addEventListener("click", function (e) {
      var b = e.target.closest("[data-piano]");
      if (b) mostraOffline();
    });
  }
  if (leggiToken()) {
    scrivi('<div class="subs-note">Checking your access&hellip;</div>');
  } else {
    collegaVetrina();
  }
  caricaPiani();
  var mqOfflineBack = document.getElementById("mqOfflineBack");
  if (mqOfflineBack) mqOfflineBack.addEventListener("click", chiudiOffline);
  document.addEventListener("keydown", function (e) {
    if (e.key !== "Escape") return;
    if (mqOffline && mqOffline.classList.contains("open")) { chiudiOffline(); return; }
    closeSubsFull();
  });
  // Passando a un'altra sezione dalla nav l'overlay si chiude da se'. E' un listener
  // AGGIUNTIVO sugli stessi pulsanti, non una modifica a goLive/goEdition/openArchive:
  // quelle funzioni restano intatte.
  document.querySelectorAll(".nav-link[data-go]").forEach(function (b) {
    b.addEventListener("click", closeSubsFull);
  });

  /* --- striscia LIVE: segno stato mercato (verde aperto / arancione chiuso) +
         livelli indici (poll di live.json, stessa origine). Lo stato lo calcola il
         browser in ora di New York, cosi' e' esatto anche fra un aggiornamento e
         l'altro di live.json, e la scritta CLOSED compare come nel weekend. --- */
  (function live() {
    var strip = document.getElementById("liveStrip"); if (!strip) return;
    var latest = null;
    /* Il segno di stato NON deve dire "live" quando i dati sono vecchi. Era il
       difetto piu' sgradevole del 3 settembre 2026: la borsa era aperta, il segno
       verde diceva "U.S. markets open · live" — vero, perche' lo stato del mercato
       lo calcola il browser e il mercato ERA aperto — mentre i numeri sotto erano
       la chiusura del giorno prima, perche' il job di GitHub non era ancora
       partito. L'eta' dei dati c'era, ma una riga sotto e in corpo piccolo: chi
       guarda legge il bollino verde e si fida. Ora, a mercati aperti e dati fermi
       da oltre venti minuti, e' il bollino stesso a cambiare colore e parole. */
    function statusHtml(stale) {
      var s = usMarketState();
      var closed = !s.open || forceClosed || forceWeekend;
      if (!closed) {
        if (stale) return '<div class="live-status stale"><span class="ls-dot"></span>U.S. markets open &middot; quotes catching up</div>';
        return '<div class="live-status open"><span class="ls-dot"></span>U.S. markets open &middot; live</div>';
      }
      var why = (!s.weekday || forceWeekend) ? "closed for the weekend" : "closed &middot; showing the last close";
      return '<div class="live-status closed"><span class="ls-dot"></span>U.S. markets ' + why + ' &middot; reopens ' + nextUsOpenLabel() + '</div>';
    }
    // Eta' dei dati in minuti, o null se non si sa. La si mostra accanto all'ora:
    // meglio "updated 14:32 · 8 min ago" che un orario nudo, che a colpo d'occhio
    // non dice se la pagina e' viva o ferma da ieri.
    function ageMin(d) {
      if (!d || !d.updated) return null;
      var t = Date.parse(d.updated);
      if (!isFinite(t)) return null;
      return Math.max(0, Math.round((Date.now() - t) / 60000));
    }
    function paint() {
      var d = latest, items = (d && d.indices) || [];
      var when = ""; try { if (d && d.updated) when = new Date(d.updated).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }); } catch (e) {}
      var a = ageMin(d), open = usMarketState().open;
      // "STALE" solo a mercati aperti: a borsa chiusa un file di ore prima e'
      // l'ultima chiusura, cioe' il dato giusto, e non va marchiato come vecchio.
      var stale = open && a !== null && a > 20;
      var age = a === null ? "" : (a < 1 ? " &middot; just now" : " &middot; " + a + " min ago");
      var idx = items.length
        ? '<div class="li-head' + (stale ? ' stale' : '') + '"><span class="live-dot"></span>Index levels' +
            (when ? (' &middot; updated ' + when + age) : '') + (stale ? ' &middot; catching up' : '') + '</div>' +
          items.map(function (i) { var cls = i.pct > 0 ? "up" : (i.pct < 0 ? "down" : "flat"), sign = i.pct > 0 ? "+" : ""; return '<div class="live-idx"><div class="li-name">' + i.label + '</div><div class="li-pct ' + cls + '">' + sign + Number(i.pct).toFixed(2) + '%</div></div>'; }).join("")
        : "";
      strip.innerHTML = statusHtml(stale) + idx;
      strip.hidden = false;
      // Stessa fonte per striscione e lista LIVE: cambiano insieme a ogni refresh.
      renderTicker(latest);
      paintLiveMovers(latest);
    }

    /* --- il poller. Tre difetti risolti qui, tutti responsabili del "la vista
           LIVE si blocca appena apro il sito":

       1) PARAMETRO ANTI-CACHE. Prima era fetch("live.json", {cache:"no-store"}).
          "no-store" salta la cache del BROWSER, non quella della CDN davanti a
          GitHub Pages, che serve i file con Cache-Control: max-age=600. Cioe':
          il job pubblicava dati nuovi e per altri dieci minuti la pagina
          riceveva comunque i vecchi, con l'orario vecchio. Un URL diverso a ogni
          giro (?t=...) e' una chiave di cache diversa, quindi la CDN va a
          prendere l'originale: la latenza percepita scende dai 25 minuti del
          caso peggiore ai ~15 reali del job.

       2) RICARICA AL RISVEGLIO. C'era solo un setInterval. I browser (Safari su
          iPhone in testa) congelano i timer nelle schede in secondo piano e nelle
          pagine messe via: tornando sul sito si vedevano i dati di quando lo si
          era lasciato, per un massimo di cinque minuti, senza che nulla si
          muovesse. Ora si ricarica quando la pagina torna visibile, quando la
          finestra riprende il fuoco e quando la rete torna — con un
          antirimbalzo di 20 secondi, cosi' passare da una scheda all'altra non
          diventa una raffica di richieste.

       3) RITMO ADEGUATO E RIPROVA. A mercati aperti si chiede ogni 90 secondi
          (live.json sono 2,6 KB: e' niente) invece di ogni 5 minuti, cosi' un
          dato nuovo si vede quasi subito; a mercati chiusi ogni 10 minuti, che
          basta. E se una richiesta fallisce si riprova dopo 25 secondi invece di
          aspettare il giro intero. --- */
    var lastTry = 0, MIN_GAP = 20 * 1000;
    function load(force) {
      var now = Date.now();
      if (!force && now - lastTry < MIN_GAP) return;
      lastTry = now;
      fetch("live.json?t=" + now, { cache: "no-store" })
        .then(function (r) { return r.ok ? r.json() : null; })
        .then(function (d) { if (d) latest = d; paint(); })
        .catch(function () { paint(); setTimeout(function () { load(true); }, 25 * 1000); });
    }
    function wanted() { return usMarketState().open ? 90 * 1000 : 10 * 60 * 1000; }
    load(true);
    // Un solo battito al secondo di grana grossa: ridisegna sempre (cosi' l'eta'
    // e il passaggio aperto<->chiuso restano veri) e ricarica quando e' ora.
    setInterval(function () { paint(); if (Date.now() - lastTry >= wanted()) load(true); }, 30 * 1000);
    document.addEventListener("visibilitychange", function () { if (!document.hidden) load(); });
    window.addEventListener("focus", function () { load(); });
    window.addEventListener("online", function () { load(true); });
  })();

  /* Avviso "seduta chiusa": al secondo, per il conto alla rovescia. Il disegno
     avviene solo quando l'HTML cambia, quindi non tocca il DOM inutilmente. */
  paintSessionClosed();
  setInterval(paintSessionClosed, 1000);

  /* --- Subscribe --- */
  var modal = document.getElementById("subModal"), ob = document.getElementById("subscribeBtn"), cb = document.getElementById("subClose"), form = document.getElementById("subForm"), email = document.getElementById("subEmail"), msg = document.getElementById("subMsg");
  function om() { if (modal) { modal.classList.add("open"); setTimeout(function () { email && email.focus(); }, 60); } }
  function cm() { if (modal) modal.classList.remove("open"); }
  if (ob) ob.addEventListener("click", om); if (cb) cb.addEventListener("click", cm);
  if (modal) modal.addEventListener("click", function (e) { if (e.target === modal) cm(); });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") cm(); });
  if (form) form.addEventListener("submit", function (e) { e.preventDefault(); var v = (email.value || "").trim(); if (!/.+@.+\..+/.test(v)) { msg.style.color = "var(--red-5,#f87171)"; msg.textContent = "Please enter a valid email address."; return; }
    window.open("https://maximedaverio.substack.com/subscribe?email=" + encodeURIComponent(v), "_blank", "noopener"); msg.style.color = "var(--green-5,#4ade80)"; msg.textContent = "Opening Substack to confirm — check the new tab."; email.value = ""; });
})();
