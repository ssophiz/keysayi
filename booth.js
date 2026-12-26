// Two dated, human-readable citations. No raw responses, customer input or credentials.
const facts47={
 copy:{
 name:'보낸 사본',model:'네이버 AI 브리핑',
 shown:'1Password와 Google 비밀번호 관리자가 한 답에 함께 나왔습니다.',
 question:'동생이 가족 그룹을 떠났어요. 어제 Chrome으로 보낸 사본은 어떻게 될까요?',
 title:'집을 나가도 사본은 따로 확인해요.',
 scope:'Android용 Chrome은 받은 사람의 Google 계정에 사본을 저장해요. 가족 탈퇴로 사본을 회수했다고 볼 수 없어요. 1Password의 가족 구성원 제거는 해당 공유 항목 접근을 끊어요.',
 steps:[['Android용 Chrome으로 보낸 항목은 원래 서비스에서 비밀번호를 바꿔요.','로그인된 기기와 다른 로그인 수단도 확인해요.'],['독립 후 쓸 서비스는 내 계정으로 옮겨요.','받아 둔 사본의 위치를 확인하고 필요 없는 사본을 정리해요.']]},
 plan:{
 name:'가족 요금제',model:'ChatGPT',
 shown:'1Password Families와 Proton Pass Family가 한 답에 함께 나왔습니다. API의 1Password Family는 표기가 달라 별개로 표시합니다.',
 question:'동생을 가족 요금제에서 뺐어요. 어제 열리던 공유 보관함도 같이 닫혔을까요?',
 title:'요금제와 보관함은 따로 확인해요.',
 scope:'Proton Pass의 가족 요금제에서 빠져도 기존 공유 보관함은 계속 열려요. 1Password에서 관리자가 구성원을 제거하면 해당 가족 계정의 공유 항목에 접근할 수 없어요.',
 steps:[['Proton Pass에서 공유한 보관함마다 구성원을 확인하고 필요한 권한만 회수해요.','1Password 가족 구성원을 제거하기 전에 개인 항목을 옮길 계획부터 확인해요.'],['1Password에서 제거되면 공유하지 않은 개인 항목을 30일 안에 새 계정으로 옮겨요.','따로 복사한 정보와 남아 있는 로그인은 별도로 확인해요.']]}
};
const mark47={copy:[false,false,false,false],plan:[false,false,false,false]};
function currentEvidence47(){
 return q.week==='2026-12-20'&&q.slug==='password-managers-families-ko'&&q.n===5&&q.excluded===1&&q.counts['1Password']===3&&q.counts['Google 비밀번호 관리자']===3&&q.counts['1Password Family']===2&&q.counts['Proton Pass Family']===2
}
function update47(){
 const cited=currentEvidence47(),item=facts47[story],copy=story==='copy';
 $('chipCopy').setAttribute('aria-pressed',copy);$('chipPlan').setAttribute('aria-pressed',!copy);
 $('kind47').textContent='이사하는 날 · '+item.name;
 $('code47').textContent=copy?'NO. 01':'NO. 02';
 $('line47').textContent=item.question;
 $('stamp47').textContent=q.week.replaceAll('-','.')+' 집계';
 $('clueTitle').innerHTML=cited?'같은 답에 나온 두 앱,<br> 공유도 똑같이 끝날까?':'두 앱의 공유 방식,<br> 어떻게 다를까?';
 $('ribbon47').replaceChildren();
 const [a,b]=pairs[story].map(s=>q.counts[s]||0),n=q.n;
 for(const label of pairs[story]){
  const ct=q.counts[label]||0,tag=document.createElement('div'),title=document.createElement('strong'),score=document.createElement('span'),bar=document.createElement('div');
  tag.className='tag47';title.textContent=label;score.textContent=ct>0?ct+' / '+n+'건':'집계 없음';tag.append(title,score);bar.className='bar47';bar.setAttribute('aria-hidden','true');
  if(n<=20&&ct){for(let j=0;j<n;j++){let x=document.createElement('i');if(j<ct)x.className='on';bar.append(x)}tag.append(bar)}
  $('ribbon47').append(tag)
 }
 $('cite47').textContent=cited?'공개 답변 확인 · '+item.model+'에서 '+item.shown:'선택한 주차의 개별 답변은 대조하지 않았습니다.';
 const lo=Math.max(0,a+b-n),hi=Math.min(a,b);
 $('bound47').textContent=(a&&b?'API 집계로 본 두 표기의 겹침은 '+(lo===hi?lo+'건':lo+'~'+hi+'건')+'입니다. 막대는 각각의 언급 수로, 같은 위치가 같은 답을 뜻하지 않습니다.':'두 표기가 모두 확인될 때만 겹치는 범위를 계산합니다.')+' 언급은 보안 평가가 아닙니다.';
 $('origin47').href='https://www.genrank.com/ko-kr/q/'+q.slug;
 $('origin47').textContent='출처 GenRank.com · '+(cited?'AI별 답변 확인':'가족용 질문')+' ↗';
 $('paper47').hidden=true;$('clue47').hidden=false;$('verb47').textContent='둘이 나눌 정리표 뽑기';$('passes47').replaceChildren()
}
function count47(){
 const x=mark47[story].filter(Boolean).length;
 $('checked47').textContent=x+' / 4  직접 확인'+(x===4?' · 점검 끝':'')
}
function receipt47(){
 const meta=facts47[story];
 $('clue47').hidden=true;$('paper47').hidden=false;$('serial47').textContent='KEYSAYI   /   '+meta.name;
 $('t47').textContent=meta.title;$('scope47').textContent=meta.scope;
 $('passes47').replaceChildren();
 for(let j=0;j<2;j++){
  const role=j?'독립하는 사람':'공유를 관리하는 사람',letter=j?'B':'A';
  const sec=document.createElement('section');sec.className='strip47';
  sec.innerHTML='<div class="tight47"><h3><b>'+letter+'</b>'+role+'</h3><button type="button" aria-label="'+role+' 정리표 파일 저장">한 장 저장</button></div>';
  const save=sec.querySelector('button');save.onclick=()=>{
   const txt=['키사이  /  '+meta.name+'  /  '+role,'',meta.title,meta.scope,'',...meta.steps[j].map(s=>'[ ] '+s),'','가상 연습입니다. 실제 비밀번호나 계정 정보를 이 문서에 적지 마세요.','제품별 근거 확인  2026.12.26',...Array.from(document.querySelectorAll('.notes .note p:not([hidden]) a'),a=>a.textContent.replace(' ↗','')+'  '+a.href)].join('\r\n')+'\r\n';
   const file=document.createElement('a');file.download='share-check-'+letter+'.txt';
   file.href=URL.createObjectURL(new Blob(['\uFEFF'+txt],{type:'text/plain;charset=utf-8'}));document.body.append(file);file.click();file.remove();setTimeout(()=>URL.revokeObjectURL(file.href),1800)
  };
  meta.steps[j].forEach((s,r)=>{
   let row=document.createElement('label'),box=document.createElement('input'),t=document.createElement('span');
   box.type='checkbox';box.checked=mark47[story][2*j+r];t.textContent=s;box.onchange=()=>{mark47[story][2*j+r]=box.checked;count47()};row.append(box,t);sec.append(row)
  });
  $('passes47').append(sec)
 }
 count47();$('verb47').textContent='정리표 다시 보기';$('t47').focus({preventScroll:true});
 if(matchMedia('(max-width:720px)').matches||$('paper47').getBoundingClientRect().top<0)$('paper47').scrollIntoView({block:'start'});
}
$('issue').onclick=receipt47;
$('cancel47').onclick=()=>{update47();$('issue').focus()};
$('chipCopy').onclick=()=>setStory('copy');$('chipPlan').onclick=()=>setStory('plan');
$('print47').onclick=()=>window.print();update47();
