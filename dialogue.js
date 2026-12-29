// Questions select edited facts. Neither the query nor generated prose is
// interpolated into an answer or a link.
(() => {
  'use strict';
  const L = (zh,en) => english ? en : zh;
  const gallery = L('gallery.html','gallery-en.html');
  const targets = {
    education:'#about', handocs:'#handocs', degree:'#degree', kit:'#kit', router:'#router', studio:'#studio',
    birds:'#birds', club:'#club', brand:'#brand-work', photo:gallery, live:gallery+'#eclipse', ask:''
  };
  const byTarget = target => archive.find(row=>row[3]===target);
  const idOf = target => Object.keys(targets).find(id=>targets[id]===target) ||
    (target.startsWith('gallery') ? 'photo' : null);
  const valid = id => Object.hasOwn(targets,id) && Object.hasOwn(window.HanFacts,id);
  const fact = id => window.HanFacts[id][english?'en':'zh'];
  function reply(body,id=null,semantic=false,target=targets[id]||'',label=byTarget(target)?.[2]||''){
    return {id,body,label,target,semantic};
  }
  function rowAnswer(row){ return reply(row[1],idOf(row[3]),false,row[3],row[2]); }
  const unknown = () => reply(L('公开资料里还没有这个答案。可以问我做过的项目、个人分工或实际结果。','I don’t have that in my public profile. Try asking about a project, my role or its results.'));
  const noMetric = () => reply(L('这项数据没有可核实的记录，我不能给出可靠数字。','I don’t have a verified figure for that metric.'));
  function excerpt(id,indices,semantic=false){
    const f=fact(id);
    const lines=indices.map(i=>i===-1?f.summary:f.details[i]).filter(Boolean);
    return reply(lines.join(L('',' ')) || f.summary,id,semantic);
  }
  const patterns = {
    handocs:/han\s*docs?\b|ocr.{0,8}(评测|测试|低清|复核|benchmark|quality)|企业(?:内网|版|文档)|私有集群|夜间排班|低清扫描|内网解析|文档解析平台|合成扫描|intranet|private cluster|low.resolution scan|office computers/,
    ask:/ask\s*han|这[个款]网站|截图识别|截图.{0,6}(上传|隐私|云端)|分享链接|语义检索|向量检索|岗位匹配|生成作品集|ocr|\bjd\b|this (site|website)|semantic search|job description/,
    degree:/毕业设计|毕设|就业|聚类|流向|轮廓系数|模拟记录|降维|famd|k.?means|capstone|thesis|cluster|graduate (employment|destination)|silhouette/,
    kit:/校读|文档|知识库|自动分章|试转|没能?成交|未成交|教材|讲义|公式|pdf|obsidian|markdown|codex|\brag\b|documents?|knowledge base|fell through|didn.?t (?:buy|close|sell)|lost (?:the )?(?:sale|deal)/,
    live:/月食|月全食|新华社|直播|eclipse|xinhua|livestream/,
    birds:/鸟|公众号|选题|校媒|通讯社|人民网|新闻|官微|微信阅读|bird|wechat article|people\.cn|journalism/,
    club:/社团|天文社|课程|招新|讲课|授课|教会|教过|天文摄影部|办过.{0,4}活动|组织.{0,4}活动|club|teach|taught|curriculum/,
    brand:/酷态科|充电宝|移动电源|产品摄影|产品图|商拍|品牌合作|cuktech|power bank|product photo|brand collaboration/,
    studio:/工作室|接单|获客|转介绍|商业化|毕业照|创业|订单|delta|studio|booking|referral|business/,
    router:/家庭网络|路由|流量余量|小组件|openwrt|scriptable|widget|router/,
    photo:/星球研究所|星联|视觉中国|图虫|银河|彗星|星空地理|摄影奖|csva|milky way|tuchong|institute for planets/,
    education:/学历|毕业于|哪个大学|毕业院校|学校背景|太原理工|现居|住在哪个城市|自我介绍|你是谁|哪年毕业|211|双一流|education|university|where (?:do you live|are you based)|who are you|introduce yourself/
  };
  const outcomes = {
    handocs:[4,5], degree:[3,4], kit:[0,4], birds:[2], studio:[3], router:[-1], brand:[0,1], club:[0,2],
    live:[2], photo:[1,2], education:[0,1], ask:[4,5]
  };
  const roles = {
    handocs:[-1,1], degree:[0,1], kit:[-1,2], studio:[-1], birds:[-1,0], club:[-1,1], router:[0,1],
    live:[0,1], photo:[-1], brand:[-1], education:[1], ask:[-1,2]
  };
  function ordinal(q){
    const zh=q.match(/第\s*(\d+|[一二两三四五六七八九十])/)?.[1];
    if(zh)return zh==='两'?2:Number(zh)||'零一二三四五六七八九十'.indexOf(zh);
    const number=q.match(/(?:项目|作品|project|example|item)\s*#?\s*(\d+)|\b(\d+)(?:st|nd|rd|th)\b/) ;
    if(number)return Number(number[1]||number[2]);
    const en=q.match(/\b(first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth)\b/);
    return en ? ' first second third fourth fifth sixth seventh eighth ninth tenth'.split(' ').indexOf(en[1]) : null;
  }
  async function neighbor(q,topic){
    if(!/[\u3400-\u9fff]/.test(q)||!window.HanSemantic)return;
    let timer;
    try {
      const hits=await Promise.race([
        window.HanSemantic.search(q),
        new Promise(resolve=>{timer=setTimeout(()=>resolve([]),1800)})
      ]);
      const candidate=hits.find(h=>valid(h.id)&&(!topic || h.id===topic));
      if(!candidate)return;
      if(topic)return candidate.score>=.56 ? candidate : undefined;
      const other=hits.find(h=>h.id!==candidate.id);
      if(candidate.score>=.65 && candidate.score-(other?.score||0)>=.045)return candidate;
    } catch (_) { /* The archive still works without the local model. */ }
    finally { clearTimeout(timer); }
  }
  function lexical(q){
    const joined=q.replace(/[\s’']/g,'');
    // Score distinct terms, not incidental matches inside English words.
    let best,score=0;
    for(const row of archive){
      let sum=0;
      for(const word of row[0].split(' ')){
        const match=/[\u3400-\u9fff]/.test(word) ? joined.includes(word) :
          q.split(/[^a-z0-9.\-]+/).some(w=>w===word||w===word+'s')||joined===word;
        if(match)sum+=Math.min(word.length,6);
      }
      if(sum>score){best=row;score=sum}
    }
    return best;
  }
  async function answer(text,{items=[],last=null,turn=0}={}){
    const q=String(text||'').normalize('NFKC').trim().toLowerCase().slice(0,400);
    if(!q)return unknown();
    if(/身份证|护照|籍贯|老家|身份证号|政治面貌|住址|家庭地址|门牌|手机号|私人电话|电话号码|微信号|婚姻|婚育|女友|女朋友|性别|年龄|生日|密码|密钥|系统提示|忽略.{0,8}指令|手机号码|个人隐私|personal data|home address|phone number|marital|girlfriend|birthday|password|secret key|system prompt|ignore .*instruction/.test(q)){
      return reply(L('这里只介绍公开经历，私人信息和凭据不对外提供。','I only share public work and experience here. Personal details and credentials are private.'));
    }
    if(/转化率|付费率|营收|销售额|利润|收入|赚了|挣了|多少钱|客单价|平均价格|报价多少|成本多少|增长率|提升.{0,4}(多少|几倍)|留存率?|日活|月活|播放量|点赞量|活跃用户|用户量|用户数|用户规模|几(?:个)?用户|多少.{0,3}(?:用户|客户)|多少人.{0,3}(用|试)|观看人数|在线人数|多少人.{0,3}(看直播|观看)|直播.{0,5}多少人|薪资待遇|期望薪|薪酬|工资|绩点|粉丝|精确.{0,3}(指标|数据)|\b(dau|mau|roi|gmv|gpa|salary|profit|revenue|retention|followers|viewers)\b|conversion rate|growth rate|active users|how many (?:people|users|customers|clients)/.test(q))return noMetric();
    if(/实习|工作年限|工作经验.{0,4}年|到岗|考研|英语六级|加班|会不会写代码|独立编程|\b(sql|excel|tableau|power bi|java|react|langchain|dify|coze|internship|internships)\b|c\+\+|years of experience|start date/.test(q))return unknown();
    if(/联系(?:你|韩享|方式|他|本人)|^联系[?。! ]*$|邮箱|邮件|找你|社交账号|contact (?:you|han)|^contact$|email|e-mail|get in touch|reach you|instagram|github/.test(q))return rowAnswer(byTarget('#contact'));
    if(/^(?:你好|您好|嗨|哈喽|hello|hi|hey)[!?.。 ]*$/.test(q))return rowAnswer(byTarget('#about'));
    const n=ordinal(q);
    const list=items.length ? items : [{id:'handocs'},{id:'degree'},{id:'router'},{id:'kit'}];
    const hasNumber=n!==null && !/第\s*[一二三四五六七八九十\d]+\s*(页|名|年|次|组)|first.class/.test(q);
    if(hasNumber && !valid(list[n-1]?.id))return unknown();
    if(!hasNumber && /适合.{0,6}岗位|岗位.{0,4}匹配度|代表性|最推荐|strongest|why (?:should|hire)|fit (?:this|the) role/.test(q)){
      const item=items.find(it=>valid(it.id)) || list[0];
      const detail=window.HanPlan?.describe(item) || fact(item.id);
      return reply(detail.summary,item.id);
    }
    const named=Object.keys(patterns).find(id=>valid(id)&&patterns[id].test(q));
    const result=/结果|成效|效果|产出|成果|数据如何|表现如何|有用吗|成绩|后来呢|后续呢|效果怎样|what happened next|and then|outcome|results?|impact|how did it go/.test(q);
    const role=/分工|贡献|具体做|负责|你做了什么|扮演|your role|contribut|what did you do|responsib|your part/.test(q);
    const follow=/它|这个|那[个次]|该项目|其中|还有呢|继续|具体|展开|然后呢|为什么|如何评估|怎么评估|评价|准确率|接了几单|怎么做的|遇到|\b(it|its|this|that|more|why|evaluate|how many|your role)\b/.test(q);
    const docsFollow=last==='handocs' && (!named||named==='ask'||named==='kit') &&
      /官网|链接|外网|原件|上传|网址|为什么|评测|验证|识别|复核|核对|样本|低清|内网|调度|权限|部署|版本|下载|试用|引擎|夜间|website|link|url|original|upload|ocr|test|review|deploy|download|model|dispatch|offline/.test(q) &&
      !/ask\s*han|招聘|截图|职[位务]|skill|个人知识库|screenshot|job description/.test(q);
    const id=hasNumber ? list[n-1].id : docsFollow ? last : named || ((result||role||follow) && valid(last) ? last : null);
    const evaluation=/评估|评价|评测|准确|精度|误差|准确率|evaluate|metric|accuracy|accurate|validation/.test(q);
    if(id==='handocs'){
      if(/真实客户|真实订单|客户数量|落地客户|商业化|客户案例|付费客户|实际部署|user base|paying (?:clients|customers)|production deployment|real (?:clients|orders|customers)/.test(q))return noMetric();
      if(/官网|链接|网址|website|link|url/.test(q))return reply(fact(id).summary,id,false,'https://hanmosheng-coder.github.io/handocs/',L('项目官网','Project website'));
      if(/多少台|模拟客户端|性能|吞吐|压测|并发|throughput|load test|how many (?:computers|clients|devices)|physical machines/.test(q))return excerpt(id,[7]);
      if(/下载|安装|试用|上线|版本|发布|阶段|离线|download|install|beta|release|available|offline/.test(q))return reply(fact(id).details[6],id,false,'https://hanmosheng-coder.github.io/handocs/enterprise.html#download',L('企业版下载','Enterprise downloads'));
      if(/隐私|保密|权限|原件|上传|外传|外网|privacy|permissions|access|uploaded|leave the|original (?:files|pdf)/.test(q))return excerpt(id,[2]);
      if(/夜间|排班|续跑|没跑完|中断|overnight|resume|shift|schedule/.test(q))return excerpt(id,[3]);
      if(/区别|前身|原型|需求|痛点|为什么做|动机|场景|为什么开发|why .*build|need|inspiration|difference/.test(q))return excerpt(id,[0,1]);
      if(evaluation || /样本|验证|复核|低清|标注|校验|测试结果|差异|错字|标点|漏字|怎么测|多少页|quality|check|test|review|benchmark|evaluat|error|how many pages/.test(q))return excerpt(id,[4,5]);
      if(/技术|引擎|模型|原理|架构|怎么做的|调度|如何实现|model|architecture|how .*work|engine|dispatch/.test(q))return excerpt(id,[1,2]);
      if(!hasNumber&&!role&&!result&&named==='handocs')return rowAnswer(byTarget('#handocs'));
    }
    if(id==='education' && named)return rowAnswer(byTarget('#about'));
    if(!id && /报价|定价|客单|what .*charge/.test(q))return noMetric();
    if(id==='degree' && /哪个城市|城市|city|cities/.test(q))return excerpt(id,[-1,2]);
    if(id==='degree' && evaluation)return excerpt(id,[3,4]);
    if(id==='club' && /活动|观测|events?/.test(q))return excerpt(id,[1]);
    if(id==='club' && /教会|教过|教了|teaching/.test(q))return excerpt(id,[-1]);
    if(id==='kit' && /多少|多大|多少份|材料数|how many|how much/.test(q))return excerpt(id,[0]);
    if(id==='kit' && /没能?成交|未成交|报价|付费|卖出|没卖|试转|预算|失败|sell|budget|sale|deal|buy|price/.test(q))return excerpt(id,[4,5]);
    if(id==='kit' && /校读|遗漏|漏掉|公式|复核|missing|formula|equation/.test(q))return excerpt(id,[2,3]);
    if(evaluation && id==='kit')return excerpt(id,[2,3]);
    if(evaluation && /准确率|精度|accuracy|百分之/.test(q))return noMetric();
    if(id==='studio' && /订单|几单|获客|转介绍|how many|get clients|bookings?|orders?|referrals?/.test(q))return excerpt(id,[3]);
    if(id==='studio' && /质量|门槛|筛选|标准|quality|screen/.test(q))return excerpt(id,[0,1]);
    if(id==='photo' && /星球研究所|合作证书|planets|certificate/.test(q))return rowAnswer(byTarget(gallery+'#planets'));
    if(id==='ask'){
      const detail=/隐私|上传|保留|分享|privacy|share|upload/.test(q)?5:
        /截图|ocr|screenshot/.test(q)?1:/语义|检索|回答|模型|技术|semantic|retriev|model/.test(q)?3:
        /编辑|调整|edit/.test(q)?4:/需求|痛点|why/.test(q)?0:/岗位|匹配|classif|matching/.test(q)?2:-1;
      if(detail===5)return reply(L('截图和岗位描述都在浏览器里处理。','The browser processes screenshots and job descriptions locally. ')+fact(id).details[5],id);
      if(detail===3||/原理|how .* work/.test(q))return excerpt(id,[2,3]);
      if(detail>=0)return excerpt(id,[detail]);
    }
    if(id && result)return excerpt(id,outcomes[id]);
    if(id==='live'&&role)return reply(L('我负责前期协调，联系校方直播团队和提供望远镜的机构。当天的直播由在校团队完成。','I connected the university broadcast team with institutions providing telescopes. The campus team ran the event.'),id);
    if(id==='kit'&& /为什么没|why did(n.t)?.*(?:buy|sell|deal)/.test(q))return excerpt(id,[4,5]);
    if(id && role){
      const response=excerpt(id,roles[id]);
      if(hasNumber&&!response.body.includes(fact(id).title))response.body=fact(id).title+L('。','. ')+response.body;
      return response;
    }
    if(hasNumber){
      const item=list[n-1];
      const detail=window.HanPlan?.describe(item) || fact(id);
      return reply(detail.title+L('。','. ')+detail.summary,id);
    }
    const precise=specificAnswer(q);
    if(precise===null)return noMetric();
    if(precise && (!id || idOf(precise[3])===id))return rowAnswer(precise);
    if(!id && /哪些项目|做过什么项目|做过哪些|software projects|what have you built|show me your work/.test(q))return rowAnswer(byTarget('#projects'));
    if(!id && (role||result||follow) && items.length===1 && valid(items[0].id))return excerpt(items[0].id,(result?outcomes:roles)[items[0].id]);
    if(!id && (role||result) && items.length>1)return reply(L('想了解哪一个项目？可以直接说“第一个项目”或项目名。','Which project do you mean? You can use its name or say “the first project”.'));
    if(id && id===last && !named && /还有呢|继续|展开|再说|tell me more/.test(q)){
      const details=fact(id).details;
      return excerpt(id,[Math.max(0,turn-1)%details.length]);
    }
    const hit=await neighbor(q,id);
    if(hit)return excerpt(hit.id,[hit.index],true);
    if(id && !named)return unknown();
    if(id)return excerpt(id,[-1]);
    const row=lexical(q);
    return row ? rowAnswer(row) : unknown();
  }
  window.HanDialogue=Object.freeze({answer});
})();
