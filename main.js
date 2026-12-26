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
  $('.top').classList.toggle('open',show);
  menu.setAttribute('aria-expanded',String(show));
}
menu.onclick = () => openMenu(menu.getAttribute('aria-expanded') !== 'true');
document.addEventListener('click',e=>{if(!menu.contains(e.target)) openMenu(false)});
document.addEventListener('keydown',e=>{if(e.key==='Escape') openMenu(false)});
function updateNav(){
  $('.top').classList.toggle('scrolled',scrollY>55);
  const active = chapters.filter(([a,section])=>section.getBoundingClientRect().top<innerHeight*.37).pop();
  chapters.forEach(([a])=>{
    if(active && active[0]===a && $('#contact').getBoundingClientRect().top>innerHeight*.55) a.setAttribute('aria-current','location');
    else a.removeAttribute('aria-current');
  });
}
addEventListener('scroll',updateNav,{passive:true});
addEventListener('resize',updateNav);
updateNav();

const photos = [
  ['orion','猎户座下','猎户座下的山脊、车和人'],
  ['ridge','荷叶坪的银河','银河升起在草山之上'],
  ['trails','帐篷外的星轨','湖边的帐篷与一道道星轨'],
  ['moon','乾楼月全食序列','山西大同古城墙上空的月全食轨迹'],
  ['dish','南山天文台','乌鲁木齐南山天文台与星图'],
  ['comet','紫金山–阿特拉斯彗星','库伦淖尔上空的长尾彗星'],
  ['forest','星空之门','禾木援疆桥上空，树梢围出一圈星空'],
  ['nebula','猎户座大星云','猎户座大星云的结构与色彩'],
  ['mist','银河落九天','在荷叶坪拍摄的云海与银河']
];
let cover = 0, revision = 0, currentPhoto = 0;
const viewer = $('#viewer');
async function switchSky(dir){
  const ticket=++revision;
  cover=(cover+dir+3)%3;
  const [id,title,alt]=photos[cover];
  const img=new Image();
  img.alt=alt;
  img.className='sky';
  img.src='images/'+(id==='orion'&&innerWidth<700?'orion-sm':id)+'.webp';
  try {await img.decode()} catch {return}
  if(ticket!==revision) return;
  $('.scenery').replaceChildren(img);
  $('.see').dataset.photo=id;
  $('.see span').textContent=title;
  $('.meter b').textContent=pad(cover+1);
}
all('[data-dir]').forEach(btn=>btn.onclick=()=>switchSky(+btn.dataset.dir));
function showImage(index){
  currentPhoto=(index+photos.length)%photos.length;
  const [id,title,alt]=photos[currentPhoto];
  $('#fullImage').alt=alt;
  $('#fullImage').src='images/'+id+'.webp';
  $('#photoIndex').textContent='HAN XIANG   /   '+pad(currentPhoto+1)+' — '+pad(photos.length);
  $('#photoTitle').textContent=title;
  if(!viewer.open) viewer.showModal();
}
all('[data-photo]').forEach(btn=>btn.onclick=()=>showImage(photos.findIndex(([id])=>id===btn.dataset.photo)));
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
 ['教育 学历 学校 本科 专业 毕业于 太原理工 上海 哪里 城市 自我介绍 你是谁 关于你 介绍一下','我叫韩享，住在上海。2025 年从太原理工大学软件工程专业毕业，平时喜欢做 AI 工具，也拍天文和鸟类。','关于我','#about'],
 ['ai 人工智能 工具 pdf 解析 笔记 知识库 讲义 mineru 文档 知识管理 obsidian 自动化 python codex 项目 技术 编程 开发 skill','我把 PDF 分片、解析、整理和校读做成了 Codex Skill，处理过 50 多份教材和讲义。最有意思的是怎么发现“看起来没问题”的漏字和漏公式。','查看校读案例','pdf'],
 ['手机 家庭 网络 路由 router ios openwrt scriptable 小组件 物联网 javascript 面板','我给家里的 OpenWrt 路由器做了手机小组件。锁屏能看状态，桌面能查套餐余量。断网时会保留缓存和上次更新时间。','切换组件预览','router'],
 ['毕设 毕业设计 论文 数据 数据分析 可视化 聚类 就业 流向 cursor echarts','我在毕业设计里用 Python 整理毕业生就业数据，按就业特征聚类，再用 ECharts 对比各组的地域分布，开发过程有 Cursor 辅助。','查看毕业设计','degree'],
 ['鸟 爆款 公众号 选题 内容 运营 微信 传播 通讯社 文章 人民网 奖 媒体 新闻','我发起过一期校园鸟类专题，统筹十余位同学制作图文、视频和鸟鸣音频。专题阅读超过 10 万，入选人民网 2023 年高校优秀校园新闻作品。','看专题和入选名单','#birds'],
 ['带人 团队 管理 天文社 社团 社长 讲课 教课 教学 授课 培训 组织 领导 科普 招新 协调','我连任两届清泽天文社社长，和管理团队招了约 200 名新成员，组建天文摄影部门，还用七个周末讲了 20 多小时摄影课。','看天文社的经历','#club'],
 ['生意 毕业照 校园创业 创业 客户 商业 定价 推广 工作室 delta 拍摄服务 交付 销售','我和两位朋友办过校园摄影工作室。我负责定价、宣传、沟通和交付。比起在微博上发广告，熟人介绍和客户推荐带来的订单更多。','看工作室的经营经历','#studio'],
 ['品牌 商业合作 合作 广告 产品图 酷态科 商拍 商业摄影 充电宝 荷叶坪 商务','我为酷态科拍过移动电源的产品图，也把山里镜头结露和设备供电的经历写进了一篇银河拍摄手记。','看商业拍摄案例','#brand'],
 ['月食 月全食 红月亮 月亮 乾楼 金箍棒 央媒 新华 直播 大同','我在大同古城墙乾楼前连续拍摄，把不同时刻的月亮叠在一张图里。新华社后来用了这张照片。那晚学校也在直播月食，我参与了前期资源协调。','看月全食照片和新闻原文','#eclipse'],
 ['星空 摄影 银河 照片 拍星 相机 天文 作品 爱好 影像 兴趣 星空摄影 彗星 图片','我喜欢带相机进山。相册里有禾木的树梢、天文台的射电望远镜，还有我在大同古城墙前等到的一场月全食。','打开影像集','#photos'],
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
