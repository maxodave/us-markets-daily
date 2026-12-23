"""Allinea le chiusure giornaliere alla seduta dell'edizione.

Yahoo a volte omette una barra (il 22 dicembre 2026 la riga c'era, ma Open/High/
Low/Close/Volume erano tutti nulli). yfinance la scarta con dropna(): la storia
salta da 21 a 23, e chi legge solo l'ultima barra resta alla seduta precedente
oppure confronta due giorni non consecutivi.

L'edizione non ha questo buco: fetch_data.py ripara con le quotazioni. Day by
day deve usare la STESSA seduta, quindi le serie delle streak si chiudono sulla
seduta dell'edizione, riempiendo i buchi con le chiusure gia' riparate
(data.json / session_closes.json) e, se serve, con le quotazioni.
"""
from __future__ import annotations

import json
import os
from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo

NY_TZ = ZoneInfo("America/New_York")
ROME_TZ = ZoneInfo("Europe/Rome")
SESSION_CLOSES_FILE = "session_closes.json"
DATA_FILE = "data.json"
EDITIONS_DIR = "editions"
KEEP_SESSIONS = 90


def rome_today(now: datetime | None = None) -> str:
    now = now or datetime.now(ROME_TZ)
    if now.tzinfo is None:
        now = now.replace(tzinfo=ROME_TZ)
    return now.astimezone(ROME_TZ).strftime("%Y-%m-%d")


def ny_now(now: datetime | None = None) -> datetime:
    now = now or datetime.now(NY_TZ)
    if now.tzinfo is None:
        now = now.replace(tzinfo=NY_TZ)
    return now.astimezone(NY_TZ)


def session_is_closed(session_date: str, now: datetime | None = None) -> bool:
    """Una seduta USA e' completa solo dopo le 16:00 di New York di quel giorno."""
    try:
        d = datetime.strptime(session_date, "%Y-%m-%d").date()
    except (TypeError, ValueError):
        return False
    current = ny_now(now)
    if d < current.date():
        return True
    if d > current.date():
        return False
    return (current.hour, current.minute) >= (16, 0)


def previous_weekday(date_str: str) -> str:
    d = datetime.strptime(date_str, "%Y-%m-%d").date() - timedelta(days=1)
    while d.weekday() >= 5:
        d -= timedelta(days=1)
    return d.strftime("%Y-%m-%d")


def completed_session_date(quote_date: str | None, history_dates: list[str] | None = None,
                           now: datetime | None = None) -> str | None:
    """Ultima seduta CHIUSA. Se le quotazioni portano gia' la data di oggi ma
    New York non ha ancora suonato la campana, si torna all'ultima seduta
    precedente: alle 8 di Roma Wall Street non ha ancora aperto."""
    current = ny_now(now)
    today = current.strftime("%Y-%m-%d")
    candidate = quote_date
    if candidate and not session_is_closed(candidate, current):
        earlier = [d for d in (history_dates or []) if d < today]
        candidate = max(earlier) if earlier else previous_weekday(today)
    if candidate and not session_is_closed(candidate, current):
        candidate = previous_weekday(candidate)
    return candidate


def load_json(path: str):
    try:
        with open(path, encoding="utf-8") as f:
            return json.load(f)
    except (FileNotFoundError, ValueError, OSError):
        return None


def latest_edition(editions_dir: str = EDITIONS_DIR) -> dict | None:
    try:
        names = sorted(n for n in os.listdir(editions_dir) if n.endswith(".json") and n[:4].isdigit())
    except FileNotFoundError:
        return None
    for name in reversed(names):
        data = load_json(os.path.join(editions_dir, name))
        if isinstance(data, dict) and data.get("session_date"):
            return data
    return None


def target_session(base_dir: str = ".") -> str | None:
    """Seduta che Day by day deve raccontare: quella dell'edizione, non l'ultima
    barra Yahoo. data.json e' la fonte del run in corso; l'edizione e' il
    fallback se si ricalcolano solo le streak."""
    data = load_json(os.path.join(base_dir, DATA_FILE))
    if isinstance(data, dict) and data.get("generated_at"):
        return data["generated_at"]
    edition = latest_edition(os.path.join(base_dir, EDITIONS_DIR))
    if edition:
        return edition.get("session_date")
    universe = load_json(os.path.join(base_dir, "universe.json"))
    if isinstance(universe, dict):
        return universe.get("generated_at")
    return None


def load_session_closes(base_dir: str = ".") -> dict:
    raw = load_json(os.path.join(base_dir, SESSION_CLOSES_FILE))
    if not isinstance(raw, dict):
        return {"sessions": {}}
    sessions = raw.get("sessions")
    if not isinstance(sessions, dict):
        raw["sessions"] = {}
    return raw


def closes_for_session(store: dict, session_date: str) -> dict:
    sessions = store.get("sessions") or {}
    row = sessions.get(session_date) or {}
    return row if isinstance(row, dict) else {}


def write_session_closes(session_date: str, closes: dict, base_dir: str = ".") -> str:
    store = load_session_closes(base_dir)
    sessions = store.setdefault("sessions", {})
    cleaned = {str(k): round(float(v), 4) for k, v in closes.items() if v is not None}
    sessions[session_date] = cleaned
    keep = sorted(sessions)[-KEEP_SESSIONS:]
    store["sessions"] = {d: sessions[d] for d in keep}
    store["updated"] = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    store["session_date"] = session_date
    path = os.path.join(base_dir, SESSION_CLOSES_FILE)
    with open(path, "w", encoding="utf-8") as f:
        json.dump(store, f, ensure_ascii=False, indent=2)
    return path


def data_closes(base_dir: str = ".") -> tuple[str | None, dict]:
    data = load_json(os.path.join(base_dir, DATA_FILE))
    if not isinstance(data, dict):
        return None, {}
    out = {}
    for row in data.get("companies") or []:
        if row.get("last_close") is None:
            continue
        if row.get("symbol"):
            out[row["symbol"]] = float(row["last_close"])
        if row.get("yf_symbol"):
            out[row["yf_symbol"]] = float(row["last_close"])
    return data.get("generated_at"), out


def merge_close_series(points: list[tuple[str, float]], target: str,
                       fills: dict[str, float] | None = None) -> list[tuple[str, float]]:
    """Serie (data, chiusura) fino a `target`, buchi riempiti da `fills`.

    `fills` e' {data: chiusura} per QUESTO titolo. Le barre dopo `target` si
    buttano: durante la seduta successiva Yahoo ha gia' la barra di oggi, e
    le streak devono fermarsi alla seduta dell'edizione.
    """
    by_date = {}
    for date, close in points:
        if date and close is not None and date <= target:
            by_date[date] = float(close)
    for date, close in (fills or {}).items():
        if date and close is not None and date <= target and date not in by_date:
            by_date[date] = float(close)
    return sorted(by_date.items())


def last_two_for_session(series: list[tuple[str, float]], target: str) -> tuple[float, float] | None:
    aligned = [(d, c) for d, c in series if d <= target]
    if len(aligned) < 2 or aligned[-1][0] != target:
        return None
    return aligned[-2][1], aligned[-1][1]


def session_already_covered(session_date: str, editions_dir: str, edition_date: str) -> bool:
    """Vero se un'edizione di SEDUTA precedente ha gia' raccontato questa seduta.

    I recap del weekend ripetono la stessa session_date ma non sono il
    resoconto: non devono impedire il primo racconto, e non devono farne un
    secondo."""
    try:
        names = sorted(n for n in os.listdir(editions_dir) if n.endswith(".json") and n[:4].isdigit())
    except FileNotFoundError:
        return False
    for name in names:
        day = name[: -len(".json")]
        if day >= edition_date:
            continue
        ed = load_json(os.path.join(editions_dir, name))
        if not isinstance(ed, dict):
            continue
        if ed.get("session_date") == session_date and ed.get("edition_kind", "session") == "session":
            return True
    return False


def should_write_recap(session_date: str, edition_date: str, editions_dir: str = EDITIONS_DIR) -> bool:
    """Recap quando la seduta e' gia' stata raccontata in un giorno precedente,
    e SOLO di sabato o domenica.

    Nei feriali mai, neanche il lunedi': la pagina di un recap dice "mercati
    chiusi" e toglie il riquadro dei mover LIVE, e resta online per tutto il
    giorno di borsa. Il lunedi' mattina si ripetono i mover di venerdi' fino alla
    chiusura (difetto gia' visto e corretto: vedi build_edition.py).

    Se l'edizione di OGGI e' gia' un resoconto di quella seduta, un rilancio
    (--force, secondo dispatch) la rigenera com'e': non la trasforma in recap
    e non crea un secondo file."""
    if datetime.strptime(edition_date, "%Y-%m-%d").weekday() < 5:
        return False
    today_path = os.path.join(editions_dir, f"{edition_date}.json")
    today = load_json(today_path)
    if (isinstance(today, dict)
            and today.get("session_date") == session_date
            and today.get("edition_kind", "session") == "session"):
        return False
    return session_already_covered(session_date, editions_dir, edition_date)
