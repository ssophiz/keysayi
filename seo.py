"""Generate script-free product, question and category pages after build.py.

Run python -B seo.py with Pillow installed. This reads no credentials and makes
no network requests. Existing main and comparison apps are left untouched. On systems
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
CATEGORY = 'https://www.genrank.com/ko-kr/c/software-security-passwords'
ROOT_LINK = '../../index.html'
COMPARE = '../../compare/index.html'
OVERVIEW = '../../category/family/index.html'
SHARE = {
    'family': ('가족이 함께 쓰는', '비밀번호 관리자'),
    'trust': ('내 계정을 되찾을 때', '누가 도울 수 있을까?'),
    'value': ('어떤 요금제가', '우리 집에 맞을까?'),
}
TOPIC = {
    'family': ('가족 공유', 'password-managers-families-ko', '가족이 함께 쓰기 좋은 비밀번호 관리자는?',
               '가족 요금제를 그만둘 때 공유 보관함과 이미 받은 사본이 어떻게 되는지 살펴보세요.',
               '1password', 'proton', 'share'),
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
.readout{border-top:1px solid #bfd3c6;margin-top:16px;padding-top:12px;font-size:.94rem;font-variant-numeric:tabular-nums}
.readout h3{margin:0 0 6px}.readout ul{padding-left:21px;margin:6px 0 10px}
.readout li{margin:5px 0}.readout strong{color:#0a4839}
.source a,footer a{display:inline-block}.source time{font-variant-numeric:tabular-nums}
.summary{margin:24px 0;color:#1a483d}.summary a{font-weight:700}
details{margin-top:15px}summary{cursor:pointer;text-decoration:underline;text-underline-offset:.24em}
@media(max-width:680px){.cards{grid-template-columns:1fr;gap:12px;margin-top:22px}header div,main,footer{width:90%}
.cards section,.box{padding:18px}main{padding-top:28px}.intro{font-size:1.05rem}header a:last-child{font-size:.94rem}}
"""


def make_og(line1, line2, subtitle, caption, accent='#d4f783'):
    # Render at double resolution for clear diagonals and Korean letterforms.
    fonts = [Path('C:/Windows/Fonts/NotoSansKR-VF.ttf'), Path('C:/Windows/Fonts/malgunbd.ttf'),
             ROOT / 'NotoSansKR-VF.ttf', Path('/usr/share/fonts/truetype/noto/NotoSansKR-VF.ttf')]
    path = next((p for p in fonts if p.exists()), None)
    if not path:
        raise RuntimeError('Install NotoSansKR-VF.ttf alongside seo.py or install Malgun Gothic.')
    forest, lime, cream = '#133f39', accent, '#fffef5'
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
    label(235, 77, subtitle, 25, 720, cream, 500)
    pen.line((152, 273, 2248, 273), fill='#51766c', width=3)
    label(72, 213, line1, 77, 735, cream, 850)
    label(72, 327, line2, 77, 735, lime, 850)
    label(76, 522, caption, 25, 1030, cream, 520)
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
    return COMPARE+'?'+urlencode({'a':a, 'b':b, 'q':topic, 'case':mode})


def read_measurements(root):
    # Both inputs contain aggregates only. Never ingest the original answers.
    snapshot = root / 'snapshot.json'
    if snapshot.is_file():
        snap = json.loads(snapshot.read_text('utf8'))
    else:
        text = (root / 'dist/compare/index.html').read_text('utf8')
        match = re.search(r'^\s*const\s+snapshot\s*=\s*(\{.*\})\s*;\s*$', text, re.M)
        if not match:
            raise ValueError('Provide snapshot.json or build the live comparison tool first.')
        snap = json.loads(match[1])
    if snap['api'] != 'GenRank.com v2':
        raise ValueError('Unexpected data source')
    q = snap['questions']
    for key, spec in TOPIC.items():
        item = q[key]
        start = date.fromisoformat(item['week'])
        if (start.weekday() != 6 or start > date.fromisoformat(snap['date'])
                or item['slug'] != spec[1] or item['question'] != spec[2]):
            raise ValueError('Recheck measurement week and question paths')
        n = item['n']
        if (type(n) != int or not 0 < n <= 10000 or type(item['excluded']) != int
                or item['excluded'] < 0 or not item['counts']
                or not all(type(v) == int and 0 < v <= n for v in item['counts'].values())):
            raise ValueError('Invalid counts')
    if set(q) != set(TOPIC) or len({item['week'] for item in q.values()}) != 1:
        raise ValueError('Inconsistent weeks or questions')
    return q


def readout(item, products):
    """Keep plan names separate. An answer may mention multiple names at once."""
    week = item['week']
    n = item['n']
    rows = []
    for p in products:
        aliases = {label.casefold() for label in [p['name'], *p['aliases']]}
        counts = [(name, count) for name, count in item['counts'].items() if name.casefold() in aliases]
        if counts:
            for name, count in sorted(counts, key=lambda t: (-t[1], t[0])):
                rows.append(f'<li>{h(name)} <strong>{count}/{n}건</strong></li>')
        else:
            rows.append(f'<li>{h(p["name"])} · 확인한 표기 중 언급 없음</li>')
    source = anchor(QUESTION+item['slug'], '출처 GenRank.com · '+item['question'])
    return (f'<section class="readout"><h3>{source}</h3>'
            f'<p class="source"><time datetime="{week}">{week.replace("-", ".")}</time> 시작 주'
            f' · 정상 응답 {n}건 · 빈 답변 또는 오류 {item["excluded"]}건 제외</p>'
            '<ul>'+''.join(rows)+'</ul></section>')


def card(p, mode, heading):
    ref = p[mode]
    parsed = urlsplit(ref['url'])
    if parsed.scheme!='https' or parsed.netloc not in HOSTS or parsed.fragment:
        raise ValueError('Unexpected help link')
    return (f'<section><h2>{h(heading)}</h2><p>{h(ref["text"])}</p>'
            +anchor(ref['url'], p['name']+' 공식 도움말 · '+ref['source'])+'</section>')


def preview(group, key, records):
    if group == 'product':
        return make_og(records[key]['name'], '공유 종료와 복구', '제품별 도움말',
                       PAIR[key][2])
    if group == 'question':
        return make_og(*SHARE[key], '질문별 안내 · '+TOPIC[key][0], TOPIC[key][3], '#ffcd96')
    return make_og('가족의 비밀번호,', '누구에게 남을까?', '가족 공유 안내',
                   '일곱 제품의 공유 종료와 계정 복구 방법을 한곳에서 찾으세요.', '#b3e2df')


def render(group, key, records, measurements):
    canonical = BASE + f'{group}/{key}/'
    image = canonical + 'og.png'
    if group == 'product':
        p = records[key]
        b, topic, intro = PAIR[key]
        a = key
        title = p['name']+' 공유 종료와 계정 복구 방법'
        desc = p['name']+'에서 가족 공유를 끝내고 계정을 되찾는 절차를 확인하세요. '+intro
        label = '제품별 도움말'
        cards = ''.join(card(p, m, HEAD[m]) for m in HEAD)
        extra = '이미 전한 사본이 있는지 확인하세요. 복구 코드나 암호는 점검 메모에 적지 마세요.'
        links = ''.join(anchor(compare(a,b,topic,m), t+' 비교', 'cta') for m,t in HEAD.items())
        data = ''.join(readout(measurements[k], [p]) for k in TOPIC)
        scope = p['name']+' 관련 표기'
    elif group == 'question':
        topic = key
        label,_,title,intro,a,b,mode = TOPIC[key]
        label = '가족과 함께 고르는 기준 · '+label
        desc = intro+' '+records[a]['name']+' 및 '+records[b]['name']+'의 공식 절차를 살펴보세요.'
        cards = ''.join(card(records[i],mode,records[i]['name']) for i in (a,b))
        extra = '두 제품의 공식 설명을 읽고 지금 쓰는 기기와 요금제에서 가능한 절차를 골라 보세요.'
        links = anchor(compare(a,b,topic,mode), '두 제품 비교하고 메모 만들기', 'cta')
        data = readout(measurements[topic], [records[a], records[b]])
        scope = '두 제품과 관련된 표기'
    else:
        a,b = '1password','proton'
        title = '가족이 쓰던 비밀번호, 누구에게 남을까?'
        label = '가족 공유 안내'
        intro = '가족 요금제에서 빠진 뒤에도 보관함을 열 수 있을까요? 일곱 제품에서 공유를 끝내고 계정을 되찾는 절차를 살펴보세요.'
        desc = '일곱 비밀번호 관리자의 공유 종료와 복구 방법을 확인합니다. 1Password 구성원 삭제와 Proton Pass 요금제 제외를 두 화면에서 따라 해 보세요.'
        cards = ''.join(card(records[i],'share',records[i]['name']) for i in (a,b))
        extra = '가족 구성원 계정을 삭제하는 경우와 요금제에서 제외하는 경우에는 공유 보관함에 미치는 영향이 다릅니다.'
        links = (anchor(ROOT_LINK+'?story=plan','두 화면에서 실험하기','cta')+
                 anchor(compare(a,b,'family','share'),'우리 집에서 쓰는 제품 고르기','cta'))
        data = readout(measurements['family'], records.values())
        scope = '일곱 제품과 관련된 표기'
    if group == 'question' and key == 'family':
        links += anchor(ROOT_LINK+'?story=plan', '두 화면에서 실험하기', 'cta')
    if group == 'product' and key in {'1password', 'proton', 'google'}:
        story = 'copy' if key == 'google' else 'plan'
        scenario = 'Google 사본 실험' if story == 'copy' else '가족 요금제 실험'
        links += anchor(ROOT_LINK+'?story='+story, scenario, 'cta')
    others = ''.join(anchor('../../product/'+i+'/index.html', p['name']) for i,p in records.items() if i!=key)
    topics = ''.join(anchor('../../question/'+k+'/index.html', row[0]) for k,row in TOPIC.items() if k!=key)
    guide = (f'<nav aria-label="제품과 질문 바로 가기"><h2>{"다른 제품" if group == "product" else "제품별 안내"}</h2>'
             f'<div class="links">{others}</div>'
             f'<h2 style="margin-top:18px">{"다른 질문" if group == "question" else "질문별 안내"}</h2>'
             f'<div class="links">{topics}</div></nav>')
    trail = [('키사이',BASE)]
    if group != 'category':
        trail.append(('가족 공유 안내', BASE+'category/family/'))
    trail.append((title,canonical))
    crumbs = {'@context':'https://schema.org','@type':'BreadcrumbList','itemListElement':[
        {'@type':'ListItem','position':pos,'name':name,'item':url} for pos,(name,url) in enumerate(trail,1)]}
    structured = json.dumps(crumbs,ensure_ascii=False).replace('<',r'\u003c')
    menu = anchor(OVERVIEW, '가족 공유 안내') if group != 'category' else anchor(COMPARE,'두 제품 비교')
    return f'''<!doctype html><html lang="ko"><head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>{h(title)} | 키사이</title><meta name="description" content="{h(desc)}">
<meta name="referrer" content="no-referrer"><link rel="canonical" href="{canonical}">
<meta property="og:type" content="article"><meta property="og:site_name" content="키사이">
<meta property="og:locale" content="ko_KR"><meta property="og:title" content="{h(title)} | 키사이">
<meta property="og:description" content="{h(desc)}"><meta property="og:url" content="{canonical}">
<meta property="og:image" content="{image}"><meta property="og:image:alt" content="{h(title)}">
<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">
<meta property="og:image:type" content="image/png">
<meta name="twitter:card" content="summary_large_image"><meta name="twitter:image" content="{image}">
<script type="application/ld+json">{structured}</script>
<style>{STYLE}</style></head><body>
<header><div>{anchor(ROOT_LINK,'키사이')}{menu}</div></header>
<main><article><p class="kicker">{h(label)}</p><h1>{h(title)}</h1><p class="intro">{h(intro)}</p>
{guide if group == 'category' else ''}
<div class="cards">{cards}</div><section class="summary"><h2>{h(records[a]['name'])} · {h(records[b]['name'])}</h2>
<p>{h(extra)}</p><div class="links" style="margin-top:14px">{links}</div></section>
<section class="box"><h2>{h(scope)}</h2><p>한 답변에서 같은 이름은 한 번만 셌습니다. 여러 이름이 함께 나올 수 있어 표기별 횟수를 더하지 않습니다. 언급 횟수로 보안 수준을 판단할 수 없습니다.</p>
{data}<p class="source">{anchor(CATEGORY, 'GenRank.com 비밀번호 관리자 카테고리')} · {anchor(COMPARE,'모든 표기 확인')}</p></section>
<p class="source">공유할 페이지 주소{anchor(canonical,canonical,'url')}</p></article>
{guide if group != 'category' else ''}</main>
<footer>{anchor(ROOT_LINK,'가족 공유 실험 열기')} · {anchor(COMPARE,'두 제품 비교하기')}<p>공식 도움말 확인일 2026.12.26 · 요금제와 기기에 따라 절차가 다릅니다.</p>
<details><summary>제작 정보</summary><p>OpenAI ChatGPT와 Codex가 자료 조사, 요약과 구현을 주도했습니다.</p></details></footer></body></html>'''


def generate(root=ROOT):
    dist = root / 'dist'
    measurements = read_measurements(root)
    records = {p['id']:p for p in json.loads((root/'evidence.json').read_text('utf8'))}
    if set(records) != set(PAIR):
        raise ValueError('Update the product list')
    files, paths = {}, [BASE, BASE+'compare/']
    for group, entries in [('product', records), ('question', TOPIC), ('category', ['family'])]:
        for key in entries:
            url = f'{group}/{key}/'
            rendered = render(group, key, records, measurements)
            if re.search(r'grk_|[\w.+-]+@[\w-]+\.\w+|[a-z]:[\\/]users[\\/]|(?:\+82[ .-]?|0)10[ .-]?\d{4}[ .-]?\d{4}',rendered,re.I):
                raise ValueError('Review public text')
            files[url+'index.html'] = rendered.encode('utf8')
            files[url+'og.png'] = preview(group, key, records)
            paths.append(BASE+url)
    sitemap = '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n'
    sitemap += ''.join(f'  <url><loc>{h(url)}</loc></url>\n' for url in paths)+'</urlset>\n'
    files['sitemap.xml'] = sitemap.encode()
    files['robots.txt'] = ('User-agent: *\nAllow: /\nSitemap: '+BASE+'sitemap.xml\n').encode()
    files['og.png'] = make_og('동생이 독립하면', '열쇠도 사라질까?', '가족 공유 실험실',
                              '두 화면으로 살펴보는 가족 요금제와 보관함 권한의 차이')
    files['compare-og.png'] = make_og('우리 집에서 쓰는', '두 앱을 골라 보세요.', '비밀번호 관리자 비교',
                                      '공유 종료와 계정 복구를 제품별 공식 도움말로 확인하세요.', '#ffcd96')
    for name, data in files.items():
        dest = dist / name
        dest.parent.mkdir(exist_ok=True, parents=True)
        dest.write_bytes(data)
    print('Built 7 product pages, 3 questions, family overview, sitemap, robots and 13 unique previews.')


if __name__ == '__main__':
    generate()
