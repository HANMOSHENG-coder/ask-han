// A plan can only reference these public editorial choices. No free text in URLs.
(() => {
'use strict';
const en=document.documentElement.lang==='en';
const L=(cn,eng)=>en?eng:cn;
const makeRoles=L=>({
  ai:L('AI 产品运营','AI product operations'),
  product:L('产品策划','Product management'),
  ops:L('用户运营','Community operations'),
  content:L('内容运营','Editorial & content'),
  data:L('数据分析','Data analysis'),
  engineer:L('软件开发','Software development'),
  brand:L('品牌与商业','Brand & business'),
  project:L('项目协作','Project coordination')
});
const roles=makeRoles(L);
const roleName=(id,isEnglish)=>makeRoles((a,b)=>isEnglish?b:a)[id];
const skills={
  ai:L('AI 应用','AI applications'),automation:L('流程自动化','Automation'),
  analysis:L('数据分析','Analysis'),engineering:L('工程实现','Engineering'),
  research:L('需求验证','User research'),planning:L('方案设计','Planning'),
  content:L('内容策划','Editorial'),photo:L('影像创作','Photography'),
  community:L('社群运营','Community'),teaching:L('课程设计','Teaching'),
  coordination:L('资源协调','Coordination'),sales:L('客户与交付','Client work'),
  growth:L('用户招募','Recruitment')
};
// First element is the strongest evidence. Further entries may complement it.
const evidence={
  ai:['handocs','ask','kit','degree'],automation:['handocs','kit','ask','router'],analysis:['degree','handocs'],
  engineering:['degree','ask','handocs','router','kit'],research:['kit','studio'],planning:['ask','studio','handocs','birds','club'],
  content:['birds','brand','photo'],photo:['photo','brand','birds','live','studio'],
  community:['club','birds'],teaching:['club'],coordination:['live','studio','birds','club'],
  sales:['studio','brand','photo'],growth:['club','studio']
};
const editorial={
  ai:['handocs','ask','kit','degree'],product:['ask','studio','kit','degree'],
  ops:['club','birds','studio'],content:['birds','photo','club','live'],
  data:['degree','handocs','kit'],engineer:['degree','ask','handocs','router'],
  brand:['brand','photo','studio','birds'],project:['studio','live','club','birds']
};
const topics={
  ai:['ai','research','automation'], product:['planning','research'],
  ops:['community','coordination'],content:['content','planning','photo'],
  data:['analysis'],engineer:['engineering','automation'],
  brand:['photo','content','sales'],project:['coordination','planning']
};
const covers=['touch-sm','ridge','forest','look-up-sm','comet','dish'];
const coverDefault={ai:0,product:3,ops:2,content:1,data:5,engineer:5,brand:4,project:3};
const ids=['ask','degree','kit','router','studio','birds','club','brand','photo','live','handocs'];
const short={ask:'a',degree:'d',kit:'k',router:'r',studio:'s',birds:'b',club:'c',brand:'p',photo:'f',live:'l',handocs:'h'};
const keys=Object.keys(skills);
const variants=id=>keys.filter(skill=>evidence[skill].includes(id));
const own=(o,k)=>Object.prototype.hasOwnProperty.call(o,k);
const safeItem=(id,skill)=>({id,skill:variants(id).includes(skill)?skill:variants(id)[0]});
const inputLimit=8000;
const problems=[
  [/\d+\s*[-~至]\s*\d+\s*年|(?:\d+\+?|[一二三四五六七八九十多]+)\s*年.{0,8}(?:经验|工作|相关)|(?:\d+\+?\s*years?\b.*experience)/i,L('全职工作年限','Full-time experience')],
  [/\bSQL\b|Tableau|Power\s?BI\b|Hive\b/i,L('SQL 或商业分析工具实战','SQL or BI tool experience')],
  [/留存率?|付费转化|日活|月活|A\s*\/\s*B\s*(测试|实验)|retention|conversion rate|A\/B test/i,L('用户留存与转化数据','Retention and conversion metrics')],
  [/微调|模型训练|fine.tun|training.{0,6}models/i,L('模型训练或微调','Model training or fine-tuning')],
  [/企业级|生产环境|高并发|大规模部署|production[ -]grade|enterprise deployment/i,L('生产环境部署','Production deployment')],
  [/电商|店铺|天猫|京东|亚马逊|amazon|e-?commerce/i,L('电商平台运营实绩','E-commerce platform experience')],
  [/量化研究|证券|高频交易|quantitative trading/i,L('金融量化研究','Financial modelling')],
  [/研究生|硕士|博士|ph\.?d\b|master.s degree/i,L('研究生学历','Postgraduate degree')]
];
function normalize(raw){
  return String(raw).normalize('NFKC').replace(/[\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,'')
    .replace(/([\u4e00-\u9fff])[ \t]+(?=[\u4e00-\u9fff])/g,'$1').trim().slice(0,inputLimit);
}
const asIds=entries=>entries.map(e=>e.id);
function rank(role,results,commerce=false,platformWork=false){
  const preferred=commerce?['studio','brand']:editorial[role];
  const preference=platformWork?['handocs',...preferred.filter(id=>id!=='handocs')].slice(0,4):preferred;
  const focus=new Map();
  // Role priors are deliberately weak. Direct evidence from the description
  // outranks them, and unsupported requirements earn no points.
  const primary=commerce?['sales']:topics[role];
  primary.forEach((s,i)=>focus.set(s,.69-.105*i));
  results.skills.slice(0,7).forEach(({id,score},i)=>{
    if(own(skills,id)&&score>=.52)focus.set(id,(.6+score*.68)*(1-i*.061));
  });
  const covered=new Set(),chosen=[];
  while(chosen.length<4){
    const candidates=ids.filter(id=>!chosen.some(p=>p.id===id)).map(id=>{
      const pos=preference.indexOf(id);
      const prior=pos<0?0:[1.32,.65,.33,.16][pos];
      const pairs=[];
      for(const [skill,strength] of focus){
        const idx=evidence[skill].indexOf(id);
        if(idx===-1)continue;
        if(strength<.7&&pos<0)continue;
        if(skill==='planning'&&pos<0)continue;
        if(commerce&&!['studio','brand','birds','club','degree'].includes(id))continue;
        if(commerce&&id==='brand'&&skill==='sales')continue;
        if(commerce&&id==='brand'&&skill==='content')continue;
        if(covered.has(skill)&&pos!==1)continue;
        const score=strength*[1,.75,.55,.44,.33][idx]*(covered.has(skill)?.37:1);
        pairs.push({skill,score});
      }
      pairs.sort((a,b)=>b.score-a.score);
      const score=prior+pairs.reduce((value,p,i)=>value+p.score/(i+1),0);
      return {id,score,skill:pairs[0]?.skill};
    }).filter(x=>x.skill).sort((a,b)=>b.score-a.score);
    const best=candidates[0];
    if(!best || (chosen.length&&best.score<.745))break;
    const item=safeItem(best.id,best.skill);
    covered.add(item.skill);chosen.push(item);
  }
  return chosen;
}
async function build(raw){
  const text=normalize(raw)
    .replace(/^(?:boss\s*直聘|拉勾招聘|猎聘|智联招聘)\s*/i,'')
    .replace(/(?:无需|无须|不要求|不用掌握|不需要|not required to|no need to)[^。，,;；\n]*/ig,'').trim();
  if(text.length<2||/^(测试(一下)?|test(ing)?|hello|你好)[!.。?？]*$/i.test(text))return null;
  const out=await window.HanMatch.analyze(text);
  if(out.unrelated)return null;
  const first=text.split(/\n/)[0];
  const commerce=/电商运营|店铺运营|销售经理|商务拓展|客户经理|e-?commerce (?:operations|manager)|sales (?:manager|representative)/i.test(first) ||
    (/GMV|天猫|京东|电商|店铺|amazon|e-?commerce/i.test(text)&&!/^(ai|研发|数据分析|算法|软件|开发)/i.test(first));
  const role=commerce?'brand':asIds(out.roles).find(r=>own(roles,r))||
    Object.keys(topics).find(r=>topics[r].includes(out.skills[0]?.id));
  if(!role || (!commerce&&out.roles[0]?.score<.55&&!out.lines[0]?.skills.length))return null;
  // Recruitment is evidence of outreach, not a proxy for user retention.
  if(!/招募|招新|拉新|获客|引流|acquisition|recruit|outreach/i.test(text)){
    out.skills=out.skills.filter(s=>s.id!=='growth');
  }
  if(role==='data'&&/清洗|预处理|非结构化|数据整理|clean (?:the )?data|preprocess/i.test(text)){
    if(!out.skills.some(s=>s.id==='automation'))out.skills.push({id:'automation',score:.6});
  }
  // A platform or document-specific role has direct evidence beyond the broad job family.
  const platformWork=!commerce && ['ai','engineer','data','product'].includes(role) &&
    /ai\s*(?:平台|产品|platform\b|product\b)|文档(?:数据|处理|解析|识别|智能|抽取)|档案数字化|扫描件|知识库|\b(?:ocr|pdf|document (?:ai|processing|parsing|extraction)|knowledge base)\b/i.test(text);
  const items=rank(role,out,commerce,platformWork);
  if(!items.length)return null;
  return {role,cover:coverDefault[role],items,
    gaps:problems.filter(([re])=>re.test(text)).map(([,label])=>label)};
}
function encode(plan){
  return '#work/1/'+plan.role+'/'+plan.cover+'/'+plan.items.map(({id,skill})=>
    short[id]+keys.indexOf(skill).toString(16)).join('');
}
function decode(hash){
  const m=/^#work\/1\/([a-z]{2,10})\/([0-5])\/((?:[a-z][0-9a-c]){1,5})$/.exec(hash);
  if(!m||!own(roles,m[1]))return null;
  const items=[];
  for(let i=0;i<m[3].length;i+=2){
    const id=ids.find(key=>short[key]===m[3][i]);
    const skill=keys[parseInt(m[3][i+1],16)];
    if(!id||items.some(p=>p.id===id)||!variants(id).includes(skill))return null;
    items.push({id,skill});
  }
  return {role:m[1],cover:Number(m[2]),items,gaps:[]};
}
// Each angle refers to a specific action. These lines also drive the summary.
const angles={
  ask:{
    ai:L('面试官贴入职位描述或截图，浏览器里的模型识别岗位和技能，从我的公开经历中选出相关作品。也可以继续追问。','Paste a job description or screenshot. Local models identify the role and skills, select relevant work from my archive and support follow-up questions.'),
    planning:L('面试官关心的经历各不相同。我把作品顺序、讲述角度和封面都做成可调整的选项，分享时只传这些选择。','Interviewers look for different evidence. They can change the order, focus and cover. The link carries only these choices.'),
    engineering:L('截图识别和岗位分类在浏览器里运行。中文问答用量化后的 BGE 小模型检索公开档案，按需加载。','OCR and role classification run in the browser. Chinese Q&A retrieves verified facts using a quantized BGE encoder loaded on demand.'),
    automation:L('招聘截图先转成可校对的文字，再提取岗位要求、匹配经历、排出作品顺序。','Recruiters can correct extracted text before the tool maps requirements to relevant projects and orders them.')
  },
  degree:{
    ai:L('我用 Cursor 辅助开发毕业设计，再用模拟数据检查分组结果。','I used Cursor to help build my capstone, then checked how it grouped simulated records.'),
    analysis:L('工作相似的毕业生去了哪些城市？我按岗位、单位类型和月薪分组，把城市留到最后比较。','Where do graduates in similar jobs go? I clustered by role, employer type and pay, then compared cities.'),
    engineering:L('我用 FAMD 处理类别和数值混合的数据，让用户按专业和毕业年份筛选样本，再查看聚类结果。','I used FAMD to handle mixed data and built filters for major and graduation year.')
  },
  handocs:{
    ai:L('我把 MinerU 接进企业内网工作台。办公室电脑分担 PDF 识别任务，主机汇总 Markdown，并列出建议人工核对的原页。','I integrated MinerU into a local OCR platform. Office computers process pages in parallel. The host collects Markdown and flags pages for review.'),
    planning:L('批量解析要兼顾资料权限和交付时间。我让管理员先清点页数，再按权限选设备，安排夜间任务。','I designed a workflow that lets administrators count pages, choose computers with appropriate access and schedule processing overnight.'),
    automation:L('办公室电脑按排班领取 PDF 页面。主机按原目录汇总 Markdown，来不及处理的页面留到下个班次。','Office computers take pages during scheduled shifts. The host preserves the original folder structure in Markdown, and unfinished work resumes on the next shift.'),
    engineering:L('原始 PDF 留在主机，获批设备在内网逐页识别。我用 100 个模拟客户端测试了任务分发和限速。','Source PDFs stay on the host. Approved devices receive individual pages over the local network. I tested dispatch and rate limits with 100 simulated clients.'),
    analysis:L('我分开检查表格、字段和原句。100 页低清合成扫描件中，指定字段全部命中，原句却只有 90 页完全匹配。','I checked tables, fields and sentences separately. On 100 low-resolution synthetic scans, all selected fields matched, but only 90 reference sentences matched exactly.')
  },
  kit:{
    ai:L('我把教材整理流程做成 Codex Skill，从 PDF 生成分章笔记，再列出需要人工复核的原文页码。','My Codex skill turns PDF textbooks into chapter notes and flags the source pages to review.'),
    automation:L('长文档自动拆分，图文按章归档。任务意外中断后，可以从上次完成的位置继续。','Long PDFs split into chapters with their images. Interrupted jobs resume where they left off.'),
    engineering:L('我比对解析结果和导出的 Markdown，把可能漏掉的段落与公式定位回原页。','I compare the parsed text with Markdown output and trace potential omissions to the source page.'),
    research:L('有人想批量转换文档。我先做样本，报价却超出了对方的预算。现在我会在试转前先问清预算和交付期限。','I converted a sample for a prospective client, but my quote exceeded their budget. I learned to check budget and timing before a trial.')
  },
  router:{
    automation:L('不用再登录路由器后台，手机桌面就能查看设备状态和剩余流量。','The widget puts router status and remaining data on my home screen without opening the admin panel.')
  },
  studio:{
    research:L('接毕业照订单时，我会和客户提前确认场景、服装、道具与交付时间，再安排拍摄。','I confirmed locations, outfits, props and delivery dates with clients before scheduling a shoot.'),
    planning:L('怎么让不同摄影师交付的质量更稳定？我们只邀请有平台签约经历的摄影师，统一预约与拍摄流程。','To keep delivery consistent, we selected photographers with platform contracts and agreed on a shared booking and shooting process.'),
    growth:L('我试过在校园社交平台投放宣传，真正带来订单的主要是熟人和客户转介绍。','I tried campus social channels. Most bookings came through personal contacts and referrals.'),
    coordination:L('我联系摄影师和服装供应商，跟客户确认拍摄安排，约定两周内交片。','I coordinated photographers and gown suppliers, confirmed the plan with each client and agreed on delivery within two weeks.'),
    photo:L('从班级合影到小团体毕业照，我参与客户洽谈、现场拍摄和后期交付。','I handled client discussions, photography and delivery for class and small-group graduation shoots.')
  },
  birds:{
    coordination:L('我提出选题，统筹约 10 位同学制作图文、视频与鸟鸣图鉴，并核对鸟类知识。','I pitched the story, coordinated about ten contributors and checked the science behind our multimedia guide.'),
    planning:L('我把一年的校园观鸟记录整理成有声图鉴，选择在爱鸟周推出专题。','I turned a year of campus bird sightings into an audio guide and timed its release for Bird Week.'),
    photo:L('专题里的大部分照片来自我在校园一年的拍摄。团队配上视频和鸟鸣，让读者能听声辨鸟。','I supplied most of the photographs from a year on campus. We paired them with video and birdsong to help readers identify each species.')
  },
  club:{
    growth:L('我在招新现场讲解天文摄影，任期内社团招收了 200 余名新成员。','I introduced astrophotography at recruitment events. The club welcomed over 200 new members during my tenure.'),
    community:L('我组建天文摄影部，组织中秋赏月等观测活动，再通过周末课程带成员独立拍摄。','I started the astrophotography group, held public observing nights and taught members to shoot on their own.'),
    coordination:L('我负责器材采购和社团资产管理，建立了登记、外借审批和归还流程。','I managed equipment purchases and introduced an inventory, loan approvals and a return process.'),
    planning:L('我设计天文摄影课程，从行星到深空摄影，带新成员练习独立拍摄。','I designed courses from planetary to deep-sky photography so new members could shoot independently.')
  },
  live:{coordination:L('我联系校党委宣传部的直播团队，协调山西省科技馆和山西天文学会提供望远镜。直播当晚我在大同拍摄。','I connected the university’s broadcast team with a science museum and an astronomy society for telescope support. I was photographing the eclipse in Datong that night.')},
  brand:{content:L('我把多设备充电放进真实桌面场景，用一张照片解释手机和电脑同时供电的用法。','I staged a desk scene to show a laptop and phone charging together in a single frame.')},
  photo:{sales:L('2025 年，星球研究所主动联系我购买摄影素材，并颁发当年的合作摄影师证书。','In 2025 the Institute for Planets approached me to license a photograph and named me a contributing photographer for that year.')}
};
function describe({id,skill}){
  const fact=window.HanFacts[id][en?'en':'zh'];
  return {...fact,summary:angles[id]?.[skill]||fact.summary};
}
window.HanPlan={roles,roleName,skills,covers,coverDefault,ids,variants,safeItem,build,rank,encode,decode,describe,inputLimit,normalize};
})();
