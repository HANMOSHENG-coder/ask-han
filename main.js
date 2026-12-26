'use strict';
const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
const pad = n => String(n).padStart(2, '0');
const clock = new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Shanghai',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
function tick(){ $('#time').textContent = clock.format(new Date()); }
tick();
setInterval(tick,1000);

const menu = $('#hamburger');
const chapters = all('nav a').map(a => [a, $(a.hash)]);
function openMenu(show){
  if(topBar.classList.contains('open')===show) return;
  $('.top').classList.toggle('open',show);
  menu.setAttribute('aria-expanded',String(show));
  cycle();
}
menu.onclick = () => openMenu(menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click',e=>{if(!menu.contains(e.target)) openMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape') openMenu(false)});
const hero = $('.hero');
const topBar = $('.top');
const progress = $('.progress');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const compact = matchMedia('(max-width: 760px)');
const contact = $('#contact');
let navFrame = 0;
let lastSection = null;
function updateNav(){
  navFrame = 0;
  const y = Math.max(0, scrollY);
  const h = hero.offsetHeight;
  const total = document.documentElement.scrollHeight - innerHeight;
  const active = contact.getBoundingClientRect().top > innerHeight * .55
    ? chapters.filter(([,section]) => section.getBoundingClientRect().top < innerHeight * .37).pop()?.[0]
    : null;
  topBar.classList.toggle('scrolled', y > 55);
  if(lastSection !== active){
    lastSection?.removeAttribute('aria-current');
    active?.setAttribute('aria-current','location');
    lastSection = active;
  }
  progress.style.transform = 'scaleX(' + (total>0?Math.min(y/total,1):0) + ')';
  if(y <= h || reduced.matches){
    const depth = reduced.matches ? 0 : Math.min(1,y/h);
    hero.style.setProperty('--drift', (depth*h*(compact.matches ? .09 : .18)).toFixed(1)+'px');
    hero.style.setProperty('--fade', String(Math.max(0,1-depth*1.85)));
  }
}
function scheduleNav(){
  if(!navFrame) navFrame = requestAnimationFrame(updateNav);
}
addEventListener('scroll',scheduleNav,{passive:true});
addEventListener('resize',scheduleNav);
addEventListener('pageshow',scheduleNav);
updateNav();

// Play once, keeping native momentum, anchor jumps and keyboard focus intact.
function initReveals(){
  if(!('IntersectionObserver' in window)) return;
  const elements = all('.about>div, .chapter>.label, .chapter>h2, .project, .degree, .notes article>*, .feature>*, .prints .photo, .byline, .recognition, .ending');
  const active = new Map();
  const seen = new WeakSet();
  function finish(el){
    active.get(el)?.cancel();
    active.delete(el);
    seen.add(el);
  }
  const io = new IntersectionObserver(entries=>{
    for(const {target:el,isIntersecting,boundingClientRect:b} of entries){
      if(!isIntersecting) continue;
      io.unobserve(el);
      if(seen.has(el)||reduced.matches||b.top<innerHeight*.28||!el.animate) continue;
      const offset = compact.matches ? 17 : 29;
      const delay = !compact.matches && el.matches('.copy, .project:nth-child(2), .prints .photo:nth-child(even)') ? 85 : 0;
      const motion = el.animate([
        {opacity:.08,transform:'translate3d(0,'+offset+'px,0)'},
        {opacity:1,transform:'translate3d(0,0,0)'}
      ],{duration:compact.matches?560:730,delay,easing:'cubic-bezier(.2,.75,.22,1)',fill:'backwards'});
      active.set(el,motion);
      motion.onfinish=()=>active.delete(el);
    }
  },{rootMargin:'0px 0px -3% 0px'});
  elements.forEach(el=>{
    io.observe(el);
    el.addEventListener('focusin',()=>finish(el));
  });
  reduced.addEventListener('change',()=>active.forEach((_,el)=>finish(el)));
}
initReveals();

const covers = [
  ['look-up','仰望猎户','猎户座下的山脊、车和人'],
  ['touch','触摸星辰','张开双臂的人和蓝色的昴星团'],
  ['ridge','荷叶坪的银河','银河升起在草山之上'],
  ['trails','帐篷外的星轨','湖边的帐篷与一道道星轨']
];
const photos = [
  ...covers,
  ['moon','乾楼月全食序列','山西大同古城墙上空的月全食轨迹'],
  ['dish','南山天文台','乌鲁木齐南山天文台与星图'],
  ['comet','紫金山–阿特拉斯彗星','库伦淖尔上空的长尾彗星'],
  ['forest','星空之门','禾木援疆桥上空，树梢围出一圈星空'],
  ['nebula','猎户座大星云','猎户座大星云的结构与色彩'],
  ['mist','银河落九天','在荷叶坪拍摄的云海与银河'],
  ['campus-bird','校园里的鸟','蓝灰色的小鸟站在岩石上']
];
const collections = [
  {name:'HAN XIANG',items:photos},
  {name:'2025 · 韩享',items:[
    ['planets-2025','星球研究所合作摄影师','韩享的星球研究所合作摄影师证书，认证期至 2025 年 12 月 31 日']
  ]},
  {name:'DELTA STUDIO · 2023',items:[
    ['delta','毕业季 · 工作室宣传页节选','Delta Studio 2023 年宣传页封面'],
    ['caps','毕业季 · 主视觉节选','抛向空中的学士帽'],
    ['class-list','班级毕业照 · 原版套餐表','班级毕业照套餐，按人均 35、49、65 元三档报价'],
    ['group-list','小团体毕业照 · 原版套餐表','小团体套餐，不同人数对应不同价格']
  ]},
  {name:'CUKTECH',items:[
    ['cuktech-metal','黑底静物','移动电源的金属轮廓'],
    ['cuktech-flatlay','随身设备','俯拍手表、耳机、移动电源和电脑'],
    ['cuktech-desk','桌面供电','移动电源与笔记本电脑'],
    ['cuktech-charging','同时充电','电脑、移动电源和手机组成了一条斜线'],
    ['cuktech-port','接口细节','移动电源接口与蓝色指示灯'],
    ['cuktech-books','书桌一角','书堆与电脑之间的移动电源'],
    ['cuktech-cafe','咖啡馆','暖色灯光下的移动电源与甜点'],
    ['cuktech-coffee','午后','移动电源与点心的俯拍']
  ]}
];
const viewer = $('#viewer');
const scenery = $('.scenery');
const expand = $('.see');
const playback = $('.playback');
let cover=0, requested=0, revision=0, currentPhoto=0, collection=collections[0];
let paused=reduced.matches, inView=true, timer;
function cycle(){
  clearTimeout(timer);
  if(!paused && inView && !document.hidden && !$('dialog[open]') && !topBar.classList.contains('open')){
    timer=setTimeout(()=>switchSky(1,true),8500);
  }
}
function setPause(value){
  paused=value;
  playback.setAttribute('aria-label',paused?'播放轮播':'暂停轮播');
  playback.querySelector('path').setAttribute('d',paused?'M6 4l10 6-10 6Z':'M6 4v12M14 4v12');
  cycle();
}
async function switchSky(dir,automatic=false){
  if(!automatic) setPause(true);
  const ticket=++revision;
  requested=(requested+dir+covers.length)%covers.length;
  const [id,title,alt]=covers[requested];
  const picture=document.createElement('picture');
  const source=document.createElement('source');
  source.media='(max-width: 700px)';
  source.srcset='images/'+id+'-sm.webp';
  const img=new Image();
  img.alt=alt;
  img.className='sky';
  img.dataset.id=id;
  picture.append(source,img);
  img.src='images/'+id+'.webp';
  try {await img.decode()} catch {
    if(ticket===revision){requested=cover;cycle()}
    return;
  }
  if(ticket!==revision) return;
  if(automatic && (paused || !inView || document.hidden || $('dialog[open]'))){
    requested=cover;
    cycle();
    return;
  }
  const previous=scenery.querySelector('picture.current');
  previous.classList.remove('current');
  previous.setAttribute('aria-hidden','true');
  cover=requested;
  picture.className='current';
  scenery.append(picture);
  hero.dataset.sky=id;
  if(reduced.matches || !picture.animate) previous.remove();
  else {
    const animation=picture.animate([{opacity:0},{opacity:1}],{duration:740,easing:'ease-in-out'});
    animation.onfinish=()=>previous.remove();
  }
  expand.dataset.photo=id;
  expand.querySelector('span').textContent=title;
  expand.setAttribute('aria-label','放大《'+title+'》');
  $('.meter b').textContent=pad(cover+1);
  cycle();
}
all('[data-dir]').forEach(btn=>btn.onclick=()=>switchSky(+btn.dataset.dir));
playback.onclick=()=>setPause(!paused);
setPause(paused);
if('IntersectionObserver' in window){
  new IntersectionObserver(([entry])=>{
    inView=entry.intersectionRatio>=.65;
    cycle();
  },{threshold:[.65]}).observe(hero);
}
reduced.addEventListener('change',()=>{scheduleNav();if(reduced.matches)setPause(true)});
document.addEventListener('visibilitychange',cycle);
all('dialog').forEach(el=>el.addEventListener('close',cycle));

function showImage(index){
  const {name,items}=collection;
  currentPhoto=(index+items.length)%items.length;
  const [id,title,alt]=items[currentPhoto];
  const product=name==='CUKTECH';
  viewer.classList.toggle('product-gallery',product);
  viewer.classList.toggle('single',items.length===1);
  $('#fullImage').alt=alt;
  $('#fullImage').src='images/'+id+(product?'.jpg':'.webp');
  $('#photoIndex').textContent=items.length===1?name:name+'   /   '+pad(currentPhoto+1)+' — '+pad(items.length);
  $('#photoTitle').textContent=title;
  if(!viewer.open) viewer.showModal();
  cycle();
}
all('[data-photo]').forEach(btn=>btn.onclick=()=>{
  const selected=btn.dataset.photo;
  collection=collections.find(album=>album.items.some(([id])=>id===selected));
  showImage(collection.items.findIndex(([id])=>id===selected));
});
all('[data-step]').forEach(btn=>btn.onclick=()=>showImage(currentPhoto+Number(btn.dataset.step)));
viewer.addEventListener('keydown',event=>{
  if(event.key==='ArrowLeft') showImage(currentPhoto-1);
  if(event.key==='ArrowRight') showImage(currentPhoto+1);
});
function swipe(el,change){
  let start;
  el.addEventListener('touchstart',e=>{start=e.touches.length===1?e.touches[0]:null},{passive:true});
  el.addEventListener('touchend',e=>{
    if(!start) return;
    const dx=e.changedTouches[0].clientX-start.clientX;
    const dy=e.changedTouches[0].clientY-start.clientY;
    if(Math.abs(dx)>65 && Math.abs(dx)>Math.abs(dy)*1.7) change(dx<0?1:-1);
    start=null;
  },{passive:true});
}
swipe($('.canvas'),dir=>showImage(currentPhoto+dir));
swipe($('.hero'),switchSky);
all('[data-close]').forEach(btn=>btn.onclick=()=>btn.closest('dialog').close());
all('dialog').forEach(d=>d.addEventListener('click',e=>{
  if(e.target!==d) return;
  const b=d.getBoundingClientRect();
  if(e.clientX<b.left||e.clientX>b.right||e.clientY<b.top||e.clientY>b.bottom)d.close();
}));

const cases = {
  pdf:`<h2 id="articleTitle">目录都对了，正文呢？</h2>
    <p>复习的时候，我想把讲义、课本、错题放在一个地方，能按章节搜到原文，也能随手写批注。如果全靠手动调整排版，每换一本书都要从头来过。</p>
    <h3>从一本到五十多份</h3>
    <p>我把这套方法做成了一个 Codex Skill。Python 按页数和文件大小拆分资料，调用 MinerU 解析。遇到中断，下一次可以接着跑。再对照目录、书签和上下文整理标题，把跨页段落接起来，插图和章节一起交给 Obsidian。</p>
    <p>我先后处理了 50 多份教材和讲义。真正费心的是发现哪些内容丢了。目录看着没问题，翻到那一页，公式可能已经不见了。</p>
    <h3>试着校读一份三页的样本</h3>
    <p>这是项目里的合成测试样例。标题「1.2 Beta」被误判成页脚，恢复后，目录匹配了 2 项，共 2 项。现在能交付了吗？</p>
    <details><summary>查看第 3 页的比对结果</summary>
      <p>有两处还得回原页确认。解析器读到了这些内容，但在导出的 Markdown 中没有找到匹配。</p>
      <p>01 · 被分到页脚的正文<code>part001:p2:b1<br>CPU time = instruction count × CPI / frequency. This actual body paragraph was omitted.</code></p>
      <p>02 · 公式<code>part001:p2:b5<br>1+1=2</code></p>
    </details>
    <h3>留下证据，回原页判断</h3>
    <p>我让工具按分片比对识别出的内容块与导出的笔记，把可疑内容、原页码和位置单独列出来，留给人核对。如果识别器一开始就漏读了，靠这一步也找不回来。公式和表格仍然需要抽查。</p>
    <h3>如果别人也要用呢？</h3>
    <p>我试着给有需求的人转了一份样本。谈到报价才发现，个人能承担的费用和公司的采购流程是两回事。我还得搞清楚资料能否交给第三方、任务排队多久，才能给一个靠谱的交期。</p>`,
  router:`<h2 id="articleTitle">打开手机，看一眼家里的网络</h2>
    <p>原来我想查家里网络是否正常、套餐还剩多少，得先登录路由器，再打开管理面板。我把最常看的信息挑出来，借助 AI 用 JavaScript 和 Scriptable 做了一套 iOS 小组件。</p>
    <div class="preview">
      <div class="tabs" aria-label="切换布局预览"><button data-view="router" aria-pressed="true">深色</button><button data-view="light" aria-pressed="false">浅色</button><button data-view="medium" aria-pressed="false">中号</button><button data-view="lock" aria-pressed="false">锁屏</button></div>
      <img src="images/router.webp" alt="家庭网络深色组件预览">
      <small>模拟数据 · 界面布局预览</small>
    </div>
    <h3>屏幕越小，留下的东西越少</h3>
    <p>大组件放状态、网络出口、订阅有效期、套餐余量和更新时间。中号优先展示常用信息，锁屏只保留状态和开关入口。</p>
    <h3>网络不通时，面板该显示什么？</h3>
    <p>在家先连局域网，离开家再尝试远程连接。请求失败时保留上次读到的数据和更新时间。旧数据可以参考，但不能让人误以为它刚刚刷新过。</p>`,
  degree:`<h2 id="articleTitle">毕业之后，大家去了哪里？</h2>
    <p>本科毕业设计从一个问题开始。学校每届都会积累毕业生去向记录，光看一列列城市和就业信息，很难看出哪些毕业生的选择相似，他们又集中去了哪些地区。</p>
    <h3>先找相似的人，再看他们去了哪里</h3>
    <p>我用 Python 清理数据，按就业特征做聚类，再用 ECharts 把不同群体的地域分布画出来。这样就能从整体分布切到各组对比。聚类展示了相似性，选择背后的原因还得问当事人。</p>
    <h3>我和 AI 怎么分工</h3>
    <p>我整理需求和分析流程，借助 Cursor 生成代码，再逐步跑通。最深的教训是先想清楚一张图要回答什么问题，确定每项数据的含义，再动手做页面。</p>`
};
function readCase(id){
  $('#article').innerHTML=cases[id];
  $('#reader').showModal();
  $('#reader').scrollTop=0;
  all('[data-view]').forEach(button=>button.onclick=()=>{
    const img=$('.preview img');
    img.src='images/'+button.dataset.view+'.webp';
    img.alt='家庭网络'+button.textContent+'组件预览';
    all('[data-view]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
  });
}
all('[data-case]').forEach(btn=>btn.onclick=()=>readCase(btn.dataset.case));

// All answers are selected from this fixed, public collection. Nothing is sent to a server.
const archive=[
 ['星球研究所 星球 合作摄影师 摄影师证书 证书 认证 签约 作品授权 素材授权','2025 年，星球研究所主动联系我购买摄影素材，并为我颁发了当年的合作摄影师证书，认证期至 2025 年 12 月 31 日。','看 2025 年合作证书','#planets'],
 ['教育 学历 学校 本科 专业 毕业于 太原理工 上海 哪里 城市 自我介绍 你是谁 关于你 介绍一下','我叫韩享，住在上海。2025 年从太原理工大学软件工程专业毕业，平时喜欢做 AI 工具，也拍天文和鸟类。','关于我','#about'],
 ['ai 人工智能 工具 pdf 解析 笔记 知识库 讲义 mineru 文档 知识管理 obsidian 自动化 python codex 项目 技术 编程 开发 skill','我把 PDF 分片、解析、整理和校读做成了 Codex Skill，处理过 50 多份教材和讲义。最有意思的是怎么发现“看起来没问题”的漏字和漏公式。','查看校读案例','pdf'],
 ['手机 家庭 网络 路由 router ios openwrt scriptable 小组件 物联网 javascript 面板','我给家里的 OpenWrt 路由器做了手机小组件。锁屏能看状态，桌面能查套餐余量。断网时会保留缓存和上次更新时间。','切换组件预览','router'],
 ['毕设 毕业设计 论文 数据 数据分析 可视化 聚类 就业 流向 cursor echarts','我在毕业设计里用 Python 整理毕业生就业数据，按就业特征聚类，再用 ECharts 对比各组的地域分布，开发过程有 Cursor 辅助。','查看毕业设计','degree'],
 ['鸟 爆款 公众号 选题 内容 运营 微信 传播 通讯社 文章 人民网 奖 媒体 新闻','我发起过一期校园鸟类专题，统筹十余位同学制作图文、视频和鸟鸣音频。专题阅读超过 10 万，入选人民网 2023 年高校优秀校园新闻作品。','看专题和入选名单','#birds'],
 ['带人 团队 管理 天文社 社团 社长 讲课 教课 教学 授课 培训 组织 领导 科普 招新 协调','我连任两届清泽天文社社长，和管理团队招了约 200 名新成员，组建天文摄影部门，还用七个周末讲了 20 多小时摄影课。','看天文社的经历','#club'],
 ['生意 毕业照 校园创业 创业 客户 商业 定价 推广 工作室 delta 拍摄服务 交付 销售 套餐 广告 经营','我和两位朋友办过校园摄影工作室。我负责定价、宣传、沟通和交付。比起在微博上发广告，熟人介绍和客户推荐带来的订单更多。','看工作室的经营经历','#studio'],
 ['品牌 商业合作 合作 产品图 酷态科 cuktech 商拍 产品拍摄 商业摄影 充电宝 移动电源 产品摄影 商务','我为酷态科拍过一组移动电源照片，从黑底静物、接口细节到电脑和手机同时充电的场景。这里选了 8 张。','看商业拍摄案例','#brand'],
 ['月食 月全食 红月亮 月亮 乾楼 金箍棒 央媒 新华 直播 大同','我在大同古城墙乾楼前连续拍摄，把不同时刻的月亮叠在一张图里。新华社后来用了这张照片。那晚学校也在直播月食，我参与了前期资源协调。','看月全食照片和新闻原文','#eclipse'],
 ['星空 摄影 银河 照片 拍星 相机 天文 作品 爱好 影像 兴趣 星空摄影 彗星 图片 荷叶坪 猎户 触摸星辰','我喜欢带相机进山。相册里有禾木的树梢、天文台的射电望远镜，还有我在大同古城墙前等到的一场月全食。','打开影像集','#photos'],
 ['联系 找你 小红书 github 私信 账号 主页 邮箱 电话 微信号','可以在小红书私信「还想去拍星」。页面底部有公开主页。','去联系方式','#contact']
];
const assistant=$('#assistant');
const field=$('#question input');
all('[data-ask]').forEach(button=>button.onclick=()=>{
  assistant.showModal();
  if(matchMedia('(pointer:fine)').matches) field.focus({preventScroll:true});
});
function answer(question){
  const q=question.trim().toLowerCase().replace(/\s/g,'');
  if(!q) return;
  const matches=archive.map(([tags,body,label,target])=>{
    const score=tags.split(' ').reduce((total,tag)=>total+((q.includes(tag)||(tag==='关于你'&&['韩享','hanxiang','你好'].includes(q)))?Math.min(6,tag.length):0),0);
    return {score,body,label,target};
  }).filter(row=>row.score>0).sort((a,b)=>b.score-a.score);
  const result=$('#answer');
  const title=document.createElement('b');
  title.textContent=question;
  result.replaceChildren(title);
  const text=document.createElement('p');
  if(matches.length===0){
    text.textContent='公开档案里暂时没有这个问题的答案。可以换个关键词，比如「知识库」「带团队」或「商业摄影」。';
    result.append(text);
  } else {
    const best=matches[0];
    text.textContent=best.body;
    result.append(text);
    const action=document.createElement('button');
    action.className='lineLink';
    action.textContent=best.label+' ↗';
    action.onclick=()=>{
      assistant.close();
      if(best.target.startsWith('#')) {
        const target=$(best.target);
        target.tabIndex=-1;
        target.focus({preventScroll:true});
        target.scrollIntoView({block:'start'});
      } else readCase(best.target);
    };
    result.append(action);
  }
  field.value='';
  field.blur();
  $('.chat').scrollTop=$('.chat').scrollHeight;
}
$('#question').onsubmit=e=>{e.preventDefault();answer(field.value)};
all('.topics button').forEach(btn=>btn.onclick=()=>answer(btn.textContent));
