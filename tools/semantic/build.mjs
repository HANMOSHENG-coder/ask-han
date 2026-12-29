// Rebuild with Node 22+, from the same Q8 model and tokenizer as the browser.
import { readFileSync, writeFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';
import { gunzipSync } from 'node:zlib';
import { endianness } from 'node:os';
import { openEncoder, dimension } from '../../vendor/semantic/encoder.mjs';

// One row per answer, summary first and then details in facts.js order.
// Prompts aid retrieval only. Never display these as claims about Han.
const prompts = {
  degree: [
    ['介绍你的毕业设计', '怎么分析高校毕业生就业去向？', '就业数据可视化项目', '你按什么特征给学生分组？'],
    ['怎么用 AI 辅助编程？', '毕业设计用了什么开发工具？', '就业系统能按什么条件筛选？'],
    ['聚类算法和降维方法', '如何同时处理类别变量和连续变量？', '做过机器学习项目吗？'],
    ['城市是否参与了聚类？', '为什么分完组再看去向？', '聚类是否排除了地理位置？'],
    ['毕业设计的数据从哪里来？', '学生样本是真实的吗？', '聚类结果各有多少人？'],
    ['怎么评价分组效果？', '聚类效果指标与局限', '轮廓系数代表预测准确率吗？', '如何评估聚类算法的表现？']
  ],
  handocs: [
    ['HanDocs 是什么？', '做过什么企业文档解析平台？', '怎么利用办公室电脑批量识别档案？'],
    ['为什么从个人 PDF 工具做成 HanDocs？', '做这个内网产品的动机是什么？'],
    ['你负责 HanDocs 的哪些部分？', '识别引擎用了哪个模型？', '如何给办公室的设备调度和分配任务？'],
    ['公司内部文件不允许上传怎么办？', '如何避免原始资料传出内网？', '算力节点看到的是整份文档吗？'],
    ['如何利用夜间空闲时间处理大量文件？', '晚上跑不完怎么办？'],
    ['OCR 如何验证低清扫描件的识别效果？', '300 页评测发现哪些问题？', '表格字段与原句的质量对比'],
    ['HanDocs 要人工核对哪些页面？', '复核提示有没有漏掉错误页？', '逐页校验为什么不能说明全文准确率？'],
    ['HanDocs 在哪里下载？', '可以完全离线安装吗？', '企业版到什么阶段？'],
    ['同时跑过多少台电脑？', '几台真实设备参与了调度测试？', '集群规模怎么验证的？']
  ],
  kit: [
    ['你做过哪些文档自动化工具？', 'PDF 转 Markdown 的 Skill 做什么？', '个人知识库和 RAG 文档预处理', '个人知识库工具的特点'],
    ['这个工具实际处理了多少份资料？', '你的知识库有多大？', '文档转换的使用规模'],
    ['处理长文档时失败怎么办？', '断点续跑和批量拆分', '怎么自动整理图片和章节？'],
    ['如何发现文档解析时丢失的内容？', '怎么确保 PDF 转换质量？', '笔记怎么追溯原始页码？', '怎么排查 OCR 漏识别的段落？'],
    ['能举个检查漏字漏公式的例子吗？', '自动校读还需要人工复核吗？'],
    ['有没有客户愿意付费转文档？', '为什么这次试单没谈成？', '有没有商业化失败的例子？'],
    ['客户试用后你学到了什么？', '如果再接一次文档转换需求，你会先问什么？', '在试单中吃过什么亏？']
  ],
  router: [
    ['你做过什么 iPhone 小工具？', '怎么在手机上看路由器流量？', '介绍一下家庭网络监控面板'],
    ['用什么语言写的 iOS 组件？', 'JavaScript 和 Scriptable 做过什么？'],
    ['小组件如何获取网络数据？', '你有对接 REST 接口的经验吗？', 'OpenWrt 数据怎么获取？']
  ],
  studio: [
    ['你有创业经验吗？', '你做过哪些商业项目？', '在毕业照工作室负责哪些事情？', '怎么和客户、供应商沟通？', '与合伙人开店是怎么分工的？'],
    ['怎么保证不同摄影师拍得一样好？', '你招募合作摄影师有什么门槛？'],
    ['客户预约拍摄的流程是什么？', '拍毕业照前怎么确认客户需求？'],
    ['毕业照多久能拿到？', '工作室的交付周期多长？'],
    ['工作室订单量有多少？', '怎么获客？', '客户主要从哪些渠道来？', '做生意的成果如何？', '毕业照业务一共接了几单？']
  ],
  birds: [
    ['你主导过哪些内容策划？', '在党委宣传部做过什么？', '校园新闻得了什么奖？', '怎么带团队做校园鸟类专题？', '人民网获奖报道里你的职责是什么？', '校园科普推文由谁发起？'],
    ['鸟类专题的图片从哪里来？', '你在图鉴里贡献了哪些素材？'],
    ['图鉴用了哪些内容形式？', '怎么把鸟叫声做进科普内容？'],
    ['你写的公众号文章有多少人看？', '新媒体运营成果如何？', '微信十万加选题的发布时间？']
  ],
  club: [
    ['你有授课或培训经验吗？', '天文社社长做过什么？', '天文摄影课程怎么来的？', '从零组建过什么团队？'],
    ['社团招新人数是多少？', '你有社群拉新经验吗？'],
    ['线下活动策划案例', '你举办过什么天文观测活动？'],
    ['天文社得过什么荣誉？', '哪个社团拿过十佳？']
  ],
  brand: [
    ['你和哪些消费电子品牌合作过？', '你拍过什么产品？', '商业产品摄影案例', 'CUKTECH 合作内容', '你帮哪个品牌拍过充电宝？'],
    ['如何体现产品材质？', '移动电源外观细节怎么拍？'],
    ['如何通过拍照演示产品卖点？', '充电宝的使用场景是什么？']
  ],
  photo: [
    ['你擅长拍什么？', '星球研究所怎么找到你的？', '如何出售摄影素材？', '你的摄影师身份有哪些？'],
    ['在哪里拍过银河或彗星？', '有哪些天文摄影作品？'],
    ['你和哪些摄影平台签约了？', '你是视觉中国摄影师吗？'],
    ['天文摄影拿过什么奖？', '参加过摄影比赛吗？'],
    ['星球研究所合作证书的有效期到哪年？', '目前还是星球研究所合作摄影师吗？']
  ],
  live: [
    ['你参与过直播项目吗？', '月食当晚你在做什么？'],
    ['你负责了直播现场执行吗？', '跨团队资源协调案例', '你怎么帮学校对接观测设备？'],
    ['月全食的轨迹是怎么拍的？', '大同古城的月亮是多张照片合成的吗？'],
    ['你给新华社供过稿吗？', '哪张作品被媒体刊登了？']
  ],
  education: [
    ['韩享是谁？', '你毕业于哪所学校？', '你是哪一届毕业生？', '你现在住在哪里？', '你的学校是双一流或 211 吗？'],
    ['学历和本科专业是什么？', '你在大学学什么？'],
    ['大学时担任过什么职务？', '在校期间有什么学生工作经历？']
  ],
  ask: [
    ['介绍一下 Ask Han', '有独立做过 AI 产品吗？', '如何用 JD 生成个性化作品集？', '这个网站能做什么？'],
    ['开发 Ask Han 是为了解决什么痛点？', '招聘方使用这个工具有什么好处？', '为什么要为面试官定制作品集？'],
    ['职位截图是怎么识别的？', '上传截图后可以修改 OCR 的结果吗？'],
    ['怎么识别职位方向？', 'JD 匹配经历的原理是什么？', '用什么算法分类岗位要求？'],
    ['你用过什么嵌入模型？', '问答是如何理解问题并检索的？', '中文语义搜索的技术方案是什么？', 'BGE 向量怎么使用？'],
    ['能不能调整作品集内容？', '如何改封面和项目顺序？'],
    ['分享给同事会暴露招聘信息吗？', '链接会包含我问的问题吗？', '作品集如何保护隐私？']
  ]
};

const base = new URL('../../vendor/semantic/', import.meta.url);
const load = name => readFileSync(new URL(name, base));
const window = {};
runInNewContext(load('../../facts.js').toString(), {window});
const facts = window.HanFacts;
if (endianness() !== 'LE') throw new Error('Build on a little-endian platform');
if (Object.keys(facts).length !== Object.keys(prompts).length) throw new Error('Review prompt coverage');
const encode = await openEncoder(gunzipSync(load('ort-wasm.bin')), gunzipSync(load('bge-q8.bin')), load('vocab.txt').toString());
const rows = [], vectors = [];
for (const [id, {zh}] of Object.entries(facts)) {
  const answers = [[zh.title, zh.role, zh.summary, zh.metric].join('。'), ...zh.details.map(detail => zh.title + '。' + detail)];
  if (answers.length !== prompts[id]?.length) throw new Error('Review prompts for ' + id);
  for (const [i, answer] of answers.entries()) {
    const texts = [answer, ...prompts[id][i]];
    rows.push({id, index: i - 1, count: texts.length});
    for (const text of texts) {
      const vec = await encode(text);
      if (vec.length !== dimension) throw new Error('Invalid dimension');
      vectors.push(Buffer.from(vec.buffer, vec.byteOffset, vec.byteLength));
    }
  }
}
writeFileSync(new URL('facts-2.json', base), JSON.stringify(rows) + '\n');
writeFileSync(new URL('facts-2.bin', base), Buffer.concat(vectors));
console.log('Indexed', rows.length, 'answers with', vectors.length, 'vectors.');
