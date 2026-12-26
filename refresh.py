"""Weekly snapshot gate. Run python -B refresh.py --check for a local check.

Without --check, a missing or past-week snapshot enables one official collection.
Exit 0 = current or updated, 3 = check due or upstream unchanged, 1 = failure.
No scheduling, site builds, key prompts or publication take place here.
"""
import argparse
import datetime as dt
import json
import os
from pathlib import Path
import re
import tempfile
from urllib.error import HTTPError, URLError

import build
import collect

SNAPSHOT = Path(__file__).with_name('snapshot.json')
KST = dt.timezone(dt.timedelta(hours=9))
# These must match the three source pages shown in the browser.
TOPICS = {
    'family': ('password-managers-families-ko', '가족이 함께 쓰기 좋은 비밀번호 관리자는?'),
    'trust': ('trusted-password-managers-ko', '가장 신뢰할 수 있는 비밀번호 관리자는?'),
    'value': ('password-managers-offer-value-ko', '가성비 좋은 비밀번호 관리자는?'),
}
UNSAFE = re.compile(r'[<>@_\x00-\x1f]|https?:|constructor|prototype', re.I)


def today():
    return dt.datetime.now(KST).date()


def sunday(day):
    return day - dt.timedelta(days=(day.weekday() + 1) % 7)


def unique_pairs(items):
    result = dict(items)
    if len(items) != len(result):
        raise ValueError
    return result


def read_week(raw, now):
    """Only admit a complete snapshot the browser and static builder can use."""
    if len(raw) > 100000:
        raise ValueError
    obj = json.loads(raw.decode('utf-8'), object_pairs_hook=unique_pairs)
    if obj != build.check(obj) or obj['api'] != 'GenRank.com v2':
        raise ValueError
    queried = dt.date.fromisoformat(obj['date'])
    start = dt.date.fromisoformat(obj['questions']['family']['week'])
    if not (start <= queried <= now and start.weekday() == 6):
        raise ValueError
    for kind, topic in TOPICS.items():
        q = obj['questions'][kind]
        if (q['slug'], q['question']) != topic or q['week'] != start.isoformat():
            raise ValueError
        if type(q['n']) is not int or not 1 <= q['n'] <= 10000:
            raise ValueError
        if type(q['excluded']) is not int or q['excluded'] < 0:
            raise ValueError
        if not isinstance(q['counts'], dict) or not 1 <= len(q['counts']) <= 500:
            raise ValueError
        for label, n in q['counts'].items():
            if (not label.strip() or len(label.encode('utf-16-le')) > 200
                    or UNSAFE.search(label) or type(n) is not int or not 1 <= n <= q['n']):
                raise ValueError
    return start


def read_saved():
    try:
        return SNAPSHOT.read_bytes()
    except FileNotFoundError:
        return None


def refresh(check):
    now = today()
    saved = read_saved()
    old = read_week(saved, now) if saved is not None else None
    if old == sunday(now):
        print(f'{old} 시작 주 집계를 유지합니다. 다음 확인일은 한국 시각 {old + dt.timedelta(days=7)}입니다.')
        return 0
    if check:
        status = f'마지막 집계는 {old} 시작 주입니다.' if old else '저장된 집계가 없습니다.'
        print(status, '새 집계를 확인할 때 python -B refresh.py를 실행하세요. 오프라인 검사를 마쳤습니다.')
        return 3
    key = os.environ.get('GENRANK_API_KEY')
    if not key:
        print('이번 실행에만 GENRANK_API_KEY 환경 변수를 설정하세요. 조회하지 않았습니다.')
        return 1
    print('공식 질문 목록과 질문 세 개의 결과를 확인하고 있습니다.', flush=True)
    # Both renames take place on the same filesystem. A partial API response
    # or failed validation can never overwrite the last known good snapshot.
    with tempfile.TemporaryDirectory(dir=SNAPSHOT.parent) as tmp:
        staged = Path(tmp) / 'snapshot.json'
        collect.run(key, staged)
        new = read_week(staged.read_bytes(), today())
        if old and new < old:
            print('저장본보다 이전 주 자료가 왔습니다. 기존 집계를 유지합니다. 공식 질문의 측정 주를 확인하세요.')
            return 1
        if old == new:
            print(f'공식 결과가 아직 {old} 시작 주입니다. 기존 집계를 유지하고 이후 다시 확인하세요.')
            return 3
        if read_saved() != saved:
            print('조회 중 저장본이 변경됐습니다. 덮어쓰지 않았습니다. --check로 다시 확인하세요.')
            return 1
        staged.replace(SNAPSHOT)
    print(f'{new} 시작 주 세 질문을 snapshot.json에 저장했습니다. 빌드 후 결과를 확인하세요.')
    return 0


def main(argv=None):
    parser = argparse.ArgumentParser(description='키사이 주간 집계 확인 및 갱신')
    parser.add_argument('--check', action='store_true', help='파일만 확인합니다. 인증 정보와 네트워크를 사용하지 않습니다.')
    args = parser.parse_args(argv)
    try:
        return refresh(args.check)
    except HTTPError as exc:
        if exc.code in (401, 403):
            print('공식 API의 접근 권한과 현재 키를 확인하세요.')
        elif exc.code == 429:
            print('API 조회 한도에 도달했습니다. 한도 초기화 후 다시 실행하세요.')
        else:
            print('공식 API 요청이 실패했습니다. 서버 상태를 확인하고 나중에 다시 시도하세요.')
    except (URLError, TimeoutError, ConnectionError):
        print('공식 API에 연결하지 못했습니다. 네트워크를 확인한 뒤 다시 실행하세요.')
    except OSError:
        print('집계 파일을 읽거나 저장할 수 없습니다. 폴더 권한과 여유 공간을 확인하세요.')
    except Exception:
        # Never echo API payloads, environment variables, exception text or URLs.
        print('집계를 검증할 수 없습니다. --check로 저장본을 확인하고 세 질문의 표기와 측정 주를 비교하세요.')
    return 1


if __name__ == '__main__':
    raise SystemExit(main())
