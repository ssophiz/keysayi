'use strict';
const $=id=>document.getElementById(id),q=__FAMILY__,pairs=__CASES__;
const params=new URLSearchParams(location.search);
if(params.has('a')&&params.has('b')){
 const target=new URL('compare/index.html',location.href);
 for(const key of ['a','b','q','case','la','lb'])if(params.has(key))target.searchParams.set(key,params.get(key));
 location.replace(target.href);
}
const initialStory=Object.hasOwn(pairs,params.get('story'))?params.get('story'):__FIRST__;
let story=initialStory;
const details={
 copy:[
  ['사본도 따라 사라질까요?','1Password에서는 관리자가 구성원을 제거합니다. Android용 Chrome에서 이미 사본을 받은 동생은 Google 가족 그룹을 떠납니다.','가족 계정 이용 중','사본을 받은 상태'],
  ['사본은 따로 확인하세요.','1Password의 해당 가족 계정에서는 공유 항목을 더 열 수 없습니다. Chrome은 사본을 상대 계정에 저장합니다. 가족 그룹 탈퇴만으로 공유가 끝났다고 볼 수 없어요.','공유 항목 접근 종료','사본은 별개로 저장'],
  ['원래 서비스의 암호를 바꾼다면?','비밀번호를 바꿨다고 가정한 화면입니다. 이미 로그인한 기기와 다른 로그인 수단도 해당 서비스에서 확인하세요.','공유 항목 접근 종료','기존 기기도 따로 확인']
 ],
 plan:[
  ['어느 쪽 문이 닫힐까요?','1Password에서는 관리자가 동생을 가족에서 제거하고, Proton Pass에서는 동생을 가족 요금제에서 뺍니다.','가족 계정 이용 중','가족 요금제 이용 중'],
  ['한쪽은 아직 열려 있어요.','1Password의 공유 항목은 더 열 수 없습니다. Proton Pass는 무료 요금제로 바뀌어도 기존 공유 보관함을 열 수 있어요. 이 보관함에서 동생의 권한을 따로 거둬 볼까요?','가족 구성원 제거','무료 요금제로 전환'],
  ['이제 두 문이 닫혔어요.','이번에 권한을 거둔 두 보관함의 접근이 끊겼습니다. 미리 복사한 비밀번호나 이미 로그인한 기기는 별도로 확인해야 합니다.','공유 항목 접근 종료','해당 보관함 권한 회수']
 ]
};
function stage(n,focus=true){
 const c=story==='copy', [title,caption,one,right]=details[story][n];
 document.body.dataset.stage=['start','left','revoked'][n];document.body.dataset.story=story;
 $('index').textContent='0'+(n+1)+' / 03';$('question').textContent=title;$('caption').textContent=caption;
 $('oneText').textContent=one;$('protonText').textContent=right;
 $('one').classList.toggle('lock',n>0);$('proton').classList.toggle('lock',n===2&&!c);
 $('oneState').textContent=n?'접근 끊김':'접근 가능';
 $('protonState').textContent=(c?['사본 저장','사본 확인 필요','암호 변경 가정']:['접근 가능','접근 유지','접근 끊김'])[n];
 $('protonState').nextElementSibling.textContent=c?'전송된 비밀번호':'가족 공유 보관함';
 $('rightName').textContent=c?'Google 비밀번호 관리자':'Proton Pass';
 $('revoke').firstChild.nodeValue=c?'해당 서비스의 암호 바꿔 보기':'보관함 권한도 회수해 보기';
 $('restart').hidden=!n;$('leave').hidden=n!==0;$('revoke').hidden=n!==1;$('after').hidden=n!==2;
 $('status').textContent='';
 if(focus)$(['leave','revoke','date'][n]).focus({preventScroll:true});
}
function answerDiagram(){
 const [left,right]=pairs[story],a=q.counts[left],b=q.counts[right],n=q.n;
 const lo=Math.max(0,a+b-n),hi=Math.min(a,b);
 $('logic').hidden=!(a&&b);
 $('sourceCalc').textContent=(a&&b)?('정상 응답 '+n+'건 중 '+left+' '+a+'건, '+right+' '+b+'건. 두 이름이 함께 나온 응답은 '+(lo===hi?lo+'건입니다.':'최소 '+lo+'건, 최대 '+hi+'건입니다.')):'이번 주에는 두 이름이 모두 확인되지 않아 공식 도움말 사례만 보여줍니다.';
 $('sStatus').textContent=q.excluded+'건 제외';
 $('pool').textContent='가족용 질문에서 공유 방식이 다른 두 쌍을 골라, 함께 나온 응답 수의 최솟값이 큰 쌍부터 보여줍니다. 제품 표기와 가족 요금제 표기를 따로 셉니다. '+Object.entries(q.counts).map(([s,k])=>s+' '+k+'/'+n).join(', ')+'.';
 const age=Date.now()+9*3600000-Date.parse(q.week+'T00:00:00Z');
 $('stale').textContent=age>=7*86400000?'이전 주 집계입니다. 측정 주를 확인하세요.':age<0?'기기 날짜를 확인하세요.':'측정 주는 한국 시각 일요일에 시작합니다.';
 const range=$('bound');range.min=lo;range.max=hi;range.value=lo;range.disabled=hi===lo;
 function draw(){
  const v=Number(range.value);$('matrix').replaceChildren();
  $('outcome').textContent='함께 나온 답 '+v+(lo===hi?'건 확정':'건으로 가정');$('move').textContent='가상 배치';
  $('explain').textContent=(lo>0?a+' + '+b+' = '+(a+b)+'번을 '+n+'칸에 놓으면 적어도 '+lo+'칸은 겹칩니다.':'두 표기가 한 번도 겹치지 않았을 가능성도 있어요.')+(lo===hi?' 건수는 하나로 정해집니다. 개별 응답의 내용은 알 수 없습니다.':' 실제 조합은 집계만으로 알 수 없습니다.');
  for(let r=0;r<2;r++){
   const row=document.createElement('div');row.className='gridbar';row.setAttribute('aria-hidden','true');
   const label=document.createElement('span');label.textContent=r===0?left:right;row.append(label);
   if(n<=20){
    for(let i=0;i<n;i++){
     const x=i<a,y=i>=a-v&&i<a-v+b;
     const slot=document.createElement('i');slot.className=x&&y?'both':r?(y?'z':''):(x?'y':'');row.append(slot);
    }
   }else row.append(document.createTextNode((r?b:a)+' / '+n+'건'));
   $('matrix').append(row);
  }
 }
 range.oninput=draw;draw();
}
function setStory(k){
 story=k;const c=k==='copy';
 for(const v of ['plan','copy'])$(v).setAttribute('aria-pressed',String(k===v));
 $('review').href='compare/index.html?a=1password&b='+(c?'google':'proton')+'&q=family&case=share&la='+encodeURIComponent(pairs[k][0])+'&lb='+encodeURIComponent(pairs[k][1])+'#comparetitle';
 $('refsPlan').hidden=c;$('refsGoogle').hidden=!c;
 $('follow').textContent=c?'이미 보낸 사본 확인하기':'보관함마다 권한 확인하기';
 $('followCopy').textContent=c?'Android용 Chrome에서 가족에게 보낸 비밀번호는 수신자의 Google 계정에 저장됩니다. 공유를 끝내려면 해당 서비스의 비밀번호를 바꾸세요.':'Proton Pass에서 가족 요금제와 보관함 공유는 별도입니다. 각 보관함의 접근 관리에서 구성원을 확인하세요.';
 stage(0,false);answerDiagram();update47();
}
$('leave').onclick=()=>stage(1);$('revoke').onclick=()=>stage(2);$('restart').onclick=()=>stage(0);
for(const k of ['copy','plan'])$(k).onclick=()=>{if(story!==k)setStory(k)};

const day=(dt)=>[dt.getFullYear(),String(dt.getMonth()+1).padStart(2,'0'),String(dt.getDate()).padStart(2,'0')].join('-');
let t=new Date();$('date').min=day(t);t.setDate(t.getDate()+7);$('date').value=day(t);$('date').max='9999-12-30';
$('date').oninput=()=>{$('status').textContent=''};
$('saveDate').onclick=()=>{
 if(!$('date').reportValidity())return;
 const date=$('date').value.replaceAll('-','');
 const stamp=new Date().toISOString().replace(/[-:]/g,'').slice(0,15)+'Z';
 const ics=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Local//Shared settings//KO','CALSCALE:GREGORIAN','BEGIN:VEVENT','UID:settings-'+date+'@localhost','DTSTAMP:'+stamp,'DTSTART;VALUE=DATE:'+date,'SUMMARY:공유 설정 확인','TRANSP:TRANSPARENT','CLASS:PRIVATE','END:VEVENT','END:VCALENDAR',''].join('\r\n');
 const a=document.createElement('a');a.download='check-'+date+'.ics';a.href=URL.createObjectURL(new Blob([ics],{type:'text/calendar;charset=utf-8'}));document.body.append(a);a.click();a.remove();
 setTimeout(()=>URL.revokeObjectURL(a.href),2000);
 $('status').textContent='내려받은 파일을 열어 달력에 추가하세요.';
};
