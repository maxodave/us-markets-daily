"""Dice al workflow se questo run e' un recap o un resoconto di seduta.

Si lancia DOPO fetch_data.py: la seduta sta in data.json, non nel giorno UTC.
Sabato mattina la seduta di venerdi' e' nuova, domenica no. Nei feriali mai recap.

Uso: python3 pipeline/edition_plan.py
Stampa: recap=0|1 session=YYYY-MM-DD edition=YYYY-MM-DD
"""
import os
import sys

sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from session_align import rome_today, should_write_recap, target_session


def main():
    session = target_session(".")
    edition = rome_today()
    if not session:
        print("Seduta sconosciuta: manca data.json.", file=sys.stderr)
        return 1
    recap = should_write_recap(session, edition)
    print(f"recap={1 if recap else 0}")
    print(f"session={session}")
    print(f"edition={edition}")
    return 0


if __name__ == "__main__":
    sys.exit(main())
