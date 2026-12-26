"""Offline contract tests. Run python -B test_refresh.py."""
import datetime as dt
import io
import json
from pathlib import Path
import tempfile
import unittest
from unittest.mock import patch
from urllib.error import HTTPError

import refresh

SUNDAY = dt.date(2026, 12, 27)
MOCK = 'grk' + '_SYNTHETIC_OFFLINE_ONLY'
RUN = refresh.collect.run


def fixture(start='2026-12-20'):
    return {
        'api': 'GenRank.com v2',
        'date': start,
        'questions': {
            name: dict(question=text, slug=slug, week=start, n=2, excluded=1, counts={'가상': 2})
            for name, (slug, text) in refresh.TOPICS.items()
        }
    }


class RefreshTests(unittest.TestCase):
    def setUp(self):
        tmp = tempfile.TemporaryDirectory()
        self.addCleanup(tmp.cleanup)
        self.path = Path(tmp.name) / 'snapshot.json'
        self.old = json.dumps(fixture()).encode()
        self.path.write_bytes(self.old)
        self.log = io.StringIO()
        self.start(patch('sys.stdout', self.log))
        self.start(patch.object(refresh, 'SNAPSHOT', self.path))
        self.start(patch.object(refresh, 'today', return_value=SUNDAY))
        self.start(patch.object(refresh.os, 'environ', {'GENRANK_API_KEY': MOCK}))
        for method in ('socket.getaddrinfo', 'socket.create_connection', 'socket.socket.connect'):
            self.start(patch(method, side_effect=AssertionError('network')))
        self.fetch = self.start(patch.object(refresh.collect, 'run'))
        self.fresh = fixture(SUNDAY.isoformat())
        self.fetch.side_effect = lambda key, path: path.write_text(json.dumps(self.fresh), encoding='utf-8')

    def start(self, p):
        self.addCleanup(p.stop)
        return p.start()

    def tearDown(self):
        self.assertNotIn(MOCK, self.log.getvalue())
        self.assertFalse(set(self.path.parent.iterdir()) - {self.path})

    def test_week_boundary_including_year_change(self):
        self.assertEqual(refresh.sunday(SUNDAY - dt.timedelta(days=1)), dt.date(2026, 12, 20))
        for days in range(7):
            self.assertEqual(refresh.sunday(SUNDAY + dt.timedelta(days=days)), SUNDAY)

    def test_offline_check_and_fresh_skip_do_not_read_key(self):
        class NoKey(dict):
            def get(self, name, default=None):
                if name == 'GENRANK_API_KEY':
                    raise AssertionError('Unexpected key read')
                return default
        with patch.object(refresh.os, 'environ', NoKey()):
            self.assertEqual(refresh.main(['--check']), 3)
            self.path.unlink()
            self.assertEqual(refresh.main(['--check']), 3)
            self.assertFalse(self.path.exists())
            self.path.write_text(json.dumps(self.fresh), encoding='utf-8')
            self.assertEqual(refresh.main(['--check']), 0)
            self.assertEqual(refresh.main([]), 0)
        self.fetch.assert_not_called()

    def test_new_week_once_and_bootstrap(self):
        for missing in (False, True):
            if missing:
                self.path.unlink()
            self.fetch.reset_mock()
            self.assertEqual(refresh.main([]), 0)
            self.assertEqual(json.loads(self.path.read_bytes()), self.fresh)
            self.assertEqual(refresh.main([]), 0)
            self.fetch.assert_called_once()

    def test_full_collection_using_fake_official_responses(self):
        api = {'categories/software-security-passwords/questions?language=ko': {'questions': []}}
        for slug, text in refresh.TOPICS.values():
            api['categories/software-security-passwords/questions?language=ko']['questions'].append(
                {'slug': slug, 'text': text, 'status': 'active'})
            api['questions/' + slug + '/results?language=ko'] = {
                'question': {'slug': slug}, 'week_start': SUNDAY.isoformat(),
                'responses': [{'status': 'ok', 'text': 'OMIT', 'entities': [{'name': '가상'}]},
                              {'status': 'ok', 'entities': [{'name': '가상'}]},
                              {'status': 'empty'}]}

        def reply(request, timeout):
            self.assertEqual(timeout, 20)
            self.assertTrue(request.full_url.startswith(refresh.collect.BASE))
            path = request.full_url[len(refresh.collect.BASE):]
            return io.BytesIO(json.dumps(api.pop(path)).encode())

        self.fetch.side_effect = RUN
        with patch.object(refresh.collect, 'build_opener') as opener, patch.object(refresh.collect, 'dt') as clock:
            clock.datetime.now.return_value = dt.datetime(2026, 12, 27, tzinfo=refresh.KST)
            opener.return_value.open.side_effect = reply
            self.assertEqual(refresh.main([]), 0)
            self.assertFalse(api)
            self.assertEqual(opener.return_value.open.call_count, 4)
            self.assertEqual(json.loads(self.path.read_bytes()), self.fresh)
            self.assertNotIn(MOCK.encode(), self.path.read_bytes())
            self.assertNotIn(b'OMIT', self.path.read_bytes())

    def test_no_key_and_corrupt_saved(self):
        with patch.object(refresh.os, 'environ', {}):
            self.assertEqual(refresh.main([]), 1)
        self.assertEqual(self.path.read_bytes(), self.old)
        self.path.write_bytes(b'{')
        for args in ([], ['--check']):
            self.assertEqual(refresh.main(args), 1)
        self.assertEqual(self.path.read_bytes(), b'{')
        self.fetch.assert_not_called()

    def test_same_week_older_week_and_future(self):
        for w, result in [('2026-12-20', 3), ('2026-12-13', 1), ('2027-01-03', 1), ('2026-12-21', 1)]:
            with self.subTest(week=w):
                self.fresh = fixture(w)
                self.assertEqual(refresh.main([]), result)
                self.assertEqual(self.path.read_bytes(), self.old)

    def test_incomplete_or_unpublishable(self):
        for field, value in [('n', True), ('n', 0), ('excluded', -1), ('week', '2026-12-20'),
                             ('question', '가족 질문 변경'), ('slug', 'other'), ('counts', {}),
                             ('counts', {MOCK: 2}), ('counts', {'가상': 3}), ('counts', {'가상': True}),
                             ('counts', {'a@b': 1}), ('counts', {'a': 1.5}), ('extra', 'hidden')]:
            with self.subTest(field=field):
                self.fresh = fixture(SUNDAY.isoformat())
                self.fresh['questions']['family'][field] = value
                self.assertEqual(refresh.main([]), 1)
                self.assertEqual(self.path.read_bytes(), self.old)
        del self.fresh['questions']['family']
        self.assertEqual(refresh.main([]), 1)
        self.assertEqual(self.path.read_bytes(), self.old)

    def test_api_errors_and_interrupted_write(self):
        for error in (HTTPError('https://example.invalid', 429, MOCK, {}, None),
                      TimeoutError(MOCK), OSError(MOCK), ValueError(MOCK)):
            self.fetch.side_effect = error
            self.assertEqual(refresh.main([]), 1)
            self.assertEqual(self.path.read_bytes(), self.old)

    def test_concurrent_or_failed_save(self):
        with patch.object(Path, 'replace', side_effect=PermissionError(MOCK)):
            self.assertEqual(refresh.main([]), 1)
            self.assertEqual(self.path.read_bytes(), self.old)

        def concurrent(key, staged):
            staged.write_text(json.dumps(self.fresh), encoding='utf-8')
            self.path.write_bytes(self.old + b'\n')

        self.fetch.side_effect = concurrent
        self.assertEqual(refresh.main([]), 1)
        self.assertEqual(self.path.read_bytes(), self.old + b'\n')


if __name__ == '__main__':
    unittest.main()
