"""Generate an offline HTML app. A real snapshot is required unless --demo is explicit."""
import argparse,datetime,json,re
from pathlib import Path
R=Path(__file__).resolve().parent
def load(path):
    return json.loads(path.read_text('utf8'))
def encode(d):
    return json.dumps(d,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c').replace('>',r'\u003e').replace('&',r'\u0026')
def check(d):
    assert d['api']=='GenRank.com v2'
    out={'api':d['api'],'date':datetime.date.fromisoformat(d['date']).isoformat(),'questions':{}}
    for k,match in [('family','가족'),('trust','신뢰'),('value','가성비')]:
        q=d['questions'][k]
        assert match in q['question'] and len(q['question'])<161 and re.fullmatch('[a-zA-Z0-9_-]+',q['slug'])
        assert type(q['n'])==int and 0<q['n']<=10000 and type(q['excluded'])==int and q['excluded']>=0
        assert q['counts'] and all(0<len(l)<=100 and type(n)==int and 0<n<=q['n'] and l not in ('__proto__','constructor','prototype') for l,n in q['counts'].items())
        assert datetime.date.fromisoformat(q['week']).weekday()==6
        out['questions'][k]={x:q[x] for x in ('question','slug','week','n','excluded','counts')}
    assert len({q['week'] for q in out['questions'].values()})==1
    return out
def build(data,guide=False):
    evidence=load(R/'evidence.json')
    assert len(evidence)==7 and all(p[k]['url'].startswith('https://') for p in evidence for k in ('share','recover'))
    tmpl=(R/'index.template.html').read_text('utf8')
    code=(R/'app.js').read_text('utf8')
    if guide or data is not None:
        code=re.sub(r'const example=\{.*?\n\};','const example=null;',code,count=1,flags=re.S)
    rendered=tmpl.replace('__APP_CODE__',code).replace('__SOURCES_JSON__',encode(evidence)).replace('__SNAPSHOT_JSON__',encode(data)).replace('__GUIDE_MODE__',encode(guide))
    assert 'grk_' not in rendered and 'Authorization:' not in rendered and 'ssophiz@' not in rendered
    dest=R/'dist';dest.mkdir(exist_ok=True)
    (dest/'compare').mkdir(exist_ok=True)
    (dest/'compare'/'index.html').write_text(rendered,encoding='utf8')
    if data is not None:
        import stories
        (dest/'tickets.html').write_text(stories.render(data,encode),encoding='utf8')
        room=(R/'room.html').read_text('utf8')
        for marker,filename in [('__KEYS__','keyart.js'),('__ENGINE__','locks.js'),('__CSS__','room.css'),('__ROOM__','room.js')]:
            room=room.replace(marker,(R/filename).read_text('utf8'))
        room=room.replace('__DATA__',encode(data)).replace('__RULES__',encode(evidence))
        (dest/'index.html').write_text(room,encoding='utf8')
        (dest/'week.json').write_text(encode(data),encoding='utf8')
    print('Built','GUIDE' if guide else 'DEMO' if data is None else 'GENRANK API',len(rendered))
if __name__=='__main__':
    parser=argparse.ArgumentParser()
    mode=parser.add_mutually_exclusive_group()
    mode.add_argument('--demo',action='store_true')
    mode.add_argument('--guide',action='store_true')
    parser.add_argument('--input',type=Path,default=R/'snapshot.json')
    args=parser.parse_args()
    if not (args.demo or args.guide) and not args.input.is_file():parser.error('API snapshot missing. Use collect.py first, --guide for direct sources or --demo for a fictional preview.')
    build(None if args.demo or args.guide else check(load(args.input)),args.guide)
