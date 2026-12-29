// Local smoke test. Requires Playwright and a Chromium or WebKit installation.
const {chromium, webkit} = require('playwright');
const {createServer} = require('node:http');
const {readFileSync} = require('node:fs');
const {resolve} = require('node:path');
const assert = require('node:assert/strict');
const base = resolve(__dirname, '../..');
const samples = [
  ['handocs', '企业内网怎么调度办公室的空闲电脑来解析 PDF？'],
  ['handocs', 'HanDocs 的低清扫描件测试发现了哪些差异？'],
  ['education', '本科读的是什么专业？'],
  ['degree', '学校的去向分析里聚类效果如何？'],
  ['kit', '客户为啥没买你的文档转换服务？'],
  ['router', '可以用手机看家里还剩多少上网流量吗？'],
  ['studio', '工作室三年累计接过多少订单？'],
  ['birds', '鸟类图鉴发布后微信阅读量怎么样？'],
  ['club', '你在社团里带过多少新成员？'],
  ['brand', '给酷态科拍照怎么体现金属感？'],
  ['photo', '你的星空作品在比赛上得奖了吗？'],
  ['live', '哪幅月食摄影作品登上过新华社？'],
  ['ask', '生成的作品集发出去会泄露招聘原文吗？'],
  ['ask', '问答功能使用了哪种向量模型？'],
  ['ask', '如果职位图片的文字提取有误可以修正吗？']
];
const requests = [];
let failNext = false;
const server = createServer((req,res) => {
  const path = new URL(req.url, 'http://127.0.0.1').pathname;
  requests.push(req.url);
  res.setHeader('Cache-Control', 'no-store');
  if (path === '/') {
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.end('<link rel=icon href="data:,"><script src="./facts.js"></script><script src="./semantic.js"></script>');
  }
  if (failNext && path === '/vendor/semantic/facts-2.bin') {
    failNext = false;
    return res.writeHead(503).end();
  }
  if (!/^\/(?:facts\.js|semantic\.js|vendor\/semantic\/[\w.-]+)$/.test(path)) return res.writeHead(404).end();
  const data = readFileSync(base + path);
  res.setHeader('Content-Type', path.endsWith('js') ? 'text/javascript' : 'application/octet-stream');
  res.end(data);
});
async function run(engine) {
  requests.length = 0;
  const type = engine === 'webkit' ? webkit : chromium;
  const opts = process.env.BROWSER_PATH ? {executablePath: process.env.BROWSER_PATH} :
    engine === 'chrome' ? {channel: 'chrome'} : {};
  const browser = await type.launch(opts);
  try {
    const origin = 'http://127.0.0.1:' + server.address().port;
    const page = await browser.newPage();
    const external = [];
    page.context().on('request', req => {
      if (!req.url().startsWith(origin + '/')) external.push(req.url());
    });
    await page.goto(origin);
    assert.equal(await page.evaluate(() => HanSemantic.ready()), false);
    assert.deepEqual(await page.evaluate(() => HanSemantic.search('  ')), []);
    assert.ok(!requests.some(path => path.includes('vendor/semantic')));
    const coldMs = await page.evaluate(async () => {
      const t = performance.now();
      await Promise.all([HanSemantic.warm(), HanSemantic.warm()]);
      if (!HanSemantic.ready()) throw new Error('Encoder not ready');
      return Math.round(performance.now() - t);
    });
    assert.equal(requests.filter(path => path.endsWith('bge-q8.bin')).length, 1);
    const count = requests.length;
    const results = await page.evaluate(async samples => {
      const answers = Object.values(HanFacts).reduce((n,f) => n + 1 + f.zh.details.length, 0);
      const results = [];
      for (const [expected, question] of samples) {
        const t = performance.now();
        const hits = await HanSemantic.search(question);
        const ms = Math.round(performance.now() - t);
        if (hits.length !== answers || hits.some(({score, id, index}, i) =>
          !HanFacts[id] || index < -1 || index >= HanFacts[id].zh.details.length ||
          !Number.isFinite(score) || (i > 0 && hits[i-1].score < score))) throw new Error('Invalid index or score');
        const {id, index, score} = hits[0];
        results.push({expected, id, index, score: +score.toFixed(3), ms});
      }
      return results;
    }, samples);
    console.table(results);
    console.log(type.name(), {coldMs, medianMs: results.map(r => r.ms).sort((a,b) => a-b)[Math.floor(results.length / 2)]});
    assert.deepEqual(results.filter(r => r.id !== r.expected), []);
    const pair = await page.evaluate(() => Promise.all(['天文社招新', '路由器状态'].map(async q => (await HanSemantic.search(q))[0].id)));
    assert.deepEqual(pair, ['club', 'router']);
    assert.equal(requests.length, count, 'A search unexpectedly requested another resource');
    await page.reload();
    failNext = true;
    assert.equal(await page.evaluate(() => HanSemantic.warm().then(() => false, () => !HanSemantic.ready())), true);
    assert.equal(await page.evaluate(async () => { await HanSemantic.warm(); return HanSemantic.ready(); }), true);
    assert.deepEqual(external, []);
    console.log('Lazy loading, search, concurrency, local requests and recovery passed.');
  } finally {
    await browser.close();
  }
}
server.listen(0, '127.0.0.1', () => run(process.argv[2] || 'chromium')
  .catch(err => { console.error(err); process.exitCode = 1; })
  .finally(() => server.close()));
