// Run against a local copy or GitHub Pages. Uses a synthetic screenshot only.
const {chromium,webkit}=require('playwright');
const assert=require('node:assert/strict');
const base=process.argv[2]||'http://127.0.0.1:48743/';
const engine=process.argv[3]==='webkit'?webkit:chromium;
const args=engine===webkit?(process.env.WEBKIT_PATH?{executablePath:process.env.WEBKIT_PATH}:{}):{channel:process.env.CHROME_CHANNEL||'chrome'};
const origin=new URL(base).origin;
const failures=[];
const requests=[];
const privateMarker='NOTFORSHARING';
const route=(file='index.html')=>new URL(file,base).href;
async function run(){
  const b=await engine.launch(args);
  try{
    const context=await b.newContext({viewport:{width:390,height:844},hasTouch:true,isMobile:true});
    context.setDefaultTimeout(30000);
    context.on('request',r=>{
      if(!r.url().startsWith('http'))return;
      requests.push(r.url());
      if(!r.url().startsWith(origin+'/') || r.method()!=='GET' || r.url().includes(privateMarker))failures.push(r.url());
    });
    context.on('response',r=>{if(r.status()>=400)failures.push(r.url()+' HTTP '+r.status())});
    context.on('page',p=>p.on('pageerror',e=>failures.push(String(e))));
    const p=await context.newPage();
    await p.goto(route()+'#ask');
    await p.waitForSelector('#assistant[open]');
    assert.equal(requests.some(url=>url.includes('/vendor/')),false);
    await p.fill('#jdText','今天天气如何？');
    await p.click('#generate');
    await p.waitForSelector('.jdStatus.invalid');
    const shots=await p.evaluate(async()=>{
      const examples={};
      for(const name of ['ai','content','data']){
        document.querySelector('[data-sample='+name+']').click();
        examples[name]=await HanPlan.build(document.querySelector('#jdText').value);
        examples[name].hash=HanPlan.encode(examples[name]);
      }
      return examples;
    });
    for(const [role,primary] of [['ai','handocs'],['content','birds'],['data','degree']]){
      assert.equal(shots[role].role,role);assert.equal(shots[role].items[0].id,primary);
      console.log(role,shots[role].hash);
    }
    assert.deepEqual(await p.evaluate(()=>HanPlan.decode('#work/1/ai/0/a0k4d2').items.map(i=>i.id)),['ask','kit','degree']);
    await p.click('#jdClear');
    const png=await p.evaluate(()=>{
      const canvas=document.createElement('canvas');canvas.width=1150;canvas.height=460;
      const g=canvas.getContext('2d');g.fillStyle='#18191b';g.fillRect(0,0,canvas.width,canvas.height);
      g.font='42px sans-serif';g.fillStyle='white';
      ['AI 产品运营','岗位职责','用户需求调研与反馈分析','设计知识库和智能问答产品','跟进数据分析，熟悉 SQL'].forEach((s,i)=>g.fillText(s,55,78+i*78));
      return canvas.toDataURL().split(',')[1];
    });
    await p.setInputFiles('#jdFile',{name:'example.png',mimeType:'image/png',buffer:Buffer.from(png,'base64')});
    await p.waitForFunction(()=>document.querySelector('#jdMessage').textContent.includes('已识别')||!!document.querySelector('.jdStatus.invalid'),null,{timeout:90000});
    const jd=await p.inputValue('#jdText');
    console.log('OCR',await p.textContent('#jdMessage'),jd.slice(0,26));
    assert.match(jd,/产品运营/);
    await p.fill('#jdText',jd+'\n'+privateMarker+' <img src=x onerror=alert(1)>');
    await p.click('#generate');await p.waitForSelector('#folio[open]');
    assert.match(await p.innerText('#folioTitle'),/AI/);
    assert(!(await p.innerText('#folio')).includes(privateMarker));
    const cases=()=>p.locator('#folio [data-case]').evaluateAll(nodes=>nodes.map(n=>n.dataset.case));
    const order=await cases();assert(order.length>=2);
    assert.equal(order[0],'handocs');
    const han=p.locator('.workRow[data-case=handocs]');
    assert.equal(await han.locator('.lineLink').getAttribute('href'),'https://hanmosheng-coder.github.io/handocs/');
    const network=han.locator('handocs-flow');
    assert.equal(await network.locator('.unit').count(),6);
    await network.scrollIntoViewIfNeeded();
    const packet=network.locator('.bundle');
    await p.waitForFunction(start=>document.querySelector('#folio handocs-flow .bundle').getAttribute('transform')!==start,
      await packet.getAttribute('transform'));
    await network.getByRole('button',{name:'暂停 HanDocs 动画'}).click();
    const still=await packet.getAttribute('transform');
    await p.waitForTimeout(130);
    assert.equal(await packet.getAttribute('transform'),still);
    await network.getByRole('button',{name:'播放 HanDocs 动画'}).click();
    await p.click('#folioEdit');await p.click('.coverStrip button:nth-child(3)');
    const down=p.locator('.editRow').first().locator('button').nth(1);
    if(await down.isEnabled())await down.click();
    const selected=await p.locator('.editRow').first().locator('strong').innerText();
    await p.click('#apply');
    const edited=await cases();assert.notDeepEqual(edited,order);
    await p.click('#folioShare');await p.click('#shareLang');
    const url=await p.inputValue('#shareUrl');console.log('share',url);
    assert(url.startsWith(route('en.html')+'#work/1/ai/2/'));
    assert(!url.includes(privateMarker));
    await p.click('#share [data-close]');await p.click('#folioAsk');
    await p.click('.topics button');
    await p.waitForSelector('#answer p');
    assert((await p.innerText('#answer')).includes(selected));
    const send=async text=>{
      const count=await p.locator('#answer p').count();
      await p.fill('#question input',text);await p.click('#question button');
      await p.locator('#answer p').nth(count).waitFor();
      return p.locator('#answer p').last().innerText();
    };
    assert.match(await send('做过哪些 AI 项目？'),/HanDocs.*Ask Han/);
    assert.match(await send('HanDocs 怎么评测？'),/300 页合成.*10 页.*40 页/);
    assert.match(await send('原件需要上传外网吗？'),/留在主机/);
    assert.match(await send('官网链接？'),/HanDocs/);
    assert.match(await send('HanDocs 多少客户在用？'),/核实/);
    assert.match(await send('毕业设计如何评估？'),/0.406/);
    assert.match(await send('他的身份证号码'),/私人/);
    assert.match(await send('工作室营收多少？'),/核实/);
    const brain=await p.evaluate(async()=>{
      await HanSemantic.warm();
      const r=await HanSemantic.search('生成的作品集发出去会泄露招聘原文吗？');
      return [HanSemantic.ready(),r[0].id];
    });
    assert.deepEqual(brain,[true,'ask']);
    console.log('semantic',brain);
    await p.click('#forget');assert.equal(await p.locator('#answer p').count(),0);
    await p.click('#assistant [data-close]');
    const second=await context.newPage();await second.goto(url);
    await second.waitForSelector('#folio[open]');
    assert.deepEqual(await second.locator('#folio [data-case]').evaluateAll(nodes=>nodes.map(n=>n.dataset.case)),edited);
    assert.equal(await second.inputValue('#jdText'),'');
    const englishFlow=second.locator('.workRow[data-case=handocs] handocs-flow');
    assert.match(await englishFlow.getAttribute('aria-label'),/parallel processing/);
    assert.equal(await englishFlow.locator('.unit').count(),6);
    assert.match(await second.evaluate(async()=>(await HanDialogue.answer('How did you test HanDocs?')).body),/300 synthetic pages/);
    await second.click('#folioClose');await second.click('[data-ask]');
    await second.click('[data-sample=data]');await second.click('#generate');
    await second.waitForSelector('#folio canvas');
    await second.click('.workRow[data-case=degree] .lineLink');await second.waitForSelector('#viewer[open]');
    await second.click('#viewer [data-close]');await second.click('#folioClose');
    await second.evaluate(hash=>location.hash=hash,shots.content.hash);
    await second.waitForSelector('#folio[open]');await second.goBack();await second.waitForSelector('#folio',{state:'hidden'});
    await p.goto(route()+'#work/1/not-a-role/0/d2');await p.waitForSelector('.jdStatus.invalid');
    assert.equal(await p.locator('#folio[open]').count(),0);
    assert.deepEqual(failures,[]);
    console.log(engine.name(),'PASS',requests.length,'same-origin GET requests');
  }finally{await b.close()}
}
run().catch(e=>{console.error(e,failures);process.exitCode=1});
