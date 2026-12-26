# Ask Han 中文语义检索

`semantic.js` 只注册接口。首次调用 `HanSemantic.warm()` 或进行非空检索时，模块 Worker 会从当前站点加载约 19.73 MB 的模型、运行时、词表和索引。浏览器缓存可复用这些文件。检索词只在页面与 Worker 间传递，模型没有外部推理接口。

```js
await HanSemantic.warm();
const hits = await HanSemantic.search('这个工具试单时遇到了什么困难？');
const {id, index, score} = hits[0];
const fact = HanFacts[id].zh;
const text = index < 0 ? fact.summary : fact.details[index];
```

`ready()` 在首次推理成功后返回真。网络错误、缺少 WebAssembly SIMD 或缺少解压支持时，调用方应处理 Promise 失败并使用轻量检索。Worker 初始化错误后可重试。

## 检索边界

- 使用共享的中文 WordPiece 编码器，做 NFKC 归一化和拉丁字母小写化，单次最多 256 个 token，含特殊标记。只用于中文短问句。
- ONNX Runtime Web 以单线程 WASM 运行量化 BGE，取首个 token 的 512 维向量并归一化。每个答案的得分取其正文和各条示例问法与查询的最大余弦相似度。
- 结果按分数从高到低排列，每项对应一条公开事实。不同条目可属于同一项目。示例问法只用于召回，不能据此生成新说法。无关问题也可能有高分，调用方需要判断是否有足够依据作答。
- 同一 `id` 的中英文细节必须保持相同顺序，向量只为中文建立。问答模块负责选择措辞和处理档案外的问题。

## 维护和验证

在站点根目录用 Node.js 22 或更高版本执行。建库使用随站点提供的文件，不需要下载依赖。浏览器测试依赖本地 Playwright 和对应浏览器。

```sh
node tools/semantic/build.mjs
node tools/semantic/check.cjs chromium
node tools/semantic/check.cjs webkit
```

也可以指定 `chrome` 或用环境变量 `BROWSER_PATH` 指向已有浏览器。测试在回环地址启动临时页面，检查按需加载、13 个问题的首位项目、索引边界、排序、并发、外部请求和资源加载失败后的重试。运行时间只反映本机环境。

修改 `facts.js` 后，核对 `build.mjs` 中每组示例问法与细节的顺序，再重新建库。索引含每个答案的向量数量和一组按顺序拼接的小端 Float32 向量。发布索引变更时同步更新建库脚本、Worker 和测试中的 `facts-1` 文件版本，并刷新 `semantic.js` 中的 Worker 版本以避开旧缓存。

## 自托管文件

全部运行文件在 `vendor/semantic/`。使用 HTTP(S) 部署，确保 `.mjs` 响应具有 JavaScript MIME 类型。两个压缩包以原始字节提供，由 Worker 解压。不要额外将这两份文件本身标为 `Content-Encoding: gzip`。

- [BAAI/bge-small-zh-v1.5](https://huggingface.co/BAAI/bge-small-zh-v1.5) 的 [Xenova ONNX 量化版](https://huggingface.co/Xenova/bge-small-zh-v1.5/tree/75c43b069aac4d136ba6bc1122f995fedcfd2781) 和同版本 `vocab.txt`。保留 [FlagEmbedding 的 MIT 许可](https://github.com/FlagOpen/FlagEmbedding/blob/master/LICENSE) 于 `bge-license.txt`。`bge-q8.bin` 是 `onnx/model_quantized.onnx` 的 gzip 包，解压后 SHA-256 为 `15b717c382bcb518ba457b93ea6850ede7f4f1cd8937454aa06972366cd19bcc`。
- [onnxruntime-web 1.22.0](https://www.npmjs.com/package/onnxruntime-web/v/1.22.0) 的 `dist/ort.wasm.bundle.min.mjs`、`dist/ort-wasm-simd-threaded.mjs` 和 `dist/ort-wasm-simd-threaded.wasm`。最后一项用 gzip 封装为 `ort-wasm.bin`，解压后 SHA-256 为 `71aef04959c5c1b6de461b6538e2058e306610034a85aad2742d0c7fd4533fe4`。保留 [MIT 许可](https://github.com/microsoft/onnxruntime/blob/v1.22.0/LICENSE) 与 [第三方声明](https://github.com/microsoft/onnxruntime/blob/v1.22.0/ThirdPartyNotices.txt) 于 `ort-license.txt`、`ort-notices.txt`。
