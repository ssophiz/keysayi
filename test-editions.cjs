// All requests are intercepted locally, including the synthetic future edition.
const {chromium}=require(process.env.KEYSAYI_PLAYWRIGHT||'playwright-core');
const fs=require('node:fs'),path=require('node:path'),assert=require('node:assert/strict');
const file=f=>fs.readFileSync(path.join(__dirname,'dist',f),'utf8');
const next=JSON.parse(file('week.json'));
for(const q of Object.values(next.questions))q.week='2026-12-27';
const main=async()=>{
 const browser=await chromium.launch({channel:'chrome',headless:true});
 try{
  const page=await browser.newPage({locale:'ko-KR',reducedMotion:'reduce'});
  page.setDefaultTimeout(7800);
  const calls=[],errors=[];
  let mode='offline',hold;
  await page.route('**/*',async route=>{
   const url=route.request().url();
   calls.push(url);
   if(url==='https://keys.test/')return route.fulfill({body:file('index.html'),contentType:'text/html'});
   if(url!=='https://keys.test/week.json')return route.abort();
   if(mode==='offline')return route.abort();
   if(mode==='wait')return new Promise(resolve=>{hold=async()=>{await route.abort().catch(()=>{});resolve()}});
   const payload=mode==='current'?file('week.json'):mode==='empty'?'{}':JSON.stringify(next);
   return route.fulfill({body:payload,contentType:'application/json'});
  });
  page.on('pageerror',e=>errors.push(e.message));
  const click=s=>page.locator(s).click(),status=s=>page.locator('#network').filter({hasText:s}).waitFor();
  await page.goto('https://keys.test/');await status('못했습니다');
  await click('#key1');assert.match(await page.innerText('#verdict'),/맞았어요/);
  mode='empty';await click('#refresh');await status('못했습니다');
  mode='wait';await click('#refresh');await status('길어집니다');await status('지났습니다');await hold();
  mode='current';await click('#refresh');await status('현재 배포');
  mode='next';await click('#refresh');await status('새 주차가');
  await click('#refresh');await status('불러왔어요');
  await click('#persist');await click('#key0');await click('#next');await click('#key0');
  await page.reload();await status('새 주차가');await click('#refresh');
  assert.match(await page.innerText('#resume'),/놓친/);
  assert.equal(await page.innerText('#progress'),'정답 1 / 3');
  assert.equal(await page.innerText('#num'),'01 / 03');
  await click('#forget');
  assert.equal(await page.evaluate(()=>localStorage.length),0);
  assert.deepEqual(errors,[]);
  assert(calls.every(u=>/^https:\/\/keys\.test\/(week\.json)?$/.test(u)));
  console.log('PASS: failure, empty, slow, timeout, retry, updated edition, local resume and deletion');
 }finally{await browser.close()}
};
main().catch(e=>{console.error(e);process.exitCode=1});
