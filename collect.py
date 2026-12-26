"""GenRank API v2. Run once locally. Only anonymous, question-level counts leave memory."""
import datetime as dt
import getpass
import json
import os
from pathlib import Path
import re
import sys
from urllib.request import Request, build_opener, HTTPRedirectHandler
from urllib.parse import quote
from urllib.error import HTTPError, URLError

BASE = 'https://www.genrank.com/api/v2/'
CATEGORY = 'software-security-passwords'
TOPICS = [('family', '가족'), ('trust','신뢰'), ('value','가성비')]
class NoRedirect(HTTPRedirectHandler):
    def redirect_request(self, *args, **kwargs):
        return None

def small_text(value, length=160):
    if not isinstance(value, str) or not 0 < len(value.strip()) <= length or 'grk_' in value:
        raise ValueError("공개 데이터 문자열을 확인해 주세요.")
    return value.strip()

def aggregate(q, raw):
    if raw['question']['slug'] != q['slug'] or not re.fullmatch(r'\d{4}-\d{2}-\d{2}',raw['week_start']):
        raise ValueError('요청한 질문이나 기준 주가 일치하지 않습니다.')
    ok = [r for r in raw['responses'] if r['status']=='ok']
    counts = {}
    for r in ok:
        seen=set()
        for e in r['entities']:
            if e.get('role','answer')!='answer': continue
            label = small_text(e['name'],100)
            if label in seen: continue
            seen.add(label)
            counts[label]=counts.get(label,0)+1
    if not ok or not counts:
        raise ValueError('정상 측정된 응답이 없습니다. 다른 주차로 바꿔 게시하지 않습니다.')
    return dict(question=small_text(q['text']),slug=small_text(q['slug']),week=raw['week_start'],
                n=len(ok),excluded=len(raw['responses'])-len(ok),counts=counts)

def collect(fetch):
    catalog=fetch('categories/'+CATEGORY+'/questions?language=ko')
    result={}
    for kind, keyword in TOPICS:
        matches=[q for q in catalog['questions'] if keyword in q['text'] and q.get('status')=='active' and not q.get('region_id')]
        if len(matches)!=1:
            raise ValueError('세 질문의 구성에 변화가 있습니다. 공식 목록과 대조해 주세요.')
        q=matches[0]
        data=fetch('questions/'+quote(small_text(q['slug']),safe='')+'/results?language=ko')
        result[kind]=aggregate(q,data)
    if len({d['week'] for d in result.values()})!=1:
        raise ValueError('데이터 집계 주가 달라 비교를 보류합니다.')
    today=dt.datetime.now(dt.timezone(dt.timedelta(hours=9))).date().isoformat()
    return dict(api='GenRank.com v2',date=today,questions=result)

def run(key, dest):
    if not key.startswith('grk_') or any(x.isspace() for x in key) or not key.isascii():
        raise ValueError("키 형식을 확인해 주세요.")
    opener=build_opener(NoRedirect)
    def fetch(route):
        req=Request(BASE+route, headers={'Authorization': 'Bearer '+key,'Accept':'application/json','User-Agent':'KeySayi/1.0'})
        with opener.open(req,timeout=20) as res:
            return json.load(res)
    payload=json.dumps(collect(fetch),ensure_ascii=False,indent=2)
    if 'grk_' in payload: raise ValueError("저장하지 않았습니다.")
    dest=Path(dest)
    temp=dest.with_suffix('.part')
    temp.write_text(payload+'\n',encoding='utf-8')
    temp.replace(dest)

def main():
    dest=Path(__file__).with_name('snapshot.json')
    try:
        if len(sys.argv)>1 and sys.argv[1]=='--console':
            if not os.environ.get('GENRANK_API_KEY') and not sys.stdin.isatty(): return 2
            run(os.environ.get('GENRANK_API_KEY') or getpass.getpass('GenRank API key (hidden): ').strip(),dest)
            print('snapshot.json OK')
            return 0
        import tkinter as tk
        from tkinter import ttk
        import webbrowser
        root=tk.Tk();root.title('키사이  ·  공식 데이터 불러오기')
        root.geometry('600x345');root.configure(bg='#f4f6fa');root.resizable(False, False)
        def label(t,size=11,fg='#14233a',strong=False):
            tk.Label(root,text=t,bg='#f4f6fa',fg=fg,font=('Malgun Gothic',size,'bold' if strong else 'normal'),justify='left').pack(anchor='w',padx=24,pady=(12,0))
        label('GenRank의 세 질문을 한 번만 집계합니다',15,strong=True)
        label('등록한 계정의 API 키를 아래 칸에만 입력하세요.\n키는 www.genrank.com으로만 보내며 저장하지 않습니다.\n이 PC에는 질문과 기준일, 응답 수, 제품별 언급 횟수만 남습니다.',10)
        link=ttk.Button(root,text='공식 사이트에서 내 API 키 발급',command=lambda:webbrowser.open('https://www.genrank.com/api-key'))
        link.pack(anchor='w',padx=24,pady=(10,6))
        field=ttk.Entry(root,show='●',font=('Consolas',13));field.pack(fill='x',padx=24);field.focus_set()
        status=tk.StringVar(value='질문 목록 1회와 질문별 결과 3회를 조회합니다. 채팅에는 키를 보내지 마세요.')
        def submit(*unused):
            value=field.get().strip();field.delete(0,'end');submit_btn.config(state='disabled')
            status.set('공식 API에서 데이터를 불러오고 있습니다.');root.update_idletasks()
            try:
                run(value,dest)
                status.set('집계 완료 · 창을 닫아도 됩니다.');field.config(state='disabled');link.config(state='disabled')
                root.after(3000,root.destroy);return
            except HTTPError as e: status.set('GenRank 요청 오류 '+str(e.code)+' · 등록과 API 이용 한도를 확인하세요.')
            except (KeyError,TypeError,AttributeError): status.set('공식 응답 구조를 확인해야 합니다. 키는 저장하지 않았습니다.')
            except ValueError as e: status.set(str(e)[:67] if type(e)==ValueError else '응답 형식을 다시 확인해 주세요.')
            except Exception: status.set('요청을 마치지 못했습니다. 연결 상태와 저장 위치를 확인하세요.')
            finally: value=None
            submit_btn.config(state='normal')
        submit_btn=ttk.Button(root,text='4회 조회하고 집계 저장',command=submit);submit_btn.pack(anchor='w',padx=24,pady=11)
        tk.Label(root,textvariable=status,bg='#f4f6fa',fg='#175779',font=('Malgun Gothic',10),wraplength=550).pack(anchor='w',padx=24)
        root.bind('<Return>',lambda event: submit_btn.invoke())
        root.mainloop()
    except Exception as exc:
        print('No export:',type(exc).__name__,getattr(exc,'code',''));return 1
    return 0
if __name__=='__main__':sys.exit(main())
