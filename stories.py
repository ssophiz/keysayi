"""Build the two-device demonstration directly from validated question counts."""
from pathlib import Path
import re
ROOT=Path(__file__).resolve().parent
CASES={
    'copy':('1Password','Google 비밀번호 관리자'),
    'plan':('1Password Family','Proton Pass Family'),
}
def bounds(a,b,n):
    if any(type(x) is not int for x in (a,b,n)) or n<=0 or not 0<=min(a,b)<=max(a,b)<=n:
        raise ValueError('집계 범위를 확인하세요.')
    return max(0,a+b-n),min(a,b)
def choose(q):
    rows=[]
    for key,(x,y) in CASES.items():
        a,b=(q['counts'].get(label,0) for label in (x,y))
        lo,hi=bounds(a,b,q['n'])
        rows.append((lo,hi,key))
    return max(rows)[2]
def render(data,encode):
    q=data['questions']['family']
    if q['slug']!='password-managers-families-ko':
        raise ValueError('가족용 질문 주소가 달라졌습니다.')
    obj=(ROOT/'story.template.html').read_text('utf8')
    code=(ROOT/'story.js').read_text('utf8')
    obj=obj.replace('__BOOTH_CSS__',(ROOT/'booth.css').read_text('utf8')).replace('__BOOTH_HTML__',(ROOT/'booth.html').read_text('utf8'))
    code += '\n'+(ROOT/'booth.js').read_text('utf8')+'\nsetStory(initialStory);'
    answers={x:q['counts'].get(x,0) for names in CASES.values() for x in names}
    sample={**q,'counts':answers}
    which=choose(q)
    x,y=CASES[which]
    a,b=(answers[name] for name in (x,y))
    n=q['n']
    lo,hi=bounds(a,b,n)
    claim=f'정상 응답 {n}건 중 {x} {a}건, {y} {b}건. 두 이름이 함께 나온 응답은 ' + (f'{lo}건입니다.' if lo==hi else f'최소 {lo}건, 최대 {hi}건입니다.')
    if not a or not b:
        claim='이번 주에는 비교할 두 이름이 모두 확인되지 않아 공식 문서에 따른 사례만 보여줍니다.'
    obj=obj.replace('__WEEK__',q['week'].replace('-','.')).replace('__CLAIM__',claim)
    if which=='copy':
        obj=obj.replace('>Proton Pass</h3>','>Google 비밀번호 관리자</h3>').replace('>가족 요금제 이용 중<','>사본을 받은 상태<').replace('>가족 공유 보관함</span>\n</div></div>\n<p class="what" id="protonText"','>전송된 비밀번호</span>\n</div></div>\n<p class="what" id="protonText"')
        obj=obj.replace('>어느 쪽 문이 닫힐까요?<','>사본도 따라 사라질까요?<').replace('1Password에서는 동생의 가족 구성원 계정을 삭제하고, Proton Pass에서는 동생을 가족 요금제에서 뺍니다.','1Password에서는 가족 구성원 계정을 삭제합니다. Android용 Chrome에서 이미 사본을 받은 동생은 Google 가족 그룹을 떠납니다.')
    obj=obj.replace('__SCRIPT__',code).replace('__FAMILY__',encode(sample)).replace('__CASES__',encode(CASES)).replace('__FIRST__',encode(which))
    if re.search(r'__[A-Z]+__',obj) or 'grk_' in obj: raise ValueError('미완성 빌드')
    return obj
