'use strict';
const $=id=>document.getElementById(id);
const el=(tag,cls,s)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(s!==undefined)e.textContent=s;return e};
const link=(url,s)=>{const a=el('a','',s);a.href=url;a.target='_blank';a.rel='noopener noreferrer';return a};
let demo=!snapshot&&!guideMode,readingGuide=guideMode,localFile=null;
const example={
 family:{question:'가족이 함께 쓰기 좋은 비밀번호 관리자는?',n:8,counts:{'예시 A':7,'예시 B':6,'예시 C':4,'예시 D':2}},
 trust:{question:'가장 신뢰할 수 있는 비밀번호 관리자는?',n:8,counts:{'예시 B':7,'예시 D':6,'예시 A':3,'예시 C':2}},
 value:{question:'가성비 좋은 비밀번호 관리자는?',n:8,counts:{'예시 C':8,'예시 A':4,'예시 D':3,'예시 B':2}}
};
let data=snapshot?.questions??example;
const guideQuestions={
 family:{url:'password-managers-families-ko',title:'가족이 함께 쓰기 좋은 비밀번호 관리자는?',label:'요금제에서 뺐는데도 볼 수 있을까요?',note:'Proton Pass는 가족 요금제에서 빠져도 보관함 공유가 이어질 수 있어요. Bitwarden은 조직에서 제외한 뒤에도 오프라인 사본을 확인해야 합니다.',pair:['proton','bitwarden'],mode:'share',tip:'가족 목록에서 지운 뒤 공유 보관함에도 이름이 남아 있는지 보세요.'},
 trust:{url:'trusted-password-managers-ko',title:'가장 신뢰할 수 있는 비밀번호 관리자는?',label:'누가 계정을 되찾도록 도울 수 있나요?',note:'Apple 복구 연락처는 본인 계정에 들어가지 않고도 코드를 알려 줄 수 있어요. 1Password 가족 계정은 가족 관리자가 복구 절차에 참여합니다.',pair:['apple','1password'],mode:'recover',tip:'내가 휴대폰을 잃어버리면 누구에게 연락할지 정해 두세요.'},
 value:{url:'password-managers-offer-value-ko',title:'가성비 좋은 비밀번호 관리자는?',label:'미리 준비할 복구 수단은 무엇일까요?',note:'Bitwarden의 긴급 연락처는 유료 이용자가 지정합니다. Proton은 미리 저장해 둔 복구 문구로 계정과 데이터를 복구할 수 있어요.',pair:['bitwarden','proton'],mode:'recover',tip:'비용을 비교할 때는 현재 요금제에서 쓸 수 있는 복구 수단도 확인하세요.'}
};
const products=Object.fromEntries(evidence.map(p=>[p.id,p]));
const action={
 '1password':[['개인 항목부터 옮기기','삭제 전 개인 항목을 옮길 사람과 날짜를 정했나요?'],['다른 관리자의 도움','복구를 마쳐 줄 다른 가족 관리자가 있나요?']],
 bitwarden:[['오프라인 사본 확인','조직에서 내보낸 뒤 오프라인 기기의 사본도 고려했나요?'],['긴급 연락처 미리 지정','유료 플랜에서 긴급 권한의 범위와 대기 기간을 정했나요?']],
 apple:[['기존 암호가 남을 수 있어요','그룹에서 제외한 뒤 해당 사이트의 암호를 바꿨나요?'],['본인만 계정에 접근','필요할 때 연락할 수 있는 복구 연락처를 정했나요?']],
 google:[['전송된 사본 확인','보낸 사본이 더 이상 통하지 않도록 해당 암호를 바꿨나요?'],['수락 후 7일 대기','복구 연락처가 초대를 수락했고 7일이 지났나요?']],
 proton:[['보관함 권한은 따로 확인','가족 요금제를 바꾼 뒤 공유 보관함의 권한도 확인했나요?'],['복구 문구 미리 보관','필요할 때 본인이 12단어 복구 문구를 찾을 수 있나요?']],
 dashlane:[['초대를 수락했는지 확인','초대 취소와 공유 권한 회수 중 알맞은 절차를 마쳤나요?'],['키와 본인 확인이 모두 필요','복구 키를 미리 보관하고 본인 확인 수단도 갖췄나요?']],
 nordpass:[['항목 소유자 확인','현재 항목 소유자가 권한을 회수했나요?'],['복구 코드 미리 보관','계정을 만들 때 보관한 복구 코드의 위치를 기억하나요?']]
};
let question='family',scenario='share',pair=['proton','bitwarden'],all=false;
const active=(node,k)=>$(node).querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.key===k)));
const labels={family:'가족 공유',trust:'신뢰도',value:'가성비'};
function journal(){
 if(readingGuide||demo)return;
 const keys=['family','trust','value'],allNames=new Set(keys.flatMap(k=>Object.keys(data[k].counts)));
 const rows=[...allNames].map(name=>{
  const values=keys.map(k=>Object.hasOwn(data[k].counts,name)?data[k].counts[name]:0);
  return {name,values,delta:values[0]/data.family.n-values[1]/data.trust.n,item:match(name)}
 }).filter(r=>r.item);
 rows.sort((a,b)=>b.delta-a.delta||a.name.localeCompare(b.name,'ko'));
 const a=rows[0],b=[...rows].reverse().find(t=>a&&t.item.id!==a.item.id);
 if(!a||!b||a.delta<=0||b.delta>=0){$('journal').hidden=true;return}
 $('journal').hidden=false;
 $('edition').textContent=(localFile?'내 집계 파일':'GenRank.com API')+'  ·  '+data.family.week.replaceAll('-','.')+' 시작 주';
 $('jtitle').textContent='가족용으로 물었을 때와 신뢰도를 물었을 때';
 $('jbody').textContent='‘'+a.name+'’ 표기는 가족용 질문에서 '+data.family.n+'건 중 '+a.values[0]+'건, 신뢰도 질문에서 '+data.trust.n+'건 중 '+a.values[1]+'건 나왔어요. ‘'+b.name+'’ 표기는 반대로 신뢰도 질문에 더 자주 등장했어요.';
 $('jhead').replaceChildren(el('th','','제품명'));
 keys.forEach(k=>{
  const th=el('th');th.scope='col';th.append(link('https://www.genrank.com/ko-kr/q/'+encodeURIComponent(data[k].slug),labels[k]));$('jhead').append(th);
 });
 $('jrows').replaceChildren();
 [a,b].forEach(row=>{
  const tr=el('tr'),title=el('th','',row.name);title.scope='row';tr.append(title);
  const peak=Math.max(...keys.map((k,i)=>row.values[i]/data[k].n));
  keys.forEach((k,i)=>{const n=row.values[i],d=data[k].n;tr.append(el('td',n===0?'missing':n/d===peak?'peak':'',n+'/'+d))});
  $('jrows').append(tr);
 });
 $('usePair').textContent='두 앱에서 공유를 끝내면?';
 $('usePair').onclick=()=>{pair=[a.item.id,b.item.id];scenario='share';question='family';all=false;refresh();
 $('a').focus({preventScroll:true});$('comparetitle').scrollIntoView({block:'start'})};
}
const sortRows=q=>Object.entries(q.counts).sort((a,b)=>b[1]-a[1]||a[0].localeCompare(b[0],'ko'));
const match=label=>evidence.find(p=>[p.name,...p.aliases].some(x=>x.toLowerCase()===label.toLowerCase()));
const ratio=(num,q)=>Math.round(100*num/q.n);
const labelFor=(q,id)=>sortRows(q).find(([label])=>match(label)?.id===id);
function renderGuide(){
 const g=guideQuestions[question];
 $('qtitle').textContent='가족끼리 먼저 묻고 싶은 것';
 $('datastatus').textContent='공식 질문';
 $('datacaption').textContent='궁금한 주제를 고르면 두 제품의 사례가 나옵니다.';
 $('question').textContent=g.title;
 $('qmeta').replaceChildren(link('https://www.genrank.com/ko-kr/q/'+g.url,'GenRank.com에서 실제 답변 보기'));
 const box=el('div','guideCard');box.setAttribute('role','listitem');
 const actionButton=el('button','',g.pair.map(id=>products[id].name).join(' · ')+' 비교');
 actionButton.onclick=()=>{
  if(pair[0]!==g.pair[0]||pair[1]!==g.pair[1]||scenario!==g.mode){pair=[...g.pair];scenario=g.mode;renderProducts();renderPlan()}
  $('a').focus({preventScroll:true});$('comparetitle').scrollIntoView({block:'start'});
 };
 box.append(el('h3','',g.label),el('p','',g.note),actionButton);
 $('plot').setAttribute('aria-label','공식 도움말에서 고른 확인 사례');$('plot').replaceChildren(box);
 $('more').hidden=true;
 $('moment').replaceChildren(el('b','','가족과 확인할 점'),document.createTextNode(g.tip));
 $('countsInfo').hidden=true;
}
function renderChart(){
 active('questions',question);
 if(readingGuide)return renderGuide();
 $('qtitle').textContent='질문별 AI 언급 횟수';$('countsInfo').hidden=false;
 $('plot').setAttribute('aria-label','질문에 답한 정상 AI 응답 중 표기별 언급 횟수');
 const q=data[question], rows=sortRows(q);
 $('origin').replaceChildren();
 if(!demo)$('origin').append(link('https://www.genrank.com/ko-kr/q/'+encodeURIComponent(q.slug),'GenRank.com 질문 원문'));
 $('datastatus').textContent=demo?'가상 예시':(localFile?'내 파일 · ':'')+q.week.replaceAll('-','.')+' 주';
 $('datastatus').classList.toggle('example',demo);
 $('datacaption').textContent=demo?'API 연결 전입니다. A~D는 실제 제품과 무관한 가상 자료입니다.':'밑줄 친 제품을 누르면 첫 번째 비교 칸에 넣습니다. 선택을 바꾸면 체크가 초기화됩니다.';
 $('question').textContent=q.question;
 $('qmeta').textContent=(demo?'가상 ':'정상 ')+'응답 '+q.n+'건 중 언급한 응답 수'+(q.excluded?' · 빈 응답·실패 '+q.excluded+'건 제외':'');
 const plot=$('plot');plot.replaceChildren();
 for(const [name,count] of rows.slice(0,all?rows.length:5)){
   const p=match(name);
   const row=el('div','plotline');row.setAttribute('role','listitem');
   const title=el(p?'button':'div','plabel',name);
   if(p){
    title.setAttribute('aria-label',name+' · '+p.name+' 제품군을 첫 번째 칸에서 확인');
    title.onclick=()=>{
     if(pair[0]!==p.id)changeProduct(0,p.id);
     $('a').focus({preventScroll:true});
     $('comparetitle').scrollIntoView({block:'start'});
    }
   }
   if(p&&pair.includes(p.id))title.append(el('span','move','비교 중'));
   let track=el('div','track'+(p&&pair.includes(p.id)?' lit':''));
   const bar=el('i','bar');bar.style.width=(count*100/q.n)+'%';track.append(bar);
   const c=el('span','count',count+'/'+q.n);
   row.append(title,track,c);plot.append(row);
 }
 $('more').hidden=rows.length<=5;$('more').textContent=all?'다섯 항목만 보기':'표기 '+rows.length+'개 모두 보기';
 const rel=question==='family'?'trust':'family',ref=data[rel];
 const diffs=rows.map(([name,n])=>({name,n,m:Object.hasOwn(ref.counts,name)?ref.counts[name]:0})).sort((u,v)=>Math.abs(v.n/q.n-v.m/ref.n)-Math.abs(u.n/q.n-u.m/ref.n));
 const {name,n,m}=diffs[0];
 $('moment').replaceChildren(el('b','',name+'의 언급 비율'),document.createTextNode(labels[question]+' 질문은 '+n+'/'+q.n+'건('+ratio(n,q)+'%), '+labels[rel]+' 질문은 '+m+'/'+ref.n+'건('+ratio(m,ref)+'%)입니다. '+(demo?'제품명과 수치는 모두 가상입니다.':'두 질문의 측정 주는 같습니다.')));
 $('method').textContent=demo?'시연용 수치는 집계 방식을 설명하기 위해 만들었습니다. 실측 결과로 사용하지 마세요.':(localFile?'사용자가 불러온 파일의 조회일은 '+localFile.date+'입니다. 파일의 출처는 별도로 확인하세요.':'한국어 지수의 '+q.week+' 시작 주 데이터를 '+snapshot.date+'에 공식 API로 조회했습니다.')+' 정상 응답의 답변 항목만 셉니다. 그래프는 언급 횟수순이며 동률일 때 이름순입니다. 요약에는 이 질문에 등장한 표기 중 두 질문의 언급 비율 차이가 가장 큰 하나를 보여 줍니다.';
 $('qurl').replaceChildren(link(demo?'https://www.genrank.com/ko-kr/c/software-security-passwords':'https://www.genrank.com/ko-kr/q/'+encodeURIComponent(q.slug),'GenRank.com에서 원자료 보기'));
}
function changeProduct(which,id){
 const j=1-which;
 if(id===pair[j])pair[j]=pair[which];
 pair[which]=id;refresh();
}
['a','b'].forEach((k,i)=>{
 evidence.forEach(item=>$(k).add(new Option(item.name,item.id)));
 $(k).onchange=()=>changeProduct(i,$(k).value);
});
function renderProducts(){
 active('scenario',scenario);
 const q=data?.[question];
 document.querySelectorAll('.box').forEach((box,i)=>{
   const item=products[pair[i]],src=item[scenario], row=q&&labelFor(q,item.id);
   box.querySelector('select').value=item.id;
   box.querySelector('.printname').textContent=item.name;
   box.querySelector('.tag').textContent=(demo||readingGuide)?'공식 도움말':row?row[0]+' · '+row[1]+'/'+q.n+'건 언급':'일치하는 표기 없음';
   box.querySelector('.fact').textContent=action[item.id][Number(scenario==='recover')][0];
   box.querySelector('.text').textContent=src.text;
   const a=box.querySelector('a');a.textContent=src.source;a.href=src.url;
 });
 $('caution').textContent=scenario==='share'?'이미 받은 암호로 로그인할 수도 있어요. 더 이상 함께 쓰지 않는 계정이라면 해당 사이트에서 암호도 바꾸세요.':'계정에 다시 로그인해도 저장된 항목까지 돌아오는지는 제품마다 다릅니다. 복구 코드나 문구는 이 페이지나 공유 메모에 적지 마세요.';
 $('stamp-info')?.remove();
 if(!demo&&!readingGuide){const detail=el('div','hint','제품명이 여러 가지로 나오면 가장 자주 나온 이름 하나만 표시해요. 요금제별 횟수는 따로 셉니다.');detail.id='stamp-info';$('caution').parentNode.after(detail)}
}
function progress(){
 const checks=[...$('tasks').querySelectorAll('input')];
 $('progress').textContent=checks.filter(c=>c.checked).length+' / '+checks.length+' 확인';
}
function renderPlan(){
 const choice=Number(scenario==='recover');
 const rows=pair.map(id=>[products[id].name,action[id][choice][1]]);
 rows.push(choice?['가족과 미리 연습하기','복구 문구의 내용을 공개하지 않고 누가 어떻게 도울지 정했나요?']:['공유 종료 확인','사용하던 사이트에서 가족이 계속 쓸 계정과 분리할 계정을 구분했나요?']);
 $('plantitle').textContent=choice?'계정을 잃어버리기 전에':'공유를 끝내기 전에';
 $('tasks').replaceChildren();
 rows.forEach(([name,tip])=>{
  let label=el('label','task'),input=el('input'),desc=el('span');input.type='checkbox';
  desc.append(el('b','',name),el('span','',tip));label.append(input,desc);input.onchange=()=>{progress();$('announce').textContent=''};$('tasks').append(label);
 });progress();$('announce').textContent='';
}
function updateLink(){
 $('permalink').replaceChildren();
 const url=new URL('https://keysayi.ssophiz.chatgpt.site/');
 url.search=new URLSearchParams({a:pair[0],b:pair[1],q:question,case:scenario}).toString();
 $('shareLink').onclick=async()=>{
  $('permalink').replaceChildren(link(url.href,url.href));
  try{await navigator.clipboard.writeText(url.href);$('announce').textContent='두 제품과 상황이 담긴 링크를 복사했어요. 체크 상태와 내 파일은 빠집니다.'}
  catch{$('announce').textContent='아래 주소를 복사하세요. 체크 상태와 내 파일은 빠집니다.'}
 };
}
function refresh(){journal();renderChart();renderProducts();renderPlan();updateLink()}
$('questions').onclick=e=>{const k=e.target.dataset.key;if(!k||question===k)return;question=k;all=false;renderChart();renderProducts();updateLink();$('announce').textContent=''};
$('scenario').onclick=e=>{const k=e.target.dataset.key;if(!k||k===scenario)return;scenario=k;renderProducts();renderPlan();updateLink()};
$('more').onclick=()=>{all=!all;renderChart();if(!all)$('qtitle').scrollIntoView({block:'nearest'})};
$('reset').onclick=()=>{renderPlan();$('announce').textContent='체크를 해제했습니다.'};
$('download').onclick=()=>{
 const lines=['키사이 · '+$('plantitle').textContent,'공식 도움말 확인일 2026.12.26','',...Array.from($('tasks').children).map(c=>(c.querySelector('input').checked?'[✓] ':'[ ] ')+c.querySelector('b').textContent+' · '+c.querySelector('span span').textContent),'',$('caution').textContent];
 for(const id of pair){const item=products[id],ref=item[scenario];lines.push('',item.name,ref.text,ref.url)}
 lines.push('','개인정보나 비밀번호를 이 메모에 덧붙이지 마세요.');
 const url=URL.createObjectURL(new Blob(['\ufeff',lines.join('\r\n')],{type:'text/plain;charset=utf-8'}));
 const a=el('a');a.href=url;a.download='키사이_'+(scenario==='share'?'공유종료':'계정복구')+'.txt';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),4000);
 $('announce').textContent='메모에 설명과 출처, 체크한 내용을 담았습니다.';
};
$('print').onclick=()=>window.print();
function acceptAggregate(obj){
 const validDate=x=>typeof x==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(x)&&new Date(x).toISOString().slice(0,10)===x;
 const keys=(o,k)=>o&&Object.getPrototypeOf(o)===Object.prototype&&Object.keys(o).sort().join(',')===k;
 if(!keys(obj,'api,date,questions')||obj.api!=='GenRank.com v2'||!validDate(obj.date)||!keys(obj.questions,'family,trust,value'))return false;
 const dates=new Set();
 for(const [k,q] of Object.entries(obj.questions)){
  if(!keys(q,'counts,excluded,n,question,slug,week')||!validDate(q.week)||new Date(q.week).getUTCDay()!==0||q.week>obj.date)return false;
  dates.add(q.week);
  if(q.slug!==guideQuestions[k].url||q.question!==guideQuestions[k].title||!Number.isInteger(q.n)||q.n<1||q.n>10000||!Number.isInteger(q.excluded)||q.excluded<0)return false;
  if(!q.counts||Object.getPrototypeOf(q.counts)!==Object.prototype||!Object.keys(q.counts).length||Object.keys(q.counts).length>500)return false;
  for(const [name,n] of Object.entries(q.counts))if(!name.trim()||name.length>100||/[<>@_]|https?:|constructor|prototype|[\u0000-\u001f]/i.test(name)||!Number.isInteger(n)||n<1||n>q.n)return false;
 }
 return dates.size===1;
}
$('importFile').onchange=async e=>{
 const file=e.target.files[0];if(!file)return;
 try{
  if(file.size>100000||!file.name.endsWith('.json'))throw Error();
  const obj=JSON.parse(await file.text());if(!acceptAggregate(obj))throw Error();
  localFile=obj;demo=false;readingGuide=false;data=obj.questions;all=false;
  document.querySelector('.intro').textContent='내 집계 파일에서 질문별 언급 횟수를 살펴보고, 두 제품의 공식 도움말을 비교하세요.';
  journal();renderChart();renderProducts();$('fileFeedback').textContent='내 파일에서 세 질문을 읽었습니다. 파일의 출처를 확인하세요.';
  $('qtitle').scrollIntoView({block:'center'});
 }catch{$('fileFeedback').textContent='표시할 수 없는 파일입니다. 공식 집계 도구로 생성한 같은 주의 세 질문 파일인지 확인하세요.'}
 finally{e.target.value=''}
};
if(readingGuide){
 document.querySelector('.intro').textContent='가족 요금제를 나가도 예전에 받은 암호는 남아 있을 수 있어요. 우리 가족이 쓰는 앱에서는 어떤지 확인해 보세요.';
}
const initial=new URLSearchParams(location.search);
if(Object.hasOwn(products,initial.get('a'))&&Object.hasOwn(products,initial.get('b'))&&initial.get('a')!==initial.get('b'))pair=[initial.get('a'),initial.get('b')];
if(Object.hasOwn(labels,initial.get('q')))question=initial.get('q');
if(initial.get('case')==='recover')scenario='recover';
if(location.protocol==='file:')document.querySelectorAll('.indexnav a').forEach(a=>a.href=new URL(a.getAttribute('href'),'https://keysayi.ssophiz.chatgpt.site/').href);
refresh();
