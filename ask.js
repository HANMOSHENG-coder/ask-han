// JD text, screenshots and conversations stay in this tab. The URL codec
// accepts only the fixed public IDs defined in portfolio.js.
(() => {
'use strict';
const P=window.HanPlan, L=(cn,en)=>english?en:cn;
const ui=$('#assistant'), folio=$('#folio'), scroll=$('#folioScroll');
const arrange=$('#arrange'), share=$('#share'), jd=$('#jdText'), file=$('#jdFile');
const status=$('.jdStatus'), progress=$('.jdStatus progress');
let plan, draft, ocrJob, busy=false, nextGeneration=0;
const el=(tag,cls='',text='')=>{
  const n=document.createElement(tag);
  if(cls)n.className=cls;
  n.textContent=text;
  return n;
};
const button=(text,fn,cls='')=>{
  const n=el('button',cls,text);n.type='button';n.onclick=fn;return n;
};
function image(name,alt=''){
  const n=el('img');n.alt=alt;n.src='images/'+name+'.webp';return n;
}
function link(label,target,cls=''){
  const n=el('a',cls,label);n.href=target;
  if(!target.startsWith('#')&&!target.startsWith('mailto:')){
    n.target='_blank';n.rel='noopener noreferrer';
  }
  return n;
}
function open(d){if(!d.open)d.showModal()}
const samples={
  ai:L('AI 产品运营\n收集用户反馈，梳理知识库产品的使用需求。设计 AI 工作流，评估回答质量。通过数据分析跟踪用户留存。','AI Product Operations\nCollect user feedback for an AI knowledge base. Design automated workflows, evaluate answers and track retention.\nUse data analysis to identify issues.'),
  content:L('内容运营\n策划公众号选题，统筹图文、摄影与短视频制作。围绕热点组织社群活动，复盘内容传播效果。','Content Operations\nPlan editorial topics and coordinate photography, writing and short videos. Run community events and review campaign performance.'),
  data:L('数据分析师\n清洗业务数据，用 Python 做用户分群和聚类分析，搭建可视化看板。熟悉 SQL，能把分析结果讲给业务团队。','Data Analyst\nClean data, use Python to cluster users and develop interactive dashboards. Explain findings and write SQL queries.')
};
function mode(key){
  $('#jdPanel').hidden=key!=='jd';$('#chatPanel').hidden=key!=='chat';
  all('[data-mode]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mode===key)));
  if(key==='chat')prepareChat();
}
function launch(key){
  mode(key);open(ui);
  if(matchMedia('(pointer:fine)').matches)(key==='jd'?jd:$('#question input')).focus({preventScroll:true});
  else $('#askTitle').focus({preventScroll:true});
}
all('[data-ask]').forEach(b=>b.onclick=()=>launch('jd'));
all('[data-mode]').forEach(b=>b.onclick=()=>mode(b.dataset.mode));
$('#folioAsk').onclick=()=>launch('chat');
function notice(text='',error=false){
  status.hidden=!text;status.classList.toggle('invalid',error);$('#jdMessage').textContent=text;
}
function syncForm(){
  jd.readOnly=busy;
  $('#jdClear').hidden=busy||!jd.value;
  $('#pickImage').disabled=$('#generate').disabled=busy;
  $('#jdCancel').hidden=progress.hidden=!ocrJob;
  all('[data-sample]').forEach(b=>b.disabled=busy);
}
jd.oninput=()=>{notice();syncForm()};
jd.onkeydown=e=>{if(e.key==='Enter'&&(e.ctrlKey||e.metaKey)&&!e.isComposing){e.preventDefault();$('#jdForm').requestSubmit()}};
$('#jdClear').onclick=()=>{jd.value='';jd.oninput();jd.focus()};
all('[data-sample]').forEach(b=>b.onclick=()=>{jd.value=samples[b.dataset.sample];jd.scrollTop=0;jd.oninput()});
$('#pickImage').onclick=()=>file.click();
$('#jdCancel').onclick=()=>ocrJob?.abort();
file.onchange=()=>{readFiles(Array.from(file.files));file.value=''};
function appendText(text){
  const next=[jd.value.trim(),text].filter(Boolean).join('\n');
  jd.value=next.slice(0,P.inputLimit);
  return next.length>P.inputLimit;
}
const truncated=L('只保留了前 8,000 字，请核对后再生成。','Only the first 8,000 characters were kept. Please review.');
async function readFiles(files){
  if(!files.length||busy)return;
  const controller=ocrJob=new AbortController();
  busy=true;syncForm();progress.value=0;
  let done=0;
  try{
    for(const f of files){
      const text=await window.HanOCR.read(f,fraction=>{
        if(ocrJob!==controller)return;
        progress.value=(done+fraction)/files.length;
        notice(L('本机识别中  ','Reading locally  ')+Math.floor(progress.value*100)+'%');
      },controller.signal);
      if(controller.signal.aborted)return;
      done++;
      if(appendText(text)){notice(truncated,true);return}
    }
    notice(L('已识别，请核对文字后生成。','Check the extracted text before generating.'));
    jd.scrollTop=0;
  }catch(err){
    if(controller===ocrJob)notice(controller.signal.aborted?L('已取消。','Cancelled.'):
      (err.code&&typeof err.code==='string'?err.message:L('识别失败，请粘贴文字。','Please paste the text instead.')), !controller.signal.aborted);
  }finally{
    if(controller===ocrJob){ocrJob=null;busy=false;syncForm()}
  }
}
document.addEventListener('paste',e=>{
  if(!ui.open||$('#jdPanel').hidden||!e.clipboardData)return;
  const files=Array.from(e.clipboardData.files);
  if(files.length){e.preventDefault();readFiles(files);return}
  if(busy)return;
  const text=e.clipboardData.getData('text/plain');
  if(!text)return;
  e.preventDefault();
  const start=e.target===jd?jd.selectionStart:jd.value.length,end=e.target===jd?jd.selectionEnd:start;
  const space=P.inputLimit-(jd.value.length-(end-start));
  jd.setRangeText(text.slice(0,space),start,end,'end');jd.oninput();
  if(text.length>space)notice(truncated,true);
});
for(const event of ['dragover','drop'])document.addEventListener(event,e=>{
  if(!ui.open||!Array.from(e.dataTransfer.types).includes('Files'))return;
  e.preventDefault();
  if($('#jdPanel').hidden||busy)return;
  $('#jdForm').classList.toggle('receiving',event==='dragover');
  if(event==='drop')readFiles(Array.from(e.dataTransfer.files));
});
ui.addEventListener('dragleave',e=>{if(!ui.contains(e.relatedTarget))$('#jdForm').classList.remove('receiving')});
$('#jdForm').onsubmit=async e=>{
  e.preventDefault();
  if(busy)return;
  if(!jd.value.trim()){jd.focus();notice(L('请先粘贴职位描述，或选择一个示例。','Paste a job description or select an example.'),true);return}
  const request=++nextGeneration;
  busy=true;syncForm();notice(L('正在匹配公开经历…','Selecting projects…'));
  try{
    const result=await P.build(jd.value);
    if(request!==nextGeneration)return;
    if(!result){notice(L('没有找到相关经历。请写明岗位名称和主要职责。','No relevant work found. Include a job title and key duties.'),true);return}
    setPlan(result);notice();ui.close();renderPortfolio();
  }catch(error){
    notice(L('匹配组件未能运行，请刷新页面后重试。','Matching is unavailable. Reload to try again.'),true);
    console.warn('Ask Han could not generate a selection.',error.name);
  }finally{if(request===nextGeneration){busy=false;syncForm()}}
};
ui.addEventListener('close',()=>{
  if(ui.open)return;
  nextGeneration++;
  if(busy)notice();
  ocrJob?.abort();ocrJob=null;busy=false;syncForm();
  $('#jdForm').classList.remove('receiving');
  if(location.hash==='#ask'||location.hash==='#chat')clearHash();
});
syncForm();

// Conversations carry a project reference, never a user-provided instruction.
const answer=$('#answer'), form=$('#question'), input=$('#question input');
let last=null,turn=0,epoch=0,thinking=false,loadingSemantic;
function setPlan(next){
  forget();
  plan=next;
}
function forget(){
  epoch++;last=null;turn=0;thinking=false;
  input.value='';form.querySelector('button').disabled=false;
  answer.replaceChildren();$('#starter').hidden=false;$('#forget').hidden=true;
}
function chatStatus(){
  if(thinking)return;
  $('#askStatus').textContent=english?'Local search · Public archive':
    (window.HanSemantic?.ready()?'本地语义检索 · 公开档案':'本地检索 · 公开档案');
}
function prepareChat(){
  chatStatus();
  if(!english&&window.HanSemantic&&!loadingSemantic){
    loadingSemantic=HanSemantic.warm().catch(()=>{loadingSemantic=null}).finally(chatStatus);
  }
  const topics=$('.topics');
  topics.replaceChildren();
  const items=folio.open?plan.items:[];
  const prompts=items.length?items.map((item,i)=>L('第'+(i+1)+'项 · '+P.describe(item).title,'Project '+(i+1)+' · '+P.describe(item).title)):
    L(['做过哪些 AI 项目？','HanDocs 怎么评测？','怎么验证用户需求？','工作室怎么获客？','毕业设计如何评估？','Ask Han 用了什么模型？'],
      ['What AI projects have you built?','How did you test HanDocs?','How did you validate user needs?','How did the studio get clients?','How did you evaluate clustering?','How does Ask Han work?']);
  prompts.forEach((label,i)=>topics.append(button(label,()=>ask(items.length?
    L('第'+(i+1)+'个项目，你具体做了什么？','What did you do on project '+(i+1)+'?'):label))));
  $('#starter h2').textContent=items.length?L('想细看哪一项？','Which project interests you?'):L('想了解我哪一面？','What would you like to know?');
  if(turn)requestAnimationFrame(()=>$('.chat').scrollTop=$('.chat').scrollHeight);
}
$('#forget').onclick=()=>{forget();prepareChat();input.focus()};
form.onsubmit=e=>{e.preventDefault();if(input.value.trim()&&!thinking){const q=input.value.trim();input.value='';ask(q)}};
async function ask(text){
  if(thinking)return;
  const ticket=epoch;
  thinking=true;form.querySelector('button').disabled=true;
  $('#starter').hidden=true;$('#forget').hidden=false;
  $('#askStatus').textContent=L('正在查找公开档案…','Searching public work…');
  const entry=el('div','reply');entry.append(el('b','',text));answer.append(entry);
  const chat=$('.chat');chat.scrollTop=chat.scrollHeight;
  try{
    const r=await HanDialogue.answer(text,{items:folio.open?plan.items:[],last,turn});
    if(ticket!==epoch)return;
    last=r.id||null;turn++;
    entry.append(el('p','',r.body));
    if(r.target&&r.label){
      const source=link(r.label+' ↗',r.target,'lineLink');
      if(r.target.startsWith('#'))source.onclick=e=>{
        e.preventDefault();
        ui.close();if(folio.open)folio.close();
        const target=document.getElementById(r.target.slice(1));
        (target?.closest('.scene')||target)?.scrollIntoView({behavior:reduceMotion.matches?'instant':'smooth'});
      };
      entry.append(source);
    }
  }catch{
    if(ticket===epoch)entry.append(el('p','',L('暂时无法检索，请刷新后重试。','Search failed. Please reload.')));
  }finally{
    if(ticket===epoch){
      thinking=false;form.querySelector('button').disabled=false;chatStatus();chat.scrollTop=chat.scrollHeight;
    }
  }
}

// Generated pages reuse the same case files and visual evidence as the home page.
const fact=id=>HanFacts[id][english?'en':'zh'];
const photoProof={birds:'campus-bird',live:'moon',photo:'look-up-sm',club:'forest'};
const coverURL=index=>'url("images/'+P.covers[index]+'.webp")';
const num=i=>String(i).padStart(2,'0');
function proof(item){
  const {id}=item;
  if(id==='degree'||id==='studio'){
    const isReport=id==='degree';
    return button(isReport?L('看运行截图 ↗','See the dashboard ↗'):L('翻看海报 ↗','View posters ↗'),
      ()=>$('[data-photo="'+(isReport?'flow-report':'studio-cover')+'"]').click(),'lineLink');
  }
  if(id==='kit'){
    const zip=link(L('下载 Skill ↓','Download skill ↓'),$('#zip').href,'lineLink');
    zip.download='Han-PDF-Skill.zip';return zip;
  }
  if(id==='ask')return button(L('试试其他岗位 ↗','Try another role ↗'),()=>launch('jd'),'lineLink');
  const dest={
    handocs:[L('项目官网 ↗','Project website ↗'),$('#handocs a').href],
    birds:[L('阅读原文 ↗','Read the feature ↗'),$('#birds a').href],
    live:[L('看月全食 ↗','See the eclipse ↗'),galleryPage+'#eclipse'],
    photo:[L('个人画廊 ↗','Open gallery ↗'),galleryPage],
    club:[L('看星空作品 ↗','See night skies ↗'),galleryPage+'#nature']
  }[id];
  return dest&&link(dest[0],dest[1],'lineLink');
}
// The SVG is constructed exclusively from geometry. The endpoint labels come
// from this selection so a different JD actually produces a different diagram.
function diagram(id){
  const isAsk=id==='ask',isKit=id==='kit';
  const nodes=isAsk?[...new Set(plan.items.map(item=>P.skills[item.skill]))]:
    isKit?L(['章节笔记','图片附件','校读清单'],['Chapters','Images','Review list']):['OpenWrt','REST API','Scriptable'];
  const ns='http://www.w3.org/2000/svg';
  function svg(tag,attributes,text=''){
    const n=document.createElementNS(ns,tag);
    for(const [k,v] of Object.entries(attributes))n.setAttribute(k,v);
    n.textContent=text;return n;
  }
  const drawing=svg('svg',{viewBox:'0 0 432 236',class:'trace', 'aria-hidden':'true'});
  const source=isAsk?'JD':isKit?'PDF':'iOS';
  drawing.append(svg('circle',{cx:52,cy:118,r:32,class:'hub'}),svg('text',{x:52,y:124,'text-anchor':'middle'},source));
  nodes.forEach((name,i)=>{
    const y=118+(i-(nodes.length-1)/2)*Math.min(60,185/Math.max(1,nodes.length-1));
    const path='M84 118 C165 118 175 '+y+' 253 '+y;
    const trail=svg('path',{d:path,class:'trail',pathLength:1});
    trail.style.animationDelay=(i*.28)+'s';
    drawing.append(svg('path',{d:path}),trail,svg('circle',{cx:253,cy:y,r:3}),
      svg('text',{x:271,y:y+5},name));
  });
  return drawing;
}
function visual(item){
  const {id}=item;
  const v=el('div','workVisual vis-'+id);
  if(id==='degree'){
    const canvas=el('canvas');canvas.setAttribute('role','img');
    canvas.setAttribute('aria-label',L('从模拟记录到三个就业群组的聚类演示','Clustering replay with three groups of simulated records'));
    v.append(canvas);
    const pause=button('',()=>{const paused=canvas.dataset.paused==='true';canvas.dataset.paused=String(!paused);setIcon();syncFilm()},'filmToggle');
    const setIcon=()=>{
      const paused=canvas.dataset.paused==='true';
      pause.textContent=paused?'▷':'Ⅱ';
      pause.setAttribute('aria-label',paused?L('播放','Play'):L('暂停','Pause'));
    };
    canvas.dataset.paused=String(reduceMotion.matches);setIcon();v.append(pause);
  }else if(id==='handocs'){
    const study=$('#handocs .hdStudy').cloneNode(true);
    study.classList.remove('showRows');
    v.append(study);
  }else if(id==='studio'){
    const deck=button('',()=>$('[data-photo="studio-cover"]').click(),'miniRack');
    deck.setAttribute('aria-label',L('查看毕业季宣传海报','Open graduation campaigns'));
    for(const name of ['class','group','cover'])deck.append(image('studio-'+name));
    v.append(deck);
  }else if(photoProof[id]){
    const pic=image(photoProof[id],fact(id).title);pic.loading='lazy';v.append(pic);
  }else if(id==='brand'){
    v.append(el('span','wordmark','CUKTECH'));
  }else v.append(diagram(id));
  return v;
}
let syncFilm=()=>{},teardown=()=>{};
function observePortfolio(){
  const canvas=scroll.querySelector('canvas');
  let raf,vis=false,prev,t=reduceMotion.matches?12.5:0;
  const draw=()=>{if(canvas?.width&&canvas.height&&window.HanFlow)HanFlow.draw(canvas.getContext('2d'),canvas.width,canvas.height,t,english)};
  function frame(now){
    if(prev)t=(t+Math.min(75,now-prev)/1000)%HanFlow.duration;
    prev=now;draw();raf=requestAnimationFrame(frame);
  }
  syncFilm=()=>{
    cancelAnimationFrame(raf);prev=undefined;
    const active=folio.open&&!document.hidden&&!$('dialog[open]:not(#folio)');
    scroll.classList.toggle('activeWork',active);
    if(vis&&active&&canvas&&canvas.dataset.paused!=='true'&&window.HanFlow)raf=requestAnimationFrame(frame);
  };
  const visible=new IntersectionObserver(entries=>{
    entries.forEach(({target,isIntersecting})=>{
      target.classList.toggle('viewing',isIntersecting);
      target.querySelector('.hdStudy')?.classList.toggle('showRows',isIntersecting);
      if(canvas&&target.contains(canvas)){vis=isIntersecting;syncFilm()}
    });
  },{root:scroll,threshold:.02});
  scroll.querySelectorAll('.workVisual').forEach(n=>visible.observe(n));
  const resize=new ResizeObserver(()=>{
    const ratio=Math.min(devicePixelRatio||1,2);
    canvas.width=Math.round(canvas.clientWidth*ratio);canvas.height=Math.round(canvas.clientHeight*ratio);
    draw();
  });
  if(canvas)resize.observe(canvas);
  const mutation=new MutationObserver(()=>syncFilm());
  all('dialog').forEach(d=>mutation.observe(d,{attributes:true,attributeFilter:['open']}));
  const visibility=()=>syncFilm();
  document.addEventListener('visibilitychange',visibility);syncFilm();
  teardown=()=>{
    cancelAnimationFrame(raf);resize.disconnect();visible.disconnect();mutation.disconnect();
    document.removeEventListener('visibilitychange',visibility);syncFilm=()=>{};teardown=()=>{};
  };
}
function renderPortfolio(){
  teardown();scroll.replaceChildren();
  const hero=el('header','folioHero');
  hero.style.setProperty('--cover',coverURL(plan.cover));
  const intro=el('div','workWidth');
  const name=el('small','',L('韩享  /  HAN XIANG','HAN XIANG')+'   ·   '+L('精选作品','SELECTED WORK'));
  const title=el('h2','',P.roles[plan.role]);title.id='folioTitle';
  intro.append(name,title,el('p','',L('太原理工大学（211 · 双一流）  /  软件工程本科','Software Engineering  /  Taiyuan University of Technology')));
  hero.append(intro);scroll.append(hero);
  const cases=el('div','workWidth workList');
  plan.items.forEach((item,i)=>{
    const f=P.describe(item),row=el('article','workRow'),info=el('div','workCopy');
    row.dataset.case=item.id;
    const over=el('small','workIndex',num(i+1)+'   /   '+P.skills[item.skill]);
    info.append(over,el('h3','',f.title),el('div','workRole',f.role),el('p','',f.summary));
    const foot=el('div','workMetric');foot.append(el('strong','',f.metric));
    const source=proof(item);if(source)foot.append(source);
    info.append(foot);row.append(info,visual(item));cases.append(row);
  });
  const end=el('div','folioEnd');
  const mail=$('.mail');
  end.append(link(mail.textContent,mail.href),button(L('回到顶部 ↑','Back to top ↑'),()=>scroll.scrollTo({top:0,behavior:reduceMotion.matches?'instant':'smooth'})));
  cases.append(end);scroll.append(cases);
  open(folio);scroll.scrollTop=0;scroll.focus({preventScroll:true});observePortfolio();
  if(location.hash.startsWith('#work/'))history.replaceState(null,'',P.encode(plan));
}
function clearHash(){history.replaceState(history.state,'',location.pathname+location.search)}
$('#folioClose').onclick=()=>folio.close();
folio.addEventListener('close',()=>{
  if(folio.open)return;
  teardown();scroll.replaceChildren();
  if(location.hash.startsWith('#work/'))clearHash();
  forget();
});

// Only the draft changes until the reviewer chooses Preview.
function select(list,value,label,change){
  const n=el('select');n.setAttribute('aria-label',label);
  for(const [id,text] of list)n.add(new Option(text,id,false,id===value));
  n.onchange=()=>change(n.value);return n;
}
function edit(){
  draft={...plan,items:plan.items.map(p=>({...p}))};
  const body=$('#editBody');
  body.replaceChildren();
  const top=el('div','editTop');
  const label=L('岗位方向','Role');
  top.append(el('span','',label),select(Object.entries(P.roles),draft.role,label,role=>{
    draft.role=role;draft.cover=P.coverDefault[role];drawCovers();
  }));
  body.append(top);
  function drawCovers(){
    covers.replaceChildren();
    P.covers.forEach((key,i)=>{
      const b=button('',()=>{
        draft.cover=i;
        Array.from(covers.children).forEach((node,j)=>node.setAttribute('aria-pressed',String(i===j)));
      });
      b.setAttribute('aria-label',L('封面 ','Cover ')+(i+1));b.setAttribute('aria-pressed',String(draft.cover===i));
      b.append(image(key));covers.append(b);
    });
  }
  const covers=el('div','coverStrip');
  drawCovers();body.append(covers);
  const list=el('div','editList');
  body.append(list);
  function rows(changed){
    list.replaceChildren();
    const label=el('div','editTop');
    label.append(el('span','',L('项目与展示重点','Projects and focus')),el('small','',draft.items.length+' / 5'));
    list.append(label);
    draft.items.forEach(({id,skill},i)=>{
      const entry=el('div','editRow'),body=el('div','editItem'),title=fact(id).title;
      const variants=P.variants(id).map(k=>[k,P.skills[k]]);
      body.append(el('strong','',title),select(variants,skill,title+L('的展示重点',' focus'),k=>draft.items[i].skill=k));
      const actions=el('div','editActions');
      const move=d=>{
        const [work]=draft.items.splice(i,1);
        draft.items.splice(i+d,0,work);
        rows(i+d);
      };
      const action=(icon,what,fn,disabled)=>{
        const b=button(icon,fn);b.setAttribute('aria-label',what+' '+title);b.disabled=disabled;actions.append(b);
      };
      action('↑',L('上移','Move up'),()=>move(-1),i===0);
      action('↓',L('下移','Move down'),()=>move(1),i===draft.items.length-1);
      action('×',L('移除','Remove'),()=>{draft.items.splice(i,1);rows(Math.min(i,draft.items.length-1))},draft.items.length===1);
      entry.append(el('small','',num(i+1)),body,actions);list.append(entry);
    });
    if(draft.items.length<5){
      const rest=P.ids.filter(id=>!draft.items.some(item=>item.id===id)).map(id=>[id,fact(id).title]);
      const add=L('添加项目','Add project');
      const picker=select([['','＋ '+add],...rest],'',add,id=>{
        if(!id)return;draft.items.push(P.safeItem(id));rows(draft.items.length-1);
      });
      picker.className='moreWork';list.append(picker);
    }
    if(Number.isInteger(changed)){
      const entry=list.querySelectorAll('.editRow')[changed];
      entry?.querySelector('select').focus({preventScroll:true});entry?.scrollIntoView({block:'nearest'});
    }
  }
  rows();
  if(draft.gaps.length){
    const gap=el('div','gapNote');
    gap.append(el('span','',L('缺少公开证明 · 仅自己可见','No public evidence · Private to you')),
      el('p','',draft.gaps.join(english?', ':'、')));
    body.append(gap);
  }
  $('#jdBack').textContent=jd.value?L('修改职位描述','Edit job description'):L('换个岗位','Try another role');
  open(arrange);body.scrollTop=0;
}
$('#folioEdit').onclick=edit;
$('#apply').onclick=()=>{setPlan(draft);arrange.close();renderPortfolio()};
$('#jdBack').onclick=()=>{arrange.close();launch('jd')};

let shareEnglish=english;
function shareSelection(){
  const preview=$('#sharePreview');
  const lang=shareEnglish?'en':'zh';
  const dir=/^https?:$/.test(location.protocol)?location.href:'https://hanmosheng-coder.github.io/ask-han/';
  const url=new URL(shareEnglish?'en.html':'index.html',dir);
  url.hash=P.encode(plan);
  $('#shareUrl').value=url.href;
  $('#shareLang').textContent=shareEnglish?'切换至中文':'Share in English';
  $('#shareNote').textContent='';
  preview.style.setProperty('--cover',coverURL(plan.cover));
  preview.replaceChildren(el('small','','HAN XIANG'),el('h3','',P.roleName(plan.role,shareEnglish)),
    el('div','',plan.items.map(p=>HanFacts[p.id][lang].title).join('  /  ')));
}
$('#folioShare').onclick=()=>{shareEnglish=english;shareSelection();open(share)};
$('#shareLang').onclick=()=>{shareEnglish=!shareEnglish;shareSelection()};
$('#shareUrl').onclick=e=>e.target.select();
$('#copyUrl').onclick=async()=>{
  const field=$('#shareUrl'), note=$('#shareNote');
  try{await navigator.clipboard.writeText(field.value);note.textContent=L('已复制','Copied')}
  catch{field.focus();field.select();note.textContent=L('请手动复制','Select Copy')}
};
function route(){
  const selected=P.decode(location.hash);
  for(const d of [ui,arrange,share,$('#viewer')])if(d.open)d.close();
  if(!selected&&folio.open)folio.close();
  if(selected){
    setPlan(selected);renderPortfolio();
  }else if(location.hash==='#ask'||location.hash==='#chat')launch(location.hash==='#ask'?'jd':'chat');
  else if(location.hash.startsWith('#work/')){
    clearHash();launch('jd');notice(L('作品集链接无效，请重新选择岗位。','Invalid portfolio link. Select a role to start again.'),true);
  }
}
addEventListener('hashchange',route);route();
})();
