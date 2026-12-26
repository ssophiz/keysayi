const $=s=>document.getElementById(s);
const params=new URLSearchParams(location.search);
if(['copy','plan'].includes(params.get('story'))) location.replace('tickets.html?story='+params.get('story'));
else if(params.has('a')&&params.has('b')){
 const u=new URL('compare/index.html',location.href);
 for(const k of ['a','b','q','case','la','lb'])if(params.has(k))u.searchParams.set(k,params.get(k));
 location.replace(u.href);
}
const names={value:'가성비',trust:'신뢰도',family:'가족용'},order=PairLab.order;
const tasks={
 proton:['동생이 이사 갔다.','아직 열리는 쪽은?','동생을 가족 요금제와 조직에서 각각 뺐어요. 그래도 공유 보관함을 계속 열 수 있는 쪽은 어디일까요?','요금제에서 제외','보관함의 멤버 목록도 따로 확인하세요.'],
 bitwarden:['비행기 모드인 폰에','뭐가 남을까?','동생을 구성원에서 뺐어요. 일부 기기에 읽기 전용 사본이 잠시 남을 수 있다고 안내하는 쪽을 고르세요.','조직에서 삭제','동기화 전 기기에 남은 사본도 고려하세요.'],
 google:['집 열쇠는 돌려받았다.','보낸 암호 사본은?','보관함을 같이 쓰는 대신, 가족에게 보낸 비밀번호의 사본을 받는 사람 계정에 저장하는 쪽을 고르세요.','Android용 Chrome','공유를 끝내려면 해당 서비스에서 암호를 바꾸세요.'],
 '1password':['이사한 동생의','개인 항목은?','가족 계정에서 제거된 뒤 개인 항목을 새 계정으로 옮길 수 있는 기간을 30일로 안내하는 쪽은 어디일까요?','가족 구성원 제거','개인 항목을 먼저 옮기세요.'],
 apple:['그룹을 떠나면','암호도 바뀔까?','공유 암호 그룹에서 제외한 뒤에도 이전 암호로 해당 사이트를 쓸 수 있어 직접 변경을 권하는 쪽은 어디일까요?','공유 그룹에서 제외','해당 사이트에서도 암호를 변경하세요.'],
 nordpass:['공유를 끊는 권한도','넘어갔을까?','소유권을 넘겼다면 새 소유자에게 권한 회수를 부탁해야 합니다. 어느 쪽 도움말에 이 안내가 있을까요?','소유권 이전','현재 소유자에게 해제를 요청하세요.'],
 dashlane:['초대를 수락했나요?','취소할 수 있을까?','초대를 수락했는지에 따라 취소와 회수를 구분하는 설명은 어느 쪽일까요?','공유 초대 수락','수락 여부를 먼저 확인하세요.']
};
const product=Object.fromEntries(rules.map(p=>[p.id,p]));
let book=PairLab.analyze(backup,rules),topic='value',record={},persist=false;
const stateKey='keysayi.practise.1',stamp=()=>book.q.value.week;
const identity=()=>JSON.stringify(order.map(k=>book.rounds[k].members.map(m=>m.id)));
const shorten=v=>v==='Google 비밀번호 관리자'?'Google':v;
function clear(){try{localStorage.removeItem(stateKey);return true}catch{return false}}
function remember(){
 if(!persist)return;
 try{localStorage.setItem(stateKey,JSON.stringify({edition:stamp(),pairs:identity(),until:Date.now()+7*86400000,current:topic,answers:record}))}
 catch{persist=$('persist').checked=false;$('storage').textContent='저장이 차단되어 이 화면에서만 연습합니다.'}
}
function restore(){
 try{
  const x=JSON.parse(localStorage.getItem(stateKey));
  if(!x)return;
  if(x.until>=Date.now()&&Number.isFinite(x.until)&&x.edition>stamp()&&/^https?:$/.test(location.protocol))return;
  if(x.until<Date.now()||!Number.isFinite(x.until)||x.edition!==stamp()||x.pairs!==identity()||!order.includes(x.current)||!x.answers||!Object.keys(x.answers).every(k=>order.includes(k)&&typeof x.answers[k]==='boolean')){clear();return}
  persist=$('persist').checked=true;record=x.answers;
  $('storage').textContent='체크를 끄면 저장 기록을 지워요. 마지막 답변 뒤 7일이 지나면 다음 방문 때 지워요.';
  topic=order.find(k=>record[k]===false)??order.find(k=>!(k in record))??x.current;
  $('resume').textContent=order.every(k=>record[k])?'세 문제를 모두 맞혔어요. 다시 도전할 수 있어요.':record[topic]===false?'지난번 놓친 문제부터 연습해요.':'풀던 곳에서 이어갑니다.';
  $('return').hidden=false;
 }catch{clear()}
}
function disableSaving(){
 persist=$('persist').checked=false;$('return').hidden=true;
 $('storage').textContent=clear()?'저장된 기록을 지웠어요. 지금부터는 이 화면에만 남아요.':'브라우저 설정에서 이 사이트의 데이터를 지워 주세요.';
}
$('persist').onchange=e=>{
 if(!e.target.checked)return disableSaving();
 persist=true;$('storage').textContent='다음 방문에는 놓친 문제부터 시작해요. 체크를 끄면 기기 기록을 지워요.';remember()
};
$('forget').onclick=()=>{disableSaving();record={};choose('value')};
function progress(){
 const done=Object.values(record),correct=done.filter(Boolean).length;
 $('progress').textContent='정답 '+correct+' / 3';
 $('goals').textContent=done.length?'시도 '+done.length+'개 · 정답 '+correct+'개 · 다시 볼 문제 '+(done.length-correct)+'개':'비밀번호 입력 없이 세 문제를 풀어보세요.';
}
const link=(label,href)=>{const a=document.createElement('a');a.href=href;a.textContent=label;return a};
const text=(tag,s)=>{const el=document.createElement(tag);el.textContent=s;return el};
function amount(lo,hi){return lo===hi?String(lo):lo+'~'+hi}
function describe(){
 const r=book.rounds[topic],{lo,hi,n,members:[a,b]}=r;
 $('count').textContent=amount(lo,hi)+' / '+n;
 $('insight').textContent=names[topic]+' 질문에서 두 이름이 함께 나온 답';
 $('week').textContent=stamp().replaceAll('-','.')+' 시작 주';
 const unique=book.everything.filter(p=>p.hi>=lo);
 const context=book.everything.length+'개 질문별 표기 쌍';
 $('story').textContent='‘'+a.label+'’와 ‘'+b.label+'’가 함께 등장한 응답은 '+names[topic]+' 질문에서 '+(lo===hi?'정확히 ':'')+amount(lo,hi)+'건입니다. '+(lo===hi&&lo>0&&unique.length===1?'세 질문에서 센 표기 쌍 '+book.everything.length+'개 중 '+lo+'건 이상 함께 나올 수 있는 조합은 이 한 쌍뿐이에요.':'두 이름이 다른 질문에서는 얼마나 겹치는지 아래에서 확인하세요.');
 $('chart').replaceChildren();
 for(const k of order){
  const q=book.q[k],x=q.counts[a.label]??0,y=q.counts[b.label]??0,[min,max]=PairLab.bounds(x,y,q.n);
  const row=document.createElement('div'),meter=document.createElement('span');meter.className='meter';meter.setAttribute('aria-hidden','true');
  if(q.n<=25)for(let i=0;i<q.n;i++){const bit=document.createElement('i');bit.className=i<min?'yes':i<max?'maybe':'';meter.append(bit)}
  else meter.textContent='전체 '+q.n+'건';
  row.append(link(names[k]+' ↗','https://www.genrank.com/ko-kr/q/'+q.slug),meter,text('b',amount(min,max)+' / '+q.n),text('small',a.label+' '+x+'건 · '+b.label+' '+y+'건'));$('chart').append(row)
 }
 $('math').textContent=(a.count===n||b.count===n?'한 이름이 '+n+'개 답에 전부 등장하니 다른 이름이 나오는 '+lo+'개 답에는 두 이름이 꼭 함께 있어요.':'전체 '+n+'건에서 각 '+a.count+'건과 '+b.count+'건이므로, 겹치는 수는 적어도 '+lo+'건, 많아도 '+hi+'건입니다.')+' 진한 칸은 확실한 수, 빗금은 더 겹칠 수 있는 범위예요.';
 $('source').textContent='출처 GenRank.com API v2 · '+order.map(k=>names[k]+' 정상 '+book.q[k].n+'건, 제외 '+book.q[k].excluded+'건').join(' / ')+' · '+context+'. 이 문제에서 선택된 쌍과 최솟값·최댓값이 같은 후보는 선택된 쌍을 포함해 '+r.ties+'쌍입니다.';
}
function choose(k,jump=false){
 topic=k;
 const r=book.rounds[topic],task=tasks[r.answer];
 $('num').textContent='0'+(order.indexOf(k)+1)+' / 03';
 $('headline').replaceChildren(task[0],document.createElement('br'),task[1]);
 $('context').textContent=r.answer==='proton'&&!r.members.some(m=>m.id==='bitwarden')?'가족 요금제에서 제외해도 공유 보관함 멤버 자격이 남는다고 안내하는 서비스는 어디일까요?':task[2];

 document.querySelectorAll('[data-topic]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.topic===k)));
 $('result').hidden=true;$('prompt').textContent='열쇠 하나를 골라 보세요';$('pickers').replaceChildren();
 r.members.forEach((m,i)=>{
  const b=document.createElement('button');b.className='key';b.id='key'+i;b.type='button';b.innerHTML=artwork(i);
  const tag=text('span',shorten(m.label));tag.className='label';b.append(tag,text('small',tasks[m.id][3]));b.onclick=()=>reveal(m.id);
  $('pickers').append(b)
 });
 describe();progress();
 if(jump){$('headline').focus({preventScroll:true});document.querySelector('.layout').scrollIntoView({block:'start'})}
}
function reveal(id){
 const r=book.rounds[topic],ok=id===r.answer;record[topic]=ok;remember();progress();
 $('lessons').replaceChildren();let label;
 r.members.forEach((m,i)=>{
   const b=$('key'+i),win=m.id===r.answer;
   if(win)label=m.label;
   b.disabled=true;b.classList.toggle('good',win);b.classList.toggle('miss',!win&&m.id===id);
   b.querySelector('small').textContent=win?'✓ 정답':m.id===id?'내가 고른 열쇠':'다른 열쇠';
   const p=product[m.id],lesson=document.createElement('article');
   lesson.append(text('h3',p.name),text('p',p.share.text),link(p.share.source+' ↗',p.share.url));$('lessons').append(lesson)
 });
 $('verdict').textContent=(ok?'맞았어요. ':'정답은 ')+label+(ok?'':'입니다.');
 $('prompt').textContent=ok?'정답이에요. 아래에서 확인하세요.':'두 열쇠의 차이를 확인하세요.';
 const [a,b]=r.members;
 $('match').href='compare/index.html?'+new URLSearchParams({a:a.id,b:b.id,q:topic,case:'share',la:a.label,lb:b.label});
 const next=order.find(k=>!(k in record))??order.find(k=>!record[k]);
 $('next').textContent=next?(next in record?'다시 도전 · ':'다음 · ')+names[next]+' →':'둘이 나눌 정리표 뽑기 →';
 $('next').onclick=()=>{if(next)choose(next,true);else location.assign('tickets.html')};
 $('result').hidden=false;$('verdict').focus({preventScroll:true});$('result').scrollIntoView({block:'nearest'});
}
for(const b of document.querySelectorAll('[data-topic]'))b.onclick=()=>choose(b.dataset.topic);
$('redo').onclick=()=>choose(topic,true);
restore();choose(topic);
let checking=false;
async function check(){
 if(checking)return;checking=true;$('refresh').disabled=true;
 const controller=new AbortController(),slow=setTimeout(()=>{$('network').textContent='집계 확인이 길어집니다. 지금 보이는 자료로 계속할 수 있어요.'},1300);
 const stop=setTimeout(()=>controller.abort(),5500);
 try{
  $('network').textContent='같은 사이트에 새 집계가 있는지 확인 중입니다.';
  const res=await fetch('./week.json',{signal:controller.signal,cache:'no-store',mode:'same-origin',credentials:'omit',redirect:'error'});
  if(!res.ok)throw Error('누락');
  const update=PairLab.analyze(await res.json(),rules);
  if(update.q.value.week<stamp())throw Error('이전 주차');
  if(update.q.value.week>stamp()){
   $('network').textContent='새 주차가 배포됐어요. 연습을 처음부터 다시 열 수 있어요.';
   $('refresh').textContent='새 주차로 시작';
   $('refresh').onclick=()=>{const wanted=persist;book=update;record={};topic='value';$('return').hidden=true;restore();if(wanted)remember();choose(topic,true);$('refresh').onclick=check;$('refresh').textContent='배포본 재확인';$('network').textContent='새 질문별 집계를 불러왔어요.'};
  }else $('network').textContent='현재 배포된 집계를 확인했습니다. 실시간 순위는 제공하지 않아요.';
 }catch(e){$('network').textContent=(controller.signal.aborted?'응답 시간이 지났습니다.':'새 집계를 확인하지 못했습니다.')+' '+stamp()+' 시작 주 자료로 계속합니다.'}
 finally{clearTimeout(slow);clearTimeout(stop);checking=false;$('refresh').disabled=false}
}
if(/^https?:$/.test(location.protocol)){
 $('refresh').hidden=false;$('refresh').onclick=check;check();
}else $('network').textContent='오프라인 실습 · 이 파일에 담긴 주차별 집계를 사용합니다.';
