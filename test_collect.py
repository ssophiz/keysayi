"""Offline contract tests for collect.py. Run with python -B test_collect.py."""
import datetime as dt
import io
import json
import tempfile
import unittest
from pathlib import Path
from unittest.mock import Mock, call, patch

import collect


CATALOG = "categories/software-security-passwords/questions?language=ko"
QUESTIONS = {
    "family": ("family-test", "가족과 쓸 제품은?"),
    "trust": ("trust-test", "신뢰할 제품은?"),
    "value": ("value-test", "가성비 높은 제품은?"),
}
WEEK = "2026-12-14"
PLACEHOLDER = "grk" + "_OFFLINE_TEST_ONLY"


def route(slug):
    return "questions/" + slug + "/results?language=ko"


def sample():
    catalog = [
        dict(slug=slug, text=text, status="active", region_id=None)
        for slug, text in QUESTIONS.values()
    ]
    data = {CATALOG: {"questions": catalog}}
    for slug, _ in QUESTIONS.values():
        data[route(slug)] = {
            "question": {"slug": slug},
            "week_start": WEEK,
            "responses": [
                {"status": "ok", "text": "OMIT_RAW", "provider": "OMIT_ID",
                 "entities": [{"name": "두리"}, {"name": " 두리 ", "role": "answer"},
                              {"name": "가람"}, {"name": "OMIT_CONTEXT", "role": "context"}]},
                {"status": "ok", "entities": [{"name": "두리"}]},
                {"status": "empty", "entities": []},
                {"status": "error", "entities": [{"name": "OMIT_FAILED"}]},
            ],
            "unused": {"private": PLACEHOLDER},
        }
    return data


class CollectorTests(unittest.TestCase):
    def setUp(self):
        # A regression must never fall through to a live DNS or HTTP request.
        for name in ("socket.getaddrinfo", "socket.create_connection", "socket.socket.connect"):
            guard = patch(name, side_effect=AssertionError("Unexpected network access"))
            guard.start()
            self.addCleanup(guard.stop)
        self.data = sample()
        self.fetch = Mock(side_effect=self.data.__getitem__)
        self.first = self.data[route("family-test")]
        self.questions = self.data[CATALOG]["questions"]

    def test_counts_exclusions_and_metadata(self):
        # 15:01 UTC is already the next calendar date in Korea.
        instant = dt.datetime(2026, 12, 25, 15, 1, tzinfo=dt.timezone.utc)
        with patch.object(collect, "dt", wraps=dt) as clock:
            clock.timezone = dt.timezone
            clock.timedelta = dt.timedelta
            clock.datetime.now.side_effect = lambda tz: instant.astimezone(tz)
            result = collect.collect(self.fetch)
        self.assertEqual(self.fetch.call_args_list, [call(CATALOG)] + [
            call(route(slug)) for slug, _ in QUESTIONS.values()
        ])
        self.assertEqual(result, {
            "api": "GenRank.com v2", "date": "2026-12-26",
            "questions": {
                key: {"question": text, "slug": slug, "week": WEEK, "n": 2,
                      "excluded": 2, "counts": {"두리": 2, "가람": 1}}
                for key, (slug, text) in QUESTIONS.items()
            },
        })

    def test_family_plan_is_a_distinct_rank_label(self):
        self.first["responses"][0]["entities"].append({"name": "두리 Family"})
        result = collect.collect(self.fetch)["questions"]["family"]
        self.assertEqual(result["counts"], {"두리": 2, "두리 Family": 1, "가람": 1})

    def test_success_without_product_counts_as_a_nonmention(self):
        # A measured zero is distinct from an API response marked "empty".
        self.first["responses"].append({"status": "ok", "entities": []})
        result = collect.collect(self.fetch)["questions"]["family"]
        self.assertEqual((result["n"], result["excluded"]), (3, 2))
        self.assertEqual(result["counts"], {"두리": 2, "가람": 1})

    def test_no_usable_answers(self):
        for responses in ([], [{"status": "empty"}], [{"status": "ok", "entities": []}],
                          [{"status": "ok", "entities": [{"role": "context", "name": "두리"}]}]):
            with self.subTest(responses=responses), self.assertRaises(ValueError):
                self.first["responses"] = responses
                collect.collect(self.fetch)

    def test_catalog_filters_region_and_inactive_rows(self):
        self.questions.extend([dict(self.questions[0], region_id=3),
                               dict(self.questions[1], status="inactive")])
        self.assertEqual(set(collect.collect(self.fetch)["questions"]), set(QUESTIONS))

    def test_catalog_requires_exactly_one_match(self):
        for count in (0, 2):
            with self.subTest(matches=count), self.assertRaises(ValueError):
                self.data[CATALOG]["questions"] = self.questions[1:] + self.questions[:1] * count
                collect.collect(self.fetch)

    def test_dates_and_slugs_must_match(self):
        for field, value in (("week_start", "2026-12-21"), ("week_start", "12/14"),
                             ("question", {"slug": "wrong-test"})):
            with self.subTest(field=field, value=value), patch.dict(self.first, {field: value}):
                with self.assertRaises(ValueError):
                    collect.collect(self.fetch)

    def test_missing_result_field_fails_closed(self):
        for field in ("question", "responses", "week_start"):
            with self.subTest(field=field), patch.dict(self.first):
                del self.first[field]
                with self.assertRaises(KeyError):
                    collect.collect(self.fetch)

    def test_invalid_public_labels(self):
        for label in ("", "   ", "x" * 101, None, PLACEHOLDER):
            with self.subTest(label=label), self.assertRaises(ValueError):
                self.first["responses"][0]["entities"][0]["name"] = label
                collect.collect(self.fetch)

    def test_mocked_export_is_atomic_and_excludes_raw_fields(self):
        # The mock accepts only the four known routes and returns synthetic JSON.
        def reply(request, timeout):
            self.assertEqual(timeout, 20)
            self.assertTrue(request.full_url.startswith(collect.BASE))
            path = request.full_url[len(collect.BASE):]
            return io.BytesIO(json.dumps(self.data[path]).encode("utf-8"))

        with tempfile.TemporaryDirectory() as folder, patch.object(collect, "build_opener") as build:
            client = build.return_value
            client.open.side_effect = reply
            output = Path(folder) / "snapshot.json"
            collect.run(PLACEHOLDER, output)
            self.assertEqual(client.open.call_count, 4)
            original = output.read_text(encoding="utf-8")
            self.assertNotIn(PLACEHOLDER, original)
            self.assertNotIn("OMIT_", original)
            self.assertEqual(set(json.loads(original)["questions"]), set(QUESTIONS))
            self.data[route("value-test")]["week_start"] = "2026-12-21"
            with self.assertRaises(ValueError):
                collect.run(PLACEHOLDER, output)
            self.assertEqual(output.read_text(encoding="utf-8"), original)
            self.assertEqual(list(Path(folder).iterdir()), [output])


if __name__ == "__main__":
    unittest.main()
