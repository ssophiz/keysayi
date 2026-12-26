/* A pair of exact display names, never a sum of aliases. No raw answers. */
const PairLab=(()=>{
const order=['value','trust','family'];
const index=['bitwarden','proton','1password','google','apple','nordpass','dashlane'];
const priority=['proton','google','bitwarden','1password','apple','nordpass','dashlane'];
const slugs={value:'password-managers-offer-value-ko',trust:'trusted-password-managers-ko',family:'password-managers-families-ko'};
const owner=rules=>new Map(rules.flatMap(p=>p.aliases.map(a=>[a,p.id])));
function bounds(a,b,n){return [Math.max(0,a+b-n),Math.min(a,b)]}
function validate(data){
 if(data?.api!=='GenRank.com v2'||!data.questions)throw Error('집계 형식');
 const dates=new Set();
 for(const k of order){
   const q=data.questions[k];
   if(!q||q.slug!==slugs[k]||!Number.isInteger(q.n)||q.n<1||q.n>10000||!Number.isInteger(q.excluded)||q.excluded<0||
     !/^\d{4}-\d\d-\d\d$/.test(q.week)||new Date(q.week).getUTCDay()!==0||new Date(q.week).toISOString().slice(0,10)!==q.week||
     !q.counts||Array.isArray(q.counts)||typeof q.counts!=='object')throw Error('일치하지 않는 질문');
   dates.add(q.week);
   const rows=Object.entries(q.counts);
   if(!rows.length||rows.length>300||!rows.every(([a,n])=>a.length&&a.length<=100&&Number.isInteger(n)&&n>0&&n<=q.n))throw Error('빈 집계 또는 범위 오류');
 }
 if(dates.size!==1)throw Error('서로 다른 주차');
 return data.questions;
}
function analyze(data,rules){
 const aliases=owner(rules),q=validate(data),everything=[],rounds={};
 for(const k of order){
   const {counts,n}=q[k],names=Object.keys(counts).sort(),pairs=[];
   for(let i=0;i<names.length;i++)for(let j=i+1;j<names.length;j++){
      const a=names[i],b=names[j],x=aliases.get(a),y=aliases.get(b);
      const [lo,hi]=bounds(counts[a],counts[b],n);
      everything.push({a,b,lo,hi,k,n});
      if(!x||!y||x===y)continue;
      const members=[{id:x,label:a,count:counts[a]},{id:y,label:b,count:counts[b]}];
      members.sort((u,v)=>index.indexOf(u.id)-index.indexOf(v.id));
      const answer=priority.find(id=>id===x||id===y);
      const [s,t]=members;
      pairs.push({members,lo,hi,n,answer,tie:index.indexOf(s.id)*10+index.indexOf(t.id)});
   }
   const used=Object.values(rounds).flatMap(r=>r.members.map(m=>m.id));
   const cost=p=>used.filter(id=>p.members.some(m=>m.id===id)).length;
   pairs.sort((a,b)=>b.lo-a.lo||b.hi-a.hi||cost(a)-cost(b)||a.tie-b.tie);
   if(!pairs.length)throw Error('도움말이 있는 두 제품이 없습니다');
   const best=pairs[0];
   rounds[k]={...best,ties:pairs.filter(p=>p.lo===best.lo&&p.hi===best.hi).length};
 }
 return {rounds,everything,q};
}
return {analyze,validate,bounds,order};
})();
if(typeof module!=='undefined')module.exports=PairLab;
