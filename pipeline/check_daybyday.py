"""Confronta la seduta di Day by day con quella dell'edizione.

Uso: python3 pipeline/check_daybyday.py
Esce 1 se streaks.json e' indietro o avanti rispetto all'ultima edizione.
"""
import json
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from session_align import latest_edition


def main():
    edition = latest_edition("editions")
    try:
        with open("streaks.json", encoding="utf-8") as f:
            streaks = json.load(f)
    except (FileNotFoundError, ValueError, OSError) as e:
        print(f"::error::Day by day: streaks.json illeggibile ({e}).", file=sys.stderr)
        return 1
    if not edition:
        print("::error::Day by day: nessuna edizione in editions/.", file=sys.stderr)
        return 1
    ed_session = edition.get("session_date")
    st_session = streaks.get("session_date")
    print(f"Edizione {edition.get('edition_date')}: seduta {ed_session}")
    print(f"Day by day (streaks.json): seduta {st_session}")
    if not ed_session or not st_session:
        print("::error::Manca la data di seduta sull'edizione o sulle serie.", file=sys.stderr)
        return 1
    if ed_session != st_session:
        print(
            f"::error::Day by day e' sulla seduta {st_session}, l'edizione sulla {ed_session}. "
            "Non pubblico serie di un'altra seduta.",
            file=sys.stderr,
        )
        return 1
    print("Day by day e edizione raccontano la stessa seduta.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
