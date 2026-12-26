'use strict';
const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
// Bookmarks from the one-page site still open the corresponding gallery section.
function followGalleryLink() {
  if (['#photos','#eclipse','#brand','#planets'].includes(location.hash)) {
    location.replace('gallery.html'+location.hash);
  }
}
followGalleryLink();
addEventListener('hashchange',followGalleryLink);
const clock = new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Shanghai',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
function tick(){ $('#time').textContent = clock.format(new Date()); }
tick();
setInterval(tick,1000);


const chapters = all('nav a[href^="#"]').map(a => [a, $(a.hash)]);
const progress = $('.progress');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const compact = matchMedia('(max-width: 760px)');
const contact = $('#contact');
let navFrame = 0;
let lastSection = null;
function updateNav(){
  navFrame = 0;
  const y = Math.max(0, scrollY);
  $('.top').classList.toggle('scrolled',y>48);
  const total = document.documentElement.scrollHeight - innerHeight;
  const active = contact.getBoundingClientRect().top > innerHeight * .55
    ? chapters.filter(([,section]) => section.getBoundingClientRect().top < innerHeight * .37).pop()?.[0]
    : null;
  if(lastSection !== active){
    lastSection?.removeAttribute('aria-current');
    active?.setAttribute('aria-current','location');
    lastSection = active;
  }
  progress.style.transform = 'scaleX(' + (total>0?Math.min(y/total,1):0) + ')';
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
  const elements = all('.studioHead, .entries article, .mini');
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
      const offset = compact.matches ? 6 : 10;
      const motion = el.animate([
        {opacity:.64,transform:'translate3d(0,'+offset+'px,0)'},
        {opacity:1,transform:'translate3d(0,0,0)'}
      ],{duration:compact.matches?230:280,easing:'cubic-bezier(.23,1,.32,1)',fill:'backwards'});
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


$('#copy').onclick = async () => {
  const prompt = $('#prompt');
  const notice = $('#notice');
  try {
    await navigator.clipboard.writeText(prompt.value);
    prompt.hidden = true;
    notice.textContent = '已复制。请将下载的压缩包和指令一起交给 Codex。';
  } catch {
    prompt.hidden = false;
    prompt.select();
    notice.textContent = '指令已选中，请复制后连同压缩包一起交给 Codex。';
  }
};

// All answers are selected from this fixed, public collection. Nothing is sent to a server.
const archive=[
 ['教育 学历 学校 211 双一流 本科 专业 毕业于 太原理工 上海 哪里 城市 自我介绍 你是谁 关于你 介绍一下','我叫韩享，2025 年毕业于太原理工大学（211 工程、双一流），软件工程本科，现居上海。我做过软件开发和校媒运营，也经营过三年摄影工作室。','个人简介','#about'],
 ['项目 技术 软件 编程 工程师 开发 实践 做过哪些软件项目 工程 人工智能 ai','我用 Cursor 辅助开发了毕业生就业流向分析系统，还做了 iOS 家庭网络组件和一个能自动整理长篇 PDF 的 Codex Skill。','查看技术实践','#projects'],
 ['工具 pdf 解析 笔记 知识库 讲义 文档 知识管理 obsidian 自动化 codex skill 试用 下载 复制 rag markdown 校读','我用这个 Skill 处理过 50 多份教材和讲义。它能自动拆分长文档、断点续跑、按章整理图文，并把导出时可能漏掉的段落和公式列在校读清单里。下载包中有可离线运行的模拟样例。','试用 PDF 自动化工具','#kit'],
 ['手机 家庭 网络 路由 router ios openwrt scriptable 小组件 javascript 面板','我用 JavaScript 和 Scriptable 做了一个 iOS 组件，通过 REST API 读取 OpenWrt 路由器状态和套餐余量。','家庭网络组件','#router'],
 ['毕设 毕业设计 就业数据 数据分析 可视化 聚类 就业 流向 cursor echarts python','我在毕业设计里用 Python 整理毕业生就业数据，按就业特征聚类，再用 ECharts 对比各组的地域分布，开发过程有 Cursor 辅助。','查看毕业设计','#degree'],
 ['鸟 爆款 公众号 选题 内容 运营 微信 传播 通讯社 文章 人民网 奖 媒体 新闻 校媒','我发起了一期校园鸟类专题，统筹约 10 位同学制作图文、视频和鸟鸣音频。专题阅读超过 10 万，入选人民网 2023 年高校优秀校园新闻作品。','看专题和入选名单','#birds'],
 ['带人 团队 管理 天文社 社团 社长 讲课 教课 教学 授课 培训 组织 领导 科普 招新 协调','我连任两届清泽天文社社长，和管理团队招了约 200 名新成员，组建天文摄影部门，还用七个周末讲了 20 多小时摄影课。','看天文社的经历','#club'],
 ['生意 毕业照 校园创业 创业 客户 商业 商业化 定价 获客 推广 工作室 delta 拍摄服务 交付 销售 套餐 广告 经营','我和两位朋友一起经营了三年的毕业照业务。我负责广告设计、客户洽谈和交付，主要靠熟人和老客户转介绍。','翻看工作室海报','#studio'],
 ['品牌 商业合作 合作 产品图 酷态科 cuktech 商拍 产品拍摄 商业摄影 充电宝 移动电源 产品摄影 商务','我为酷态科拍过一组移动电源照片，从黑底静物、接口细节到电脑和手机同时充电的场景。这里选了 8 张。','看商业拍摄案例','gallery.html#brand'],
 ['月食 月全食 红月亮 月亮 乾楼 金箍棒 央媒 新华 供稿 直播 大同','我在大同古城墙乾楼前连续拍摄，把不同时刻的月亮叠在一张图里。新华社后来用了这张照片。那晚学校也在直播月食，我参与了前期资源协调。','看月全食照片和新闻原文','gallery.html#eclipse'],
 ['星球研究所 星球 合作摄影师 摄影师证书 证书 认证 作品授权 素材授权','2025 年，星球研究所主动联系我购买摄影素材，并为我颁发了当年的合作摄影师证书，认证期至 2025 年 12 月 31 日。','看 2025 年合作证书','gallery.html#planets'],
 ['星空 摄影 画廊 影像 银河 照片 拍星 相机 天文 作品 爱好 兴趣 星空摄影 彗星 图片 荷叶坪 猎户 触摸星辰 星联 csva 夜空中国 视觉中国 图虫 签约','我是星联 CSVA、夜空中国摄影师，也是视觉中国和图虫的签约摄影师。画廊里有我的星空作品、新华社采用的月食照片和品牌合作案例。','进入个人画廊','gallery.html'],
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
      if (best.target.startsWith('gallery.html')) { location.assign(best.target); return; }
      const target=$(best.target);
      target.tabIndex=-1;
      target.focus({preventScroll:true});
      target.scrollIntoView({block:'start'});
    };
    result.append(action);
  }
  field.value='';
  field.blur();
  $('.chat').scrollTop=$('.chat').scrollHeight;
}
$('#question').onsubmit=e=>{e.preventDefault();answer(field.value)};
all('.topics button').forEach(btn=>btn.onclick=()=>answer(btn.textContent));
