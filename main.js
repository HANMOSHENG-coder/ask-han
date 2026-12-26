'use strict';
const english = document.documentElement.lang === 'en';
const galleryPage = english ? 'gallery-en.html' : 'gallery.html';
const $ = s => document.querySelector(s);
const all = s => [...document.querySelectorAll(s)];
// Bookmarks from the one-page site still open the corresponding gallery section.
function followGalleryLink() {
  if (['#photos','#eclipse','#planets'].includes(location.hash)) {
    location.replace(galleryPage+location.hash);
  }
}
followGalleryLink();
addEventListener('hashchange',followGalleryLink);
const clock = new Intl.DateTimeFormat('en-GB',{timeZone:'Asia/Shanghai',hour:'2-digit',minute:'2-digit',second:'2-digit',hourCycle:'h23'});
function tick(){ $('#time').textContent = clock.format(new Date()); }
tick();
setInterval(tick,1000);


const chapters = all('nav a[href^="#"]').map(a => [a, $(a.hash)]);
const language = $('.language');
const scenes = all('.scene');
const header = $('.top');
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)');
const fallbackBodies = CSS.supports('animation-timeline:view()') ? null :
  scenes.map(scene=>scene.querySelector('.sceneBody'));
const progress = $('.progress');
let navFrame = 0, stops = [], scrollRange = 0;
let lastSection = null;

// The chapter boxes change on resize, not with every tick of the trackpad.
// Measure the untransformed sections, never the animated content inside them.
function measureScenes(){
  const y = scrollY;
  stops = scenes.map(el=>{
    const rect = el.getBoundingClientRect();
    const active = chapters.find(([,section])=>section.contains(el))?.[0];
    return {top:y+rect.top, bottom:y+rect.bottom, active};
  });
  scrollRange = Math.max(0,document.documentElement.scrollHeight-innerHeight);
  scheduleNav();
}
function currentScene(){
  const mid = scrollY+innerHeight/2;
  const index = stops.findIndex(stop=>stop.bottom>mid);
  return index<0 ? stops.length-1 : index;
}
function updateNav(){
  navFrame = 0;
  const y = Math.max(0,scrollY);
  const index = currentScene();
  const active = stops[index].active;
  const hash = index ? '#'+scenes[index].id : '';
  // Older browsers tie the entrance to the same scroll position as the nav.
  // Nothing should continue to slide into place after the page has stopped.
  fallbackBodies?.forEach((body,i)=>{
    if(!body)return;
    const remaining = reduceMotion.matches ? 0 :
      Math.max(0,Math.min(1,(stops[i].top-y-innerHeight*.06)/(innerHeight*.94)));
    body.style.opacity=remaining ? String(1-.88*remaining) : '';
    body.style.transform=remaining ? 'translateY('+remaining*26+'px)' : '';
  });
  header.classList.toggle('scrolled',y>48);
  if (language.hash!==hash) language.hash=hash;
  if(lastSection !== active){
    lastSection?.removeAttribute('aria-current');
    active?.setAttribute('aria-current','location');
    lastSection = active;
  }
  progress.style.transform = 'scaleX(' + (scrollRange?Math.min(y/scrollRange,1):0) + ')';
}
function scheduleNav(){
  if(!navFrame) navFrame=requestAnimationFrame(updateNav);
}
addEventListener('scroll',scheduleNav,{passive:true});
addEventListener('resize',measureScenes);
addEventListener('pageshow',measureScenes);
const sceneSizes = new ResizeObserver(measureScenes);
scenes.forEach(el=>sceneSizes.observe(el,{box:'border-box'}));
measureScenes();

// A short mouse-wheel tick otherwise snaps back to the very same panel.
// Leave touch inertia, scrolling within tall sections, and dialogs to the browser.
let lastWheel = -Infinity, distance = 0, destination = null;
addEventListener('wheel',event=>{
  if (!event.cancelable || event.ctrlKey || event.metaKey || event.shiftKey ||
      Math.abs(event.deltaX)>=Math.abs(event.deltaY) || reduceMotion.matches ||
      window.visualViewport?.scale>1 || $('dialog[open]') || event.target.closest?.('textarea')) return;

  const direction = Math.sign(event.deltaY);
  const now = performance.now();
  if (now-lastWheel>900) resetWheel();
  const reverse = distance * direction < 0;
  const newGesture = reverse || now-lastWheel > 150;
  lastWheel = now;
  if (newGesture) distance = 0;
  if (destination!==null && !reverse) {
    // Ignore momentum, without a layout read or a new scroll for each event.
    const stop=stops[destination];
    const settled=Math.abs(stop.top-scrollY)<2 || Math.abs(stop.bottom-scrollY-innerHeight)<2;
    if (!newGesture || (!settled && currentScene()!==destination)) {
      event.preventDefault();
      return;
    }
  }
  const index = destination!==null && reverse ? destination : currentScene();
  destination = null;
  const next = index+direction;
  if (!scenes[next]) return;
  const current = stops[index];
  if (current.bottom-current.top > innerHeight+1 &&
      (direction>0 ? current.bottom>scrollY+innerHeight+1 : current.top<scrollY-1)) return;
  event.preventDefault();
  distance += event.deltaY * (event.deltaMode===1 ? 16 : event.deltaMode===2 ? innerHeight : 1);
  if (Math.abs(distance)<24) return;
  destination = next;
  const tall = stops[next].bottom-stops[next].top>innerHeight+1;
  scenes[next].scrollIntoView({behavior:'smooth',block:direction<0 && tall?'end':'start'});
},{passive:false});
function resetWheel(){
  lastWheel = -Infinity;
  destination = null;
  distance = 0;
}
for (const type of ['pointerdown','keydown','resize','pageshow']) addEventListener(type,resetWheel);

reduceMotion.addEventListener('change',scheduleNav);

$('#copy').onclick = async () => {
  const prompt = $('#prompt');
  const notice = $('#notice');
  try {
    await navigator.clipboard.writeText(prompt.value);
    prompt.hidden = true;
    notice.textContent = english ? 'Copied. Attach the ZIP in Codex and paste the prompt.' : '已复制。请将下载的压缩包和指令一起交给 Codex。';
  } catch {
    prompt.hidden = false;
    prompt.select();
    notice.textContent = english ? 'Select Copy, then paste the prompt in Codex with the ZIP attached.' : '指令已选中，请复制后连同压缩包一起交给 Codex。';
  }
};

// All answers are selected from this fixed, public collection. Nothing is sent to a server.
const archive=english ? [
 ['introduce aboutyou hanxiang whoareyou education university degree college shanghai based located','I’m Han Xiang. I graduated from Taiyuan University of Technology in 2025 with a degree in software engineering. I’m based in Shanghai.','About me','#about'],
 ['project built build develop software engineering technical code coding programming','I built a graduate employment dashboard, an iOS home network widget and a tool that organizes PDF documents into Markdown notes.','Software projects','#projects'],
 ['pdf trial try tool skill obsidian rag knowledgebase document automation codex markdown notes download','I used this skill to process 50+ textbooks and handouts. It can resume interrupted jobs and flag missing text or equations. You can try the included example offline.','Try the skill','#kit'],
 ['widget router network ios openwrt scriptable restapi javascript','My iOS widget uses JavaScript and Scriptable to show router status and remaining data allowance through a REST API.','Home network widget','#router'],
 ['thesis capstone graduationproject employment graduate cluster python chart echarts analysis visualization famd kmeans k-means silhouette','The dashboard filters by major and graduation year. I used FAMD to combine job categories and salaries, applied K-Means and hierarchical clustering, and evaluated the results with silhouette scores. The demo uses simulated records to compare destinations.','View the project','#degree'],
 ['brand productphoto cuktech charging charger influencer creator collaboration','I worked with CUKTECH as a creator. I shot product close-ups and showed how its power bank charges a laptop and phone together.','Brand collaboration','#brand-work'],
 ['bird article story journalism content wechat media news people.cn editorial','I pitched a guide to the birds on campus, provided most of the images and coordinated about ten contributors. It drew over 100,000 reads on WeChat and was selected by People.cn in 2023.','Read the story','#birds'],
 ['team people leadership manage led teach training astronomy club society class lessons','I served two terms as president of Qingze Astronomy Club. I built an astrophotography course and taught over 60 hours. We recruited over 200 members and hosted public observing nights.','Campus leadership','#club'],
 ['studio business founder client delta commercial poster sales customer graduationphoto','I ran a campus photo studio with two friends. We set common standards for booking, shooting and delivery. About 50 bookings came in over three years, mostly through personal contacts and referrals.','Studio posters','#studio'],
 ['award competition honor prize won distinction','I received an Excellence Award in the China Starry Sky Geography Competition.','Gallery','gallery-en.html'],
 ['eclipse moon lunar xinhua datong livestream','I combined exposures of a lunar eclipse over the old city wall of Datong. Xinhua published the photograph. I also helped my university arrange equipment and crew for its livestream.','See the eclipse','gallery-en.html#eclipse'],
 ['planets certificate license licensing collaboration','In 2025, the Institute for Planets licensed a photograph from me and issued a certificate naming me as a contributing photographer for that year.','See the certificate','gallery-en.html#planets'],
 ['photo gallery image stars night sky orion csva camera astrophotography tuchong','I photograph the night sky and wildlife. Xinhua has published my work, and I contribute to Visual China Group and Tuchong.','Gallery','gallery-en.html'],
 ['contact email reach github instagram social xiaohongshu hire getintouch','Email me at hanmosheng@gmail.com or send me a message on Instagram or Xiaohongshu.','Contact','#contact']
] : [
 ['教育 学历 学校 211 双一流 本科 专业 毕业于 太原理工 上海 哪里 城市 自我介绍 你是谁 关于你 介绍一下','我叫韩享，2025 年毕业于太原理工大学（211 工程、双一流），软件工程本科，现居上海。我做过软件开发和校媒运营，也经营过三年摄影工作室。','个人简介','#about'],
 ['项目 技术 软件 编程 工程师 开发 实践 做过哪些软件项目 工程 人工智能 ai','我用 Cursor 辅助开发了毕业生就业流向分析系统，还做了 iOS 家庭网络组件和一个能自动整理长篇 PDF 的 Codex Skill。','查看技术实践','#projects'],
 ['工具 pdf 解析 笔记 知识库 讲义 文档 知识管理 obsidian 自动化 codex skill 试用 下载 复制 rag markdown 校读','我用这个 Skill 处理过 50 多份教材和讲义。它能自动拆分长文档、断点续跑、按章整理图文，并把导出时可能漏掉的段落和公式列在校读清单里。下载包中有可离线运行的模拟样例。','试用 PDF 自动化工具','#kit'],
 ['手机 家庭 网络 路由 router ios openwrt scriptable 小组件 javascript 面板','我用 JavaScript 和 Scriptable 做了一个 iOS 组件，通过 REST API 读取 OpenWrt 路由器状态和套餐余量。','家庭网络组件','#router'],
 ['毕设 毕业设计 就业数据 数据分析 可视化 聚类 就业 流向 cursor echarts python famd kmeans k-means 轮廓系数 降维','系统支持按专业和毕业年份筛选样本。用 FAMD 对岗位类别、薪资等混合特征降维，支持 K-Means 和层次聚类。用轮廓系数评估聚类质量，再比较各组的就业去向。这次演示使用模拟数据。','查看毕业设计','#degree'],
 ['酷态科 cuktech 移动电源 充电宝 商拍 产品图 商业摄影 合作达人 品牌合作 产品摄影','我以合作达人身份为酷态科拍摄移动电源产品图。除了金属外壳特写，也拍了电脑和手机同时充电的使用场景。','查看品牌合作','#brand-work'],
 ['鸟 党委 宣传部 爆款 公众号 选题 内容 运营 微信 传播 通讯社 文章 人民网 媒体 新闻 校媒','担任校党委宣传部学生通讯社副社长期间，我发起校园鸟类专题，统筹约 10 位同学制作图文、视频和鸟鸣图鉴。专题入选人民网 2023 年高校优秀校园新闻作品，阅读量超 10 万。','看专题和入选名单','#birds'],
 ['带人 团队 管理 天文社 社团 社长 讲课 教课 教学 授课 培训 组织 领导 科普 招新 协调','我连任两届清泽天文社社长，组建天文摄影部，从零开发天文摄影课程，累计授课 60 余小时。任内招新 200 余人，组织中秋赏月等多场观测活动。','看天文社的经历','#club'],
 ['生意 毕业照 校园创业 创业 客户 商业 商业化 定价 获客 推广 工作室 delta 拍摄服务 交付 销售 套餐 广告 经营','我们只招募有平台签约经历的摄影师，提前约定拍摄场景、服装道具和两周内交付。我负责宣传、客户洽谈和拍摄交付。三年共接约 50 单，主要靠熟人和转介绍。','翻看工作室海报','#studio'],
 ['获奖 拿奖 奖项 荣誉 比赛 摄影奖 星空地理 大赛 优秀奖','我获得过中国星空地理大赛优秀奖。','看摄影作品','gallery.html'],
 ['月食 月全食 红月亮 月亮 乾楼 金箍棒 央媒 新华 供稿 直播 大同','我在大同古城墙乾楼前连续拍摄，把不同时刻的月亮叠在一张图里。新华社后来用了这张照片。那晚学校也在直播月食，我参与了前期资源协调。','看月全食照片','gallery.html#eclipse'],
 ['星球研究所 星球 合作摄影师 摄影师证书 证书 认证 作品授权 素材授权','2025 年，星球研究所主动联系我购买摄影素材，并为我颁发了当年的合作摄影师证书，认证期至 2025 年 12 月 31 日。','看 2025 年合作证书','gallery.html#planets'],
 ['星空 摄影 画廊 影像 银河 照片 拍星 相机 天文 作品 爱好 兴趣 星空摄影 彗星 图片 荷叶坪 猎户 触摸星辰 星联 csva 夜空中国 视觉中国 图虫 签约','我是星联 CSVA、夜空中国摄影师，也是视觉中国和图虫的签约摄影师。我的月全食照片曾由新华社发布。','看摄影作品','gallery.html'],
 ['联系 找你 找到你 小红书 github instagram 邮件 email 私信 账号 主页 邮箱 电话 微信号','可以给我发邮件到 3182734013@qq.com，也可以通过 Instagram 或小红书私信我。','去联系方式','#contact']
];
const assistant=$('#assistant');
const field=$('#question input');
all('[data-ask]').forEach(button=>button.onclick=()=>{
  assistant.showModal();
  if(matchMedia('(pointer:fine)').matches) field.focus({preventScroll:true});
});
// Handle questions about outcomes before matching general words like "project".
// Keep unknown metrics out of the profile. All examples are personal or simulated.
function specificAnswer(query){
  const q=query.toLowerCase().replace(/[’']/g,'');
  const local=(cn,en)=>english?en:cn;
  if(/(工作室|毕业照|studio|shoots?).*(订单|几单|多少|orders?|clients?|bookings?)|how many (shoots|bookings)/.test(q)){
    return archive.find(row=>row[3]==='#studio');
  }
  if(/验证.{0,5}需求|用户需求|需求验证|需求调研|需求分析|用户调研|用户访谈|客户反馈|没成交|付费意愿|test demand|validat\w* (?:\w+ ){0,3}(?:need|demand|idea)|user (research|feedback|interview)|willingness to pay/.test(q)){
    return local(
      ['', '有客户咨询批量转换文档。我先试转了样本，但报价超出对方预算，没能成交。这次试单让我意识到，除了转换质量，还得先确认预算和交付期限。','看文档工具','#kit'],
      ['', 'A prospect asked about converting documents in bulk. I delivered a sample, but my quote exceeded their budget. The sale fell through. I learned to check budget and deadline before committing to a trial.','Document tool','#kit']);
  }
  if(/用户数|用户量|日活|月活|留存|活跃用户|用户规模|多少.{0,6}(?:用户|客户)|多少人.{0,3}(?:用|试|体验)|几(?:个)?用户|谁在用|有人用|用户有多少|多少人在用|how many (?:\w+ ){0,3}(users|people|customers)|user (count|base|numbers)|retention|active users|\b(dau|mau)\b|who uses/.test(q)){
    if(/天文社|团队|招新|社团|club|team|recruit/.test(q))return archive.find(row=>row[3]==='#club');
    if(/鸟|专题|bird|article/.test(q))return archive.find(row=>row[3]==='#birds');
    return local(
      ['', '目前没有可核实的活跃用户数据。50 余份是我自己处理的资料量，毕业设计演示中的 240 条是模拟记录。','查看项目','#projects'],
      ['', 'I don’t have verified active-user figures. The 50+ documents are from my own library. The dashboard uses 240 simulated records.','See projects','#projects']);
  }
  if(/聚类|就业流向|毕设|毕业设计|dashboard|k-means|clustering/.test(q) && /多少|样本|数据量|模拟|结果|how many|sample|results?/.test(q)){
    return local(['','这次演示用 240 条模拟记录，按岗位、单位类型和薪资分成三组，各有 34、152、54 人。城市只用来比较去向，没有参与分组。','查看演示','#degree'],
      ['','This demo uses 240 simulated records. Clustering by role, employer type and salary gave groups of 34, 152 and 54. City was only used for comparison afterwards.','See the replay','#degree']);
  }
  if(/准确率|怎么评估|质量评估|如何评估|准确性|幻觉|答错|答非所问|评测|工作原理|ask\s*han|底层模型|什么模型|大模型|accuracy|hallucinat|evaluat|which model|what model|llm/.test(q)){
    if(/聚类|毕业设计|毕设|clustering|famd|k-means/.test(q)){
      return local(
        ['', '在 240 条模拟记录上，K-Means 分出 3 组，轮廓系数为 0.406。它衡量组内和组间的相对距离，不能解释为预测准确率。','查看演示','#degree'],
        ['', 'K-Means split 240 simulated records into three groups. The silhouette score of 0.406 measures separation, not prediction accuracy.','See the replay','#degree']);
    }
    if(/pdf|文档|公式|markdown|document/.test(q)){
      return local(
        ['', '工具把原始解析结果和导出的 Markdown 做比对。离线样例第 3 页有一段文字和一个公式被标记为待核，仍需人工对照原文。','试用离线样例','#kit'],
        ['', 'The tool checks Markdown against the parser output. In the offline example it flags one paragraph and one equation on page 3 for manual review.','Try the demo','#kit']);
    }
    if(!/ask\s*han|回答|问答|大模型|幻觉|模型|ai|chat|answer|llm|model|hallucinat/.test(q))return undefined;
    return local(['','Ask Han 目前在浏览器里用关键词检索我写好的回答，没有接入大模型，也没有统计过回答准确率。','联系我','#contact'],
      ['','Ask Han matches keywords to answers I wrote. It runs locally, without a language model. I haven’t measured its accuracy yet.','Contact','#contact']);
  }
  if(/转化率|增长率|营收|利润|收入|付费率|成本多少|转化数据|销售额|conversion rate|revenue|profit|growth rate/.test(q))return null;
  if(/ai\s*(产品|工具|运营|应用|项目)|人工智能|\bai (tools?|projects?|products?|operations?)\b/.test(q)){
    return local(['','我把自己整理学习资料的流程做成了一个 Codex Skill。它能批量拆分、解析 PDF，按章整理图文，再标记疑似遗漏的段落和公式。','查看工具','#kit'],
      ['','I made a Codex skill for my study library. It splits and parses PDFs, organizes text and images by chapter, and flags possible omissions for review.','See the tool','#kit']);
  }
  return undefined;
}

function answer(question){
  const q=question.trim().toLowerCase().replace(/\s/g,'');
  if(!q) return;
  const specific=specificAnswer(question);
  const matches=specific===null?[]:specific?[{body:specific[1],label:specific[2],target:specific[3]}]:archive.map(([tags,body,label,target])=>{
    const score=tags.split(' ').reduce((total,tag)=>total+((q.includes(tag)||(tag==='关于你'&&['韩享','hanxiang','你好'].includes(q)))?Math.min(6,tag.length):0),0);
    return {score,body,label,target};
  }).filter(row=>row.score>0).sort((a,b)=>b.score-a.score);
  const result=$('#answer');
  const title=document.createElement('b');
  title.textContent=question;
  result.replaceChildren(title);
  const text=document.createElement('p');
  if(matches.length===0){
    text.textContent=english ? 'I don’t have that information in my profile. Try “PDF”, “studio” or “photography”.' : '公开档案里暂时没有这个问题的答案。可以换个关键词，比如「知识库」「带团队」或「星空摄影」。';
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
      if (best.target.startsWith(galleryPage)) { location.assign(best.target); return; }
      const target=$(best.target);
      target.tabIndex=-1;
      target.focus({preventScroll:true});
      const scene = target.closest('.scene') || target;
      (scene.offsetHeight <= innerHeight + 1 ? scene : target).scrollIntoView({block:'start'});
    };
    result.append(action);
  }
  field.value='';
  field.blur();
  $('.chat').scrollTop=$('.chat').scrollHeight;
}
$('#question').onsubmit=e=>{e.preventDefault();answer(field.value)};
all('.topics button').forEach(btn=>btn.onclick=()=>answer(btn.textContent));
