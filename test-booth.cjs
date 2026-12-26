const {chromium}=require(process.env.KEYSAYI_PLAYWRIGHT||'playwright-core');
const fs=require('node:fs'),path=require('node:path'),{pathToFileURL}=require('node:url'),assert=require('node:assert/strict');
const out=path.join(__dirname,'dist'),url=pathToFileURL(path.join(out,'tickets.html')).href;
(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true});
try{
const p=await browser.newPage({offline:true,locale:'ko-KR',reducedMotion:'reduce',acceptDownloads:true});p.setDefaultTimeout(3800)
const errors=[];p.on('pageerror',e=>errors.push(e.message));p.on('request',r=>{if(!/^(file|data|blob):/.test(r.url()))errors.push('External request')});
for(const width of [1200,390,320,360,700,721,735,854,880,905,990,1080]){
 await p.setViewportSize({width,height:850});await p.goto(url);
 for(const id of ['Copy','Plan']){
  const pl=id==='Plan';await p.click('#chip'+id);
  assert.match(await p.textContent('#cite47'),pl?/ChatGPT/:/네이버/);
  if([1200,390,320,721].includes(width)&&!pl)await p.screenshot({path:path.join(__dirname,'..','ui'+width+'.png')});
  await p.click('#issue');assert.equal(await p.locator('.strip47').count(),2);
  assert.match(await p.textContent('#scope47'),pl?/요금제/:/사본/);
  const m=await p.evaluate(()=>[document.documentElement.scrollWidth-innerWidth,Array.from(document.querySelectorAll('#booth button')).filter(e=>e.clientWidth&&e.clientWidth<e.scrollWidth-1).map(e=>e.id)]);
  assert.deepEqual(m,[0,[]],'overflow '+width+' '+JSON.stringify(m));
  const checks=p.locator('.strip47 input');assert.equal(await checks.count(),4);
  assert.equal(await checks.first().isChecked(),false);
  await checks.first().check();assert.match(await p.textContent('#checked47'),/^1 /);
  if([1200,390].includes(width)&&pl)await p.screenshot({path:path.join(__dirname,'..','stub'+width+'.png')});
  if(width===1200)for(const j of [0,1]){
    const [f]=await Promise.all([p.waitForEvent('download'),p.locator('.strip47 button').nth(j).click()]);
    const txt=fs.readFileSync(await f.path(),'utf8');assert.equal(f.suggestedFilename(),'share-check-'+(j?'B':'A')+'.txt');
    assert.equal(txt.match(/\[ \]/g).length,2);assert.match(txt,j?/독립하는 사람/:/공유를 관리하는 사람/);
    assert.doesNotMatch(txt,/ssophiz|\[x\]|gmail.com|\S+@|[?&]story=|grk_/i);
    assert.match(txt,pl?/proton.me/:/support.google.com/);assert.doesNotMatch(txt,pl?/support.google.com/:/proton.me/);
   }
  await p.click('#cancel47');await p.click('#issue');assert.ok(await checks.first().isChecked());
 }
 await p.click('#chipCopy');await p.click('#issue');assert.ok(await p.locator('.strip47 input').first().isChecked())
}
await p.reload();await p.click('#issue');assert.equal(await p.locator('.strip47 input').first().isChecked(),false);
await p.evaluate(()=>{q.week='2026-12-27';update47()});assert.doesNotMatch(await p.textContent('#cite47'),/네이버|ChatGPT/);
assert.deepEqual(errors,[]);console.log('PASS: both receipt pairs, 12 viewport widths, 4 tickets and their cited sources, no state leakage, date guard, no network activity')
}finally{await browser.close()}
})().catch(e=>{console.error(e);process.exitCode=1})
