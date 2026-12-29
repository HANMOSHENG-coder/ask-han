// Public profile and Ask Han. The two languages share detail indices.
// Keep each metric meaningful on its own, including qualifiers and sample type.
window.HanFacts = {
  // index.html#degree, main.js (project, sample and evaluation answers)
  degree: {
    zh: {
      title: '毕业生就业流向分析',
      role: '本科毕业设计',
      summary: '我按岗位、单位类型和月薪给毕业生分组，再比较各组的就业城市。',
      details: [
        '我用 Cursor 辅助开发了这个系统，支持按专业和毕业年份筛选样本。',
        '我用 FAMD 对类别和数值特征一起降维，系统支持 K-Means 和层次聚类。',
        '城市只用于分组后的对比，不参与聚类。',
        '演示中的 240 条模拟记录经 K-Means 分成三组，分别有 34、152 和 54 人。',
        '这次演示的轮廓系数为 0.406，反映分组的分离程度，不能用作预测准确率。'
      ],
      metric: '240 条模拟记录'
    },
    en: {
      title: 'Graduate destinations',
      role: 'Undergraduate capstone',
      summary: 'I grouped graduates by role, employer type and monthly pay, then compared the cities where each group found work.',
      details: [
        'I built the dashboard with help from Cursor. It filters records by major and graduation year.',
        'I used FAMD to reduce mixed categorical and numeric data. The dashboard supports K-Means and hierarchical clustering.',
        'I used city only to compare the groups after clustering.',
        'K-Means split the 240 simulated records into groups of 34, 152 and 54.',
        'The demo’s silhouette score of 0.406 measures cluster separation. It does not measure prediction accuracy.'
      ],
      metric: '240 simulated records'
    }
  },

  // HanDocs 2.1 preview. The benchmark uses synthetic pages, not customer files.
  handocs: {
    zh: {
      title: 'HanDocs',
      role: '内网文档解析平台 · 2.1 测试版',
      summary: '我做了 HanDocs，让办公室的电脑在内网分担 PDF 识别任务。原件留在主机，结果按原目录整理成 Markdown，便于逐页核对。',
      details: [
        '我用自己的 PDF 工具整理了 50 多份教材和讲义。有人来询价时，我发现批量处理还得考虑 API 排队和资料能否外传。',
        '我把设备审批、按页派发和原页核对做进了工作台。文字识别使用 MinerU。',
        '管理员按资料权限分组。原始 PDF 留在主机，获批设备只接收分配给自己的完整页图。',
        '管理员可以指定夜间时段。到点后主机停止派发新页，未完成的任务下个班次继续。',
        '我用 300 页合成资料分别检查表格、字段和原句。在 100 页低清扫描件中，指定字段全部命中，但 OCR 在 10 页中漏掉了句末标点。',
        '系统提示复核 40 页，覆盖了这 10 页。评测只核对标注项，无法推算整篇文档的准确率。',
        '官网提供 2.1 联网测试版。首次安装要联网获取运行组件，模型就绪后可在内网解析。',
        'Mac 上验证了样例解析和导出。调度测试用了 100 个模拟客户端，百台真机的处理速度还需实测。'
      ],
      metric: '按页派发 · 跨班续跑'
    },
    en: {
      title: 'HanDocs',
      role: 'Local network OCR platform · 2.1 beta',
      summary: 'I built HanDocs to share PDF processing across office computers. Original files stay on the host. The output mirrors the source folders and includes Markdown and a page review list.',
      details: [
        'I used my PDF tool on over 50 textbooks and handouts. A request for a batch quote made me consider API queues and whether documents could leave the office.',
        'I designed the workflow for device approval, page assignment and review against the original. MinerU handles text recognition.',
        'Administrators group devices by access level. Original PDFs stay on the host. Approved computers see full images of their assigned pages only.',
        'The host stops assigning new pages at the end of each scheduled window. Unfinished jobs resume on the next shift.',
        'I checked tables, fields and sentences on 300 synthetic pages. All selected fields matched on the 100 low-resolution scans, but OCR dropped the final period in 10 sentences.',
        'The review list flagged 40 pages, including all 10 with those differences. These checks cover selected annotations and cannot measure full-text accuracy.',
        'The 2.1 beta is available on the website. Initial setup requires internet access. Once the model is ready, documents can be processed on the local network.',
        'I verified sample processing and export on Mac. Scheduling tests used 100 simulated clients. Throughput on 100 physical machines is still unverified.'
      ],
      metric: 'Page scheduling · Job recovery'
    }
  },

  // index.html#kit, main.js (automation, demand and review answers)
  kit: {
    zh: {
      title: 'PDF 自动分章与校读',
      role: '个人知识库 · Codex Skill',
      summary: '我把整理教材的步骤做成了一个 Skill，能将 PDF 按章转成 Markdown，并标记可能漏掉的段落和公式。',
      details: [
        '我用这个工具整理了 50 余份自己的教材和讲义。',
        '工具会拆分长文档，按章整理图文，任务中断后可以接着处理。',
        '我把解析结果和导出的笔记做比对，生成带原页码的校读清单。',
        '离线样例在第 3 页标出一段文字和一个公式，需人工对照原文确认。',
        '我曾为一位询问批量转换的客户试转样本，因报价超出对方预算，未能成交。',
        '这次试单让我意识到，试转前要先确认预算和交付期限。'
      ],
      metric: '50 余份个人资料'
    },
    en: {
      title: 'PDF to Markdown',
      role: 'Codex skill for my study library',
      summary: 'I built a skill that turns PDFs into Markdown chapters and flags paragraphs or equations that may be missing.',
      details: [
        'I used it on over 50 textbooks and handouts from my own library.',
        'The skill splits long documents, groups text and images by chapter and resumes interrupted jobs.',
        'I compare the parser output with the exported notes to produce a review list with source page numbers.',
        'The offline demo flags a paragraph and an equation on page 3 for manual review.',
        'I converted a sample for a prospective customer. My quote for the batch exceeded their budget, so the sale fell through.',
        'That trial taught me to check the budget and deadline before preparing a sample.'
      ],
      metric: '50+ personal documents'
    }
  },

  // index.html#router, main.js (home network widget)
  router: {
    zh: {
      title: 'iOS 家庭网络组件',
      role: '个人工具',
      summary: '我做了一个 iOS 小组件，在手机上就能看到路由器状态和套餐剩余流量。',
      details: [
        '我用 JavaScript 在 Scriptable 中编写组件。',
        '组件通过 REST API 读取 OpenWrt 路由器的数据。'
      ],
      metric: 'Scriptable · OpenWrt'
    },
    en: {
      title: 'Home network widget',
      role: 'Personal iOS project',
      summary: 'I built an iOS widget to check my router status and remaining data allowance on my phone.',
      details: [
        'I wrote the widget in JavaScript using Scriptable.',
        'The widget reads data from my OpenWrt router through a REST API.'
      ],
      metric: 'Scriptable · OpenWrt'
    }
  },

  // index.html#studio, main.js (booking, delivery and referral answers)
  studio: {
    zh: {
      title: 'Delta Studio',
      role: '联合创始人 · 2022–2024',
      summary: '我和两位朋友合办校园摄影工作室，负责宣传、客户洽谈、供应商协调和拍摄交付。',
      details: [
        '为了让不同摄影师的出片质量更稳定，我们只招募有平台签约经历的摄影师。',
        '我们统一预约和拍摄流程，提前与客户确认场景、服装和道具。',
        '我们约定在拍摄后两周内交付照片。',
        '工作室三年共接约 50 单，主要来自熟人和客户转介绍。'
      ],
      metric: '三年约 50 单'
    },
    en: {
      title: 'Delta Studio',
      role: 'Co-founder · 2022–2024',
      summary: 'I co-founded a campus photo studio with two friends. I handled promotion, client discussions, supplier coordination and photo delivery.',
      details: [
        'To keep quality consistent, we recruited photographers who had contracts with photography platforms.',
        'We agreed on a booking and shooting process and confirmed locations, outfits and props with clients in advance.',
        'We promised delivery within two weeks of each shoot.',
        'The studio received about 50 bookings over three years, mostly through personal contacts and referrals.'
      ],
      metric: 'About 50 bookings in three years'
    }
  },

  // index.html#birds includes links to the article and the selection list.
  birds: {
    zh: {
      title: '《鸟解一下》',
      role: '校党委宣传部学生通讯社副社长',
      summary: '我发起校园鸟类专题，统筹约 10 位同学，把一年积累的影像做成有声图鉴。专题入选人民网 2023 年高校优秀校园新闻作品。',
      details: [
        '专题里的大部分照片由我提供。',
        '团队把图文、视频和鸟鸣结合起来，介绍校园里的鸟类。',
        '专题在爱鸟周上线，校方微信公众号阅读量超过 10 万。'
      ],
      metric: '校官微阅读量超 10 万'
    },
    en: {
      title: 'A guide to campus birds',
      role: 'Vice President, Student News Agency',
      summary: 'I pitched a campus birdsong guide and led about ten students in turning a year of photos into the story. People.cn recognized it for campus journalism in 2023.',
      details: [
        'I supplied most of the photographs.',
        'Our team combined text, photos, video and birdsong to introduce species found on campus.',
        'The guide launched during Bird Week and drew over 100,000 reads on the university’s WeChat account.'
      ],
      metric: '100,000+ WeChat reads'
    }
  },

  // index.html#club, main.js (leadership and teaching)
  club: {
    zh: {
      title: '清泽天文社',
      role: '连续两届社长',
      summary: '我组建了天文摄影部，从零设计课程，累计授课 60 余小时。',
      details: [
        '我任职期间，社团招收了 200 余名新成员。',
        '我组织了中秋赏月等多场观测活动。',
        '清泽天文社获评校级十佳社团。'
      ],
      metric: '招新 200 余人'
    },
    en: {
      title: 'Qingze Astronomy Club',
      role: 'President for two terms',
      summary: 'I started the club’s astrophotography group, designed its course and taught over 60 hours of classes.',
      details: [
        'The club recruited over 200 members during my two terms.',
        'I organized public observing nights, including a Mid-Autumn Festival moon watch.',
        'The university named Qingze one of its top ten clubs.'
      ],
      metric: '200+ new members'
    }
  },

  // index.html#brand-work, main.js (CUKTECH collaboration)
  brand: {
    zh: {
      title: '酷态科移动电源',
      role: 'CUKTECH 合作达人',
      summary: '我为酷态科拍摄移动电源产品图，重点展示金属质感和多设备充电体验。',
      details: [
        '我用近景展示移动电源的金属外壳。',
        '场景图展示了笔记本电脑和手机同时充电的用法。'
      ],
      metric: '产品特写与场景图'
    },
    en: {
      title: 'CUKTECH power bank',
      role: 'Brand collaborator',
      summary: 'I photographed a CUKTECH power bank, showing its metal finish up close and how it charges multiple devices.',
      details: [
        'I shot close-ups of the metal casing.',
        'The usage scene shows a laptop and phone charging at the same time.'
      ],
      metric: 'Product and lifestyle shots'
    }
  },

  // gallery.html#nature and #planets, main.js (photography and licensing)
  photo: {
    zh: {
      title: '星空与自然摄影',
      role: '星联 CSVA、夜空中国摄影师',
      summary: '我拍摄星空和野生动物。2025 年，星球研究所主动联系我购买摄影素材，并颁发当年的合作摄影师证书。',
      details: [
        '我在荷叶坪拍过云海与银河，也记录过库伦淖尔上空的彗星。',
        '我是视觉中国和图虫的签约摄影师。',
        '我获得过中国星空地理大赛优秀奖。',
        '星球研究所合作摄影师证书的认证期至 2025 年 12 月 31 日。'
      ],
      metric: '中国星空地理大赛优秀奖'
    },
    en: {
      title: 'Night skies and wildlife',
      role: 'Photographer for CSVA and Night Sky China',
      summary: 'I photograph the night sky and wildlife. In 2025, the Institute for Planets approached me to license a photograph and issued a contributor certificate for that year.',
      details: [
        'I photographed the Milky Way over clouds at Heyeping and a comet over Kulun Naoer.',
        'I contribute to Visual China Group and Tuchong under contract.',
        'I received an Excellence Award in the China Starry Sky Geography Competition.',
        'The Institute for Planets certificate was valid through December 31, 2025.'
      ],
      metric: 'Astrophotography · Excellence Award'
    }
  },

  // gallery.html#eclipse and the Xinhua link document the photo only.
  // main.js describes pre-production support for the separate university stream.
  live: {
    zh: {
      title: '月全食直播协作',
      role: '校方直播前期协调',
      summary: '我帮学校联系直播团队和观测设备。月食当晚，我在大同拍下了月全食轨迹。',
      details: [
        '我参与的是学校直播前期的资源协调。',
        '我在大同古城墙乾楼前连续拍摄，把不同时刻的月亮叠在同一张照片里。',
        '新华社采用了我拍摄的月全食照片。'
      ],
      metric: '月食照片由新华社发布'
    },
    en: {
      title: 'Lunar eclipse coverage',
      role: 'University livestream coordination',
      summary: 'I helped arrange the crew and equipment for my university’s livestream. On the night of the eclipse, I photographed the Moon’s path in Datong.',
      details: [
        'My role in the university broadcast was to coordinate resources before the event.',
        'I combined a sequence of exposures to show the Moon at different times above Datong’s old city wall.',
        'Xinhua published my eclipse photograph.'
      ],
      metric: 'Eclipse photo published by Xinhua'
    }
  },

  // index.html#about, main.js (education and location)
  education: {
    zh: {
      title: '太原理工大学',
      role: '软件工程本科 · 2025 届',
      summary: '我是韩享，2025 年毕业于太原理工大学，现居上海。',
      details: [
        '我的本科专业是软件工程。',
        '在校期间，我担任过学生通讯社副社长和清泽天文社社长。'
      ],
      metric: '211 工程 · 双一流'
    },
    en: {
      title: 'Taiyuan University of Technology',
      role: 'Bachelor’s in Software Engineering',
      summary: 'I’m Han Xiang. I graduated from Taiyuan University of Technology in 2025 and now live in Shanghai.',
      details: [
        'I earned a bachelor’s degree in software engineering.',
        'At university, I served as vice president of the Student News Agency and president of Qingze Astronomy Club.'
      ],
      metric: 'Project 211 · Double First-Class'
    }
  },

  // index.html#assistant, ocr.js, match.js, semantic.js, portfolio.js
  ask: {
    zh: {
      title: 'Ask Han',
      role: '独立产品',
      summary: '我做了 Ask Han。面试官贴入职位描述或招聘截图，就能生成一份针对该岗位、可编辑的个人作品集。',
      details: [
        '面试官筛选简历时关注的能力不同，我让相关项目排在前面，方便他们核对我具体做过什么。',
        '浏览器用 OCR 识别截图中的文字，面试官可以先校对再生成作品集。',
        '本地分类模型从职位描述中识别岗位方向和技能，再从我的公开档案中挑选相关经历。',
        '中文问答按需加载量化版 BGE 模型，在浏览器里把问题转成向量，检索相关的公开资料。',
        '面试官可以调整作品顺序、展示重点和封面。',
        '分享链接只记录岗位方向和作品集的展示选项，不包含原始职位描述、截图或对话。'
      ],
      metric: '8 个岗位方向'
    },
    en: {
      title: 'Ask Han',
      role: 'Independent project',
      summary: 'I built Ask Han so interviewers can paste a job description or screenshot and get an editable version of my portfolio tailored to the role.',
      details: [
        'Different interviewers look for different skills. I put the most relevant projects first so they can see what I actually did.',
        'The browser uses OCR to read screenshots. Interviewers can correct the text before building the portfolio.',
        'A local classifier identifies the role and skills in the job description. The app then selects relevant work from my public profile.',
        'For questions in Chinese, the browser loads a quantized BGE model on demand and embeds each question to find relevant public facts.',
        'Interviewers can change the order, focus and cover of the portfolio.',
        'Shared links contain the role category and display choices. They omit the original job description, screenshots and conversation.'
      ],
      metric: '8 role families'
    }
  }
};
