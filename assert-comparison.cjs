// Run against the built files. Optional browser dependency is separate from the app.
const {chromium}=require(process.env.KEYSAYI_PLAYWRIGHT||'playwright-core');
const path=require('node:path'),fs=require('node:fs'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url');
const root=process.argv[2]||__dirname;
const loaded=JSON.parse(fs.readFileSync(path.join(root,'evidence.json'),'utf8'));
const data=JSON.parse(fs.readFileSync(path.join(root,fs.existsSync(path.join(root,'sample/snapshot.json'))?'sample/snapshot.json':'snapshot.json'),'utf8')).questions;
const qs=['family','trust','value'];
const pop=i=>i.toString(2).split('1').length-1;
function exactAnswerSets(n) {
  const r=new Map();assert(n>0&&n<=7);
  for(let x=0;x<(1<<n);x++)for(let y=0;y<(1<<n);y++){
    const key=[pop(x),pop(y)].join(',');
    if(!r.has(key))r.set(key,new Set());r.get(key).add(pop(x&y));
  }
  return r;
}
const truth=exactAnswerSets(5);
const expected=(name1,name2,k)=>{
  const q=data[k],a=q.counts[name1]||0,b=q.counts[name2]||0;
  assert.equal(q.n,5);const possible=truth.get([a,b].join(','));
  return [a+'/'+q.n+'  ·  '+b+'/'+q.n,possible.size===1?'정확히 '+Math.min(...possible)+'건':Math.min(...possible)+'~'+Math.max(...possible)+'건 가능']
};
(async()=>{
 const b=await chromium.launch({channel:'chrome',headless:true});
 try{
 const p=await b.newPage({offline:true,acceptDownloads:true,locale:'ko-KR',reducedMotion:'reduce'});p.setDefaultTimeout(5000);
 const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(!/^(file|blob|data):/.test(r.url()))errors.push('network')});
 const url=pathToFileURL(path.resolve(root,'dist/tickets.html')).href,compare=new URL('compare/index.html',url).href;
 const click=async x=>p.locator(x).click();
 await p.goto(url);await click('#plan');await click('#review');
 assert.deepEqual(await p.locator('.box .tag').allTextContents(),['1Password Family · 2/5건 언급','Proton Pass Family · 2/5건 언급']);
 await click('#shareLink');
 const shared=new URL(await p.getAttribute('#permalink a','href'));assert.equal(shared.searchParams.get('la'),'1Password Family');assert.equal(shared.searchParams.get('lb'),'Proton Pass Family');
 await p.goto(compare+shared.search);assert.equal(await p.inputValue('#aliasA'),'1Password Family');
 await click('#questions [data-key=trust]');assert.match((await p.locator('.box .tag').first().textContent()),/Family · 0\/5건/);
 await click('#questions [data-key=value]');await click('#more');await click('button[aria-label^="Bitwarden Premium "]');assert.equal(await p.inputValue('#aliasA'),'Bitwarden Premium');
 assert.match(await p.locator('.box .tag').first().textContent(),/Premium · 1\/5건/);
 await click('#questions [data-key=family]');assert.match(await p.locator('.box .tag').first().textContent(),/Premium · 0\/5건/);
 await click('#tryExact');assert.equal(await p.inputValue('#aliasA'),'Bitwarden');assert.equal(await p.inputValue('#aliasB'),'프로톤 패스');
 assert.equal(await p.locator('#rangeRows .now strong').textContent(),'정확히 4건');
 let checks=p.locator('#tasks input');await checks.nth(0).check();await checks.nth(2).check();
 await p.selectOption('#copyChoice','sent');assert(await checks.nth(0).isChecked());assert(!await checks.nth(2).isChecked());
 await click('#shareLink');const q=new URL(await p.locator('#permalink a').getAttribute('href'));
 assert.deepEqual(Array.from(q.searchParams.keys()),['a','b','q','case','la','lb']);assert(!q.href.includes('sent'));
 const [download]=await Promise.all([p.waitForEvent('download'),click('#download')]);const memo=fs.readFileSync(await download.path(),'utf8');assert(memo.includes('정확히 4건')&&memo.includes('사본')===false||memo.includes('정확히 4건')&&memo.includes('보낸 값으로'));assert.equal((memo.match(/\[✓\]/g)||[]).length,1);
 await click('#fileImport summary');await p.setInputFiles('#importFile',{name:'offline.json',mimeType:'application/json',buffer:Buffer.from(JSON.stringify({date:'2026-12-26',api:'GenRank.com v2',questions:data}))});await p.waitForFunction(()=>document.querySelector('#fileFeedback').textContent.includes('읽었습니다'));
 await click('#shareLink');assert.deepEqual([...new URL(await p.getAttribute('#permalink a','href')).searchParams.keys()],['a','b','q','case']);
 await p.goto(compare);
 for(const width of [320,390,590,880,921,1024,1344]){
  await p.setViewportSize({width,height:810});await click('#tryExact');assert(await p.evaluate(()=>document.documentElement.scrollWidth<=innerWidth+1),'overflow '+width);
  if([390,1344].includes(width)&&process.env.LOCAL_SHOTS)await p.locator('#joint').screenshot({path:path.join(process.env.LOCAL_SHOTS,'joint'+width+'.png')})
 }
 const allowed=loaded.map(item=>[item.id,[...new Set(qs.flatMap(k=>Object.keys(data[k].counts).filter(label=>[item.name,...item.aliases].map(t=>t.toLowerCase()).includes(label.toLowerCase()))))]]);
 let total=0,exact=0;
 for(let [left,ln] of allowed)for(let [right,rn] of allowed)if(left!==right){
  const rows=await p.evaluate(({left,right,ln,rn})=>{
    const pick=(k,v)=>{const n=document.getElementById(k);n.value=v;if(n.value!==v)throw Error(k+' option missing');n.dispatchEvent(new Event('change',{bubbles:true}))};
    pick('a',left);pick('b',right);const all=[];
    for(const x of ln)for(const y of rn){
      pick('aliasA',x);pick('aliasB',y);
      all.push([x,y,Array.from(document.querySelectorAll('#rangeRows div')).map(d=>[d.dataset.key,d.querySelector('span').textContent,d.querySelector('strong').textContent])])
    }
    return all;
  },{left,right,ln,rn});
  assert.equal(rows.length,ln.length*rn.length);
  for(const [x,y,R] of rows){
    assert.equal(R.length,3);
    for(let j=0;j<3;j++){
      const [k,c,v]=R[j];assert.equal(k,qs[j]);assert.deepEqual([c,v],expected(x,y,k),x+' / '+y+' / '+k);total++;if(v.includes('정확히'))exact++;
    }
  }
 }
 for(let file of fs.readdirSync(path.join(root,'dist'),{recursive:true}).filter(f=>f.endsWith('.html'))){
  await p.goto(pathToFileURL(path.resolve(root,'dist',file)).href);assert((await p.locator('body').innerText()).includes('출처 GenRank.com'),file);
 }
 assert.deepEqual(errors,[]);console.log({total,exact,ranges:total-exact,publicLabels:allowed.flatMap(t=>t[1]).length,errors});
 }finally{await b.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
