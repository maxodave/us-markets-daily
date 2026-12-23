"""Prove senza rete: buchi Yahoo, seduta gia' raccontata, mattina di Roma."""
import json
import os
import tempfile
import unittest
from datetime import datetime
from zoneinfo import ZoneInfo

from session_align import (
    completed_session_date,
    last_two_for_session,
    merge_close_series,
    rome_today,
    session_already_covered,
    session_is_closed,
    should_write_recap,
)

ROME = ZoneInfo("Europe/Rome")
NY = ZoneInfo("America/New_York")


class AlignTests(unittest.TestCase):
    def test_missing_bar_is_filled_and_later_bar_dropped(self):
        # Come il 23 dicembre 2026: c'e' il 21, manca il 22 (barra nulla), c'e' il 23.
        yahoo = [("2026-12-18", 10.0), ("2026-12-21", 11.0), ("2026-12-23", 12.5)]
        filled = merge_close_series(yahoo, "2026-12-22", {"2026-12-22": 11.4})
        self.assertEqual(filled[-1], ("2026-12-22", 11.4))
        self.assertEqual(last_two_for_session(filled, "2026-12-22"), (11.0, 11.4))
        self.assertNotIn("2026-12-23", [d for d, _ in filled])

    def test_gap_without_fill_does_not_invent_a_session(self):
        yahoo = [("2026-12-21", 11.0), ("2026-12-23", 12.5)]
        filled = merge_close_series(yahoo, "2026-12-22", {})
        self.assertIsNone(last_two_for_session(filled, "2026-12-22"))

    def test_morning_run_does_not_take_today_before_the_bell(self):
        # 8:00 a Roma = 2:00 a New York: la seduta di oggi non e' chiusa.
        now = datetime(2026, 12, 24, 8, 0, tzinfo=ROME)
        self.assertFalse(session_is_closed("2026-12-24", now))
        self.assertEqual(
            completed_session_date("2026-12-24", ["2026-12-22", "2026-12-23"], now),
            "2026-12-23",
        )

    def test_monday_morning_keeps_friday(self):
        now = datetime(2026, 12, 21, 8, 0, tzinfo=ROME)  # lunedi'
        self.assertEqual(
            completed_session_date("2026-12-18", ["2026-12-18"], now),
            "2026-12-18",
        )

    def test_rome_today_crosses_utc_midnight(self):
        now = datetime(2026, 12, 24, 8, 0, tzinfo=ROME)
        self.assertEqual(rome_today(now), "2026-12-24")
        # Cambio ora legale: 8:00 CEST e' ancora il 24 a Roma.
        summer = datetime(2026, 7, 15, 8, 0, tzinfo=ROME)
        self.assertEqual(rome_today(summer), "2026-07-15")


class RecapTests(unittest.TestCase):
    def setUp(self):
        self.tmp = tempfile.TemporaryDirectory()
        self.dir = self.tmp.name

    def tearDown(self):
        self.tmp.cleanup()

    def _write(self, day, session, kind):
        with open(os.path.join(self.dir, f"{day}.json"), "w", encoding="utf-8") as f:
            json.dump({"edition_date": day, "session_date": session, "edition_kind": kind}, f)

    def test_saturday_morning_is_first_friday_report(self):
        self._write("2026-12-18", "2026-12-17", "session")
        self.assertFalse(should_write_recap("2026-12-18", "2026-12-19", self.dir))

    def test_sunday_is_recap_but_monday_is_not(self):
        self._write("2026-12-19", "2026-12-18", "session")
        self.assertTrue(should_write_recap("2026-12-18", "2026-12-20", self.dir))
        self._write("2026-12-20", "2026-12-18", "weekend_recap")
        # Lunedi' la borsa apre: la pagina deve tenere i mover, non dire "chiuso".
        self.assertFalse(should_write_recap("2026-12-18", "2026-12-21", self.dir))

    def test_repeat_dispatch_same_morning_keeps_session_edition(self):
        self._write("2026-12-23", "2026-12-22", "session")
        self.assertFalse(should_write_recap("2026-12-22", "2026-12-23", self.dir))
        self.assertFalse(session_already_covered("2026-12-22", self.dir, "2026-12-23"))

    def test_weekday_after_holiday_is_never_a_recap(self):
        self._write("2026-12-19", "2026-12-18", "session")
        self._write("2026-12-21", "2026-12-18", "weekend_recap")
        self.assertFalse(should_write_recap("2026-12-18", "2026-12-22", self.dir))


if __name__ == "__main__":
    unittest.main()
