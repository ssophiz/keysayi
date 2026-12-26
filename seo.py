"""Generate public, script-free product and question pages after build.py.

Run python -B seo.py with Pillow installed. This reads no credentials and makes
no network requests. Existing dist/index.html is left untouched. On systems
without Malgun Gothic install the Noto Sans KR variable font locally.
"""
from datetime import date
from html import escape as h
from io import BytesIO
import json
from pathlib import Path
import re
from urllib.parse import urlencode, urlsplit
from PIL import Image, ImageDraw, ImageFont

ROOT = Path(__file__).resolve().parent
BASE = 'https://keysayi.ssophiz.chatgpt.site/'
QUESTION = 'https://www.genrank.com/ko-kr/q/'
TITLE = '가족 공유를 끊으면 비밀번호도 사라질까?'
TOPIC = {
    'family': ('가족 공유', 'password-managers-families-ko', '가족이 함께 쓰기 좋은 비밀번호 관리자는?',
               '가족 요금제를 그만둘 때 공유 보관함과 이미 받은 사본이 어떻게 되는지 살펴보세요.',
               'proton', 'bitwarden', 'share'),
    'trust': ('신뢰도', 'trusted-password-managers-ko', '가장 신뢰할 수 있는 비밀번호 관리자는?',
              '휴대폰을 잃어버렸다고 생각해 보세요. 누가 복구를 시작하고 누가 마무리하는지 확인하면 필요한 준비가 보입니다.',
              'apple', '1password', 'recover'),
    'value': ('가성비', 'password-managers-offer-value-ko', '가성비 좋은 비밀번호 관리자는?',
              '긴급 연락처를 지정하는 데 어떤 요금제가 필요한지, 복구 문구를 직접 보관할 수 있는지 함께 따져 보세요.',
              'bitwarden', 'proton', 'recover'),
}
PAIR = {
    '1password': ('apple', 'trust', '다른 관리자가 도움을 줄 수 있도록 복구 담당자를 미리 정해 두세요.'),
    'apple': ('1password', 'trust', '복구를 도와줄 연락처와 공유 암호 그룹의 구성원을 각각 확인하세요.'),
    'proton': ('bitwarden', 'family', '가족 요금제를 정리한 다음 공유 보관함에도 이름이 남아 있는지 보세요.'),
    'bitwarden': ('proton', 'value', '조직에서 공유한 항목과 개인 보관함의 긴급 접근 권한을 따로 확인하세요.'),
    'google': ('apple', 'family', '가족에게 보낸 사본이 있다면 암호를 변경해야 할 사이트부터 정리하세요.'),
    'dashlane': ('nordpass', 'trust', '받는 사람이 초대를 수락했는지 확인하고, 복구 키를 어디에 보관할지 정하세요.'),
    'nordpass': ('dashlane', 'family', '항목 소유자를 확인하고 필요한 경우 소유자에게 공유 중단을 요청하세요.'),
}
HEAD = {'share': '공유를 끝낼 때', 'recover': '계정을 되찾을 때'}
HOSTS = {'support.1password.com', 'bitwarden.com', 'support.apple.com', 'support.google.com',
         'proton.me', 'support.dashlane.com', 'nordpass.com', 'support.nordpass.com'}
STYLE = """
*{box-sizing:border-box}body{margin:0;font:1rem/1.75 "Noto Sans KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif;
color:#162822;background:#fafaf3;word-break:keep-all;overflow-wrap:anywhere;letter-spacing:-.02em}
a{color:#155c4a;text-underline-offset:.24em}a:hover{text-decoration-thickness:2px}a:focus-visible{outline:3px solid #a34a1a;outline-offset:4px}
header{background:#133f39;color:white}header a{color:#fffef8}header div,main,footer{width:min(94%,880px);margin:auto}
header div,.links{display:flex;gap:12px 20px;align-items:center;flex-wrap:wrap}header div{justify-content:space-between;padding:14px 0}
header a:first-child{color:#d4f783;font-weight:850;font-size:1.5rem;text-decoration:none}
main{padding:48px 0 30px}h1,h2,h3,p{margin:0}h1{font-size:clamp(1.8rem,5.4vw,3.25rem);letter-spacing:-.065em;line-height:1.26;margin:10px 0 18px}
h2{font-size:1.23rem;line-height:1.4;letter-spacing:-.04em;margin-bottom:10px}h3{font-size:1.04rem}
.kicker{font-size:.94rem;font-weight:700;color:#28644f}.intro{font-size:1.15rem;max-width:46rem}
.cards{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:18px;margin:28px 0 18px}
.cards section{background:white;border:1px solid #d6e2da;border-radius:18px;padding:24px;display:flex;flex-direction:column}
.cards p{margin:0 0 17px}.cards a{margin-top:auto;font-weight:650}.box{background:#e9f2e9;padding:22px 24px;border-radius:16px;margin-bottom:20px}
.cta{display:inline-block;padding:12px 18px;background:#d4f783;color:#133f39;text-decoration:none;font-weight:750;border-radius:12px}
.source{font-size:.92rem;margin-top:12px;color:#435b52}nav,footer{border-top:1px solid #d6e2da;padding-top:22px;margin-top:28px}
.links{gap:8px 20px}.links a{display:inline-block;padding:5px 0}.url{display:block;font-size:.88rem;word-break:break-all}
footer{margin-top:0;font-size:.92rem;padding-bottom:38px;color:#40594f}footer p{margin-top:12px}
@media(max-width:680px){.cards{grid-template-columns:1fr;gap:12px;margin-top:22px}header div,main,footer{width:90%}
.cards section,.box{padding:18px}main{padding-top:28px}.intro{font-size:1.05rem}header a:last-child{font-size:.94rem}}
"""


def make_og():
    # Render at double resolution for clear diagonals and Korean letterforms.
    fonts = [Path('C:/Windows/Fonts/NotoSansKR-VF.ttf'), Path('C:/Windows/Fonts/malgunbd.ttf'),
             ROOT / 'NotoSansKR-VF.ttf', Path('/usr/share/fonts/truetype/noto/NotoSansKR-VF.ttf')]
    path = next((p for p in fonts if p.exists()), None)
    if not path:
        raise RuntimeError('Install NotoSansKR-VF.ttf alongside seo.py or install Malgun Gothic.')
    forest, lime, cream = '#133f39', '#d4f783', '#fffef5'
    im = Image.new('RGB', (2400, 1260), forest)
    pen = ImageDraw.Draw(im)

    def label(x, y, value, size, limit, colour, weight=770):
        for px in range(size, 15, -1):
            font = ImageFont.truetype(str(path), px*2)
            if 'VF' in path.name:
                font.set_variation_by_axes([weight])
            if pen.textlength(value, font=font) <= limit*2:
                pen.text((x*2, y*2), value, font=font, fill=colour, anchor='lt')
                return
        raise ValueError('Preview text too wide')

    label(76, 58, '키사이', 46, 190, lime, 880)
    label(235, 77, '가족 비밀번호 관리자 비교', 25, 450, cream, 500)
    pen.line((152, 273, 2248, 273), fill='#51766c', width=3)
    label(72, 213, '가족 공유를 끊으면', 77, 734, cream, 850)
    label(72, 327, '비밀번호도 사라질까?', 77, 740, lime, 850)
    label(76, 522, '공유 종료와 계정 복구를 제품별 공식 도움말로 확인하세요.', 25, 935, cream, 520)
    # Two upright house keys with distinct teeth, connected by a common ring.
    pen.ellipse((1740, 371, 2160, 791), outline='#7aa693', width=25)
    for x, y, color, sign in [(1770, 605, cream, -1), (2100, 648, lime, 1)]:
        pen.rounded_rectangle((x-42, y+82, x+42, y+326), 22, fill=color)
        for offset, length in [(201, 96), (279, 128)]:
            ax,bx=sorted([x,x+length*sign])
            pen.rounded_rectangle((ax, y+offset, bx, y+offset+49), 13, fill=color)
        pen.ellipse((x-126,y-126,x+126,y+126),fill=color)
        pen.ellipse((x-45,y-96,x+45,y-6),fill=forest)
    pen.arc((1740,371,2160,791), 186, 355, fill='#7aa693', width=25)
    buf = BytesIO()
    im.resize((1200,630), Image.Resampling.LANCZOS).save(buf, 'PNG', optimize=True)
    return buf.getvalue()


def anchor(url, label, cls=''):
    return f'<a class="{cls}" href="{h(url)}">{h(label)}</a>'


def compare(a, b, topic, mode):
    return BASE+'?'+urlencode({'a':a, 'b':b, 'q':topic, 'case':mode})


def read_index(text):
    # Only the start date and a validated public question slug can enter the HTML.
    match = re.search(r'^\s*const\s+snapshot\s*=\s*(null|\{.*\})\s*;\s*$', text, re.M)
    if not match:
        raise ValueError('Build dist/index.html first.')
    snap = json.loads(match[1])
    if snap is None:
        return {k: (v[1], None) for k, v in TOPIC.items()}
    if snap['api'] != 'GenRank.com v2':
        raise ValueError('Unexpected data source')
    result = {}
    for key, spec in TOPIC.items():
        q = snap['questions'][key]
        week = date.fromisoformat(q['week'])
        if week.weekday() != 6 or q['slug'] != spec[1]:
            raise ValueError('Recheck publication week and question paths')
        result[key] = (spec[1], week.isoformat())
    if len({week for _,week in result.values()}) != 1:
        raise ValueError('Inconsistent weeks')
    return result


def card(p, mode, heading):
    ref = p[mode]
    parsed = urlsplit(ref['url'])
    if parsed.scheme!='https' or parsed.netloc not in HOSTS or parsed.fragment:
        raise ValueError('Unexpected help link')
    return (f'<section><h2>{h(heading)}</h2><p>{h(ref["text"])}</p>'
            +anchor(ref['url'], p['name']+' 공식 도움말 · '+ref['source'])+'</section>')


def render(group, key, records, measurements):
    path = f'{group}/{key}/'
    canonical = BASE + path
    is_product = group=='product'
    if is_product:
        p = records[key]
        b, topic, intro = PAIR[key]
        a = key
        title = p['name']+' 공유 종료와 계정 복구 방법'
        desc = p['name']+'의 가족 공유와 복구 절차를 확인하세요. '+intro
        label = '제품별 도움말'
        cards = ''.join(card(p, m, HEAD[m]) for m in HEAD)
        extra = '공유 종료 전에는 이미 전달된 사본도 확인하세요. 복구 코드나 암호는 메모에 적지 마세요.'
        links = ''.join(anchor(compare(a,b,topic,m), t+' 비교', 'cta') for m,t in HEAD.items())
    else:
        topic = key
        label,_,title,intro,a,b,mode = TOPIC[key]
        label = '가족과 함께 고르는 기준 · '+label
        desc = intro+' '+records[a]['name']+'와 '+records[b]['name']+'의 공식 절차를 살펴보세요.'
        cards = ''.join(card(records[i],mode,records[i]['name']) for i in (a,b))
        extra = '질문을 고를 때는 실제로 쓸 기기와 요금제를 함께 고려하세요. AI가 특정 제품을 언급한 횟수로 보안 수준을 평가할 수는 없습니다.'
        links = anchor(compare(a,b,topic,mode), '두 제품 비교하고 메모 만들기', 'cta')
    slug, week = measurements[topic]
    source = anchor(QUESTION+slug, 'GenRank.com · '+TOPIC[topic][2])
    status = '메인 비교 화면의 집계 주 시작일은 '+week+'입니다.' if week else '현재 질문 원문과 제품별 공식 도움말을 연결합니다.'
    others = ''.join(anchor(BASE+'product/'+i+'/', p['name']) for i,p in records.items() if i!=key)
    topics = ''.join(anchor(BASE+'question/'+k+'/', row[0]) for k,row in TOPIC.items() if k!=key)
    crumbs = {'@context':'https://schema.org','@type':'BreadcrumbList','itemListElement':[
        {'@type':'ListItem','position':1,'name':'키사이','item':BASE},
        {'@type':'ListItem','position':2,'name':title,'item':canonical}]}
    structured = json.dumps(crumbs,ensure_ascii=False).replace('<',r'\u003c')
    return f'''<!doctype html><html lang="ko"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{h(title)} | 키사이</title><meta name="description" content="{h(desc)}">
<meta name="referrer" content="no-referrer"><link rel="canonical" href="{canonical}">
<meta property="og:type" content="article"><meta property="og:site_name" content="키사이">
<meta property="og:locale" content="ko_KR"><meta property="og:title" content="{h(title)} | 키사이">
<meta property="og:description" content="{h(desc)}"><meta property="og:url" content="{canonical}">
<meta property="og:image" content="{BASE}og.png"><meta property="og:image:alt" content="{TITLE}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="{BASE}og.png">
<script type="application/ld+json">{structured}</script>
<style>{STYLE}</style></head><body>
<header><div>{anchor(BASE,'키사이')}{anchor(BASE,'비교 화면으로 돌아가기')}</div></header>
<main><article><p class="kicker">{h(label)}</p><h1>{h(title)}</h1><p class="intro">{h(intro)}</p>
<div class="cards">{cards}</div><section class="box"><h2>가족과 확인할 점</h2><p>{extra}</p>
<p class="source">질문 출처: {source}<br>{status}</p></section>
<h2>{h(records[a]['name'])} · {h(records[b]['name'])}</h2><div class="links">{links}</div>
<p class="source">공유할 페이지 주소{anchor(canonical,canonical,'url')}</p></article>
<nav aria-label="다른 도움말"><h2>다른 제품 살펴보기</h2><div class="links">{others}</div>
<h2 style="margin-top:18px">다른 질문 살펴보기</h2><div class="links">{topics}</div></nav></main>
<footer>{anchor(BASE,'키사이에서 내 상황에 맞게 비교하기')}<p>공식 도움말 확인일 2026.12.26 · 요금제와 기기에 따라 절차가 다릅니다.
OpenAI ChatGPT와 Codex가 자료 조사, 요약과 구현을 주도했습니다.</p></footer></body></html>'''


def generate(root=ROOT):
    dist = root / 'dist'
    index = (dist/'index.html').read_text(encoding='utf8')
    measurements = read_index(index)
    records = {p['id']:p for p in json.loads((root/'evidence.json').read_text('utf8'))}
    if set(records) != set(PAIR):
        raise ValueError('Update the product list')
    files, paths = {}, [BASE]
    for group, entries in [('product', records), ('question', TOPIC)]:
        for key in entries:
            url = f'{group}/{key}/'
            rendered = render(group, key, records, measurements)
            if re.search(r'grk_|[\w.+-]+@[\w-]+\.\w+|[a-z]:[\\/]users[\\/]|(?:\+82[ .-]?|0)10[ .-]?\d{4}[ .-]?\d{4}',rendered,re.I):
                raise ValueError('Review public text')
            files[url+'index.html'] = rendered.encode('utf8')
            paths.append(BASE+url)
    sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    sitemap += ''.join(f'  <url><loc>{h(url)}</loc></url>\n' for url in paths)+'</urlset>\n'
    files['sitemap.xml'] = sitemap.encode()
    files['robots.txt'] = ('User-agent: *\nAllow: /\nSitemap: '+BASE+'sitemap.xml\n').encode()
    files['og.png'] = make_og()
    for name, data in files.items():
        dest = dist / name
        dest.parent.mkdir(exist_ok=True, parents=True)
        dest.write_bytes(data)
    print('Built 7 product pages, 3 question pages, sitemap, robots and PNG share card.')


if __name__ == '__main__':
    generate()
