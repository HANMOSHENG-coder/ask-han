# Ask Han

[按岗位看作品](https://hanmosheng-coder.github.io/ask-han/index.html#ask) · [中文问答](https://hanmosheng-coder.github.io/ask-han/index.html#chat) · [English](https://hanmosheng-coder.github.io/ask-han/en.html#ask)

这是韩享的个人档案。访客粘贴招聘文字，或上传、拖放、粘贴截图，校对后可查看与需求相关的作品，调整封面、顺序与讲述重点，再分享中文或英文版本。

## 工作过程

1. 文字直接在浏览器内处理。图片按需使用本地 [Tesseract OCR](vendor/ocr/NOTICES.txt) 识别，支持 PNG、JPEG、WebP。单张上限为 15 MB、3200 万像素。文字框上限为 8,000 个 UTF-16 单元。识图结果可以先修正。
2. [双语分类器](training/README.md) 从职称和分句里识别 8 类岗位方向及 13 项能力。它用训练得到的权重做多标签分类。分数只用于排序。
3. [作品选择逻辑](portfolio.js) 按岗位、技能、事实依据与覆盖情况排序。默认最多选 4 项，手工可调至 1–5 项。每项可以切换不同的展示角度。原始 JD 和本地提示不会进入作品集链接。
4. [问答](dialogue.js) 按照当前作品顺序解析“第二个项目”等指代。中文检索结合 [BGE 小模型](tools/semantic/README.md) 与已核对的问答，英文使用词条和事实索引。能返回的是公开资料里已有的表述。模型没有自由写入履历的权限。冷启动、浏览器不支持或加载失败时仍可使用基础检索。
5. 分享地址的片段只编码版本、方向、封面、项目和展示角度。接收方打开静态页面后按这些编号还原内容。清单随公开资料的更新而变化。复制链接前请确认选择，链接对持有者公开。

## 本地开发

从网站目录启动 HTTP 服务，打开 [本地入口](http://127.0.0.1:48743/index.html#ask)。部署采用 GitHub Pages，直接发布 main 分支根目录，保留 .nojekyll。无需安装服务端组件、配置模型密钥或上传个人档案原件。

~~~sh
python3 -m http.server 48743 --bind 127.0.0.1
~~~

训练与验证使用 Node.js。端到端检查另需 Playwright 及对应浏览器，测试截图由脚本绘制，使用虚构职位。第二个参数可填 webkit 或 chromium。

~~~sh
node training/test.cjs
node tools/release.cjs http://127.0.0.1:48743/ chromium
node tools/release.cjs http://127.0.0.1:48743/ webkit
~~~

更新经历时先同步 [双语资料](facts.js)、[展示角度](portfolio.js) 和常见问答，再按 [索引维护步骤](tools/semantic/README.md) 重建向量。分享片段使用固定顺序的编号，新增技能和封面只能追加。调整旧编号时需保留旧版解码逻辑。

## 边界

职位过短、跨行断词、近义问法或非常规岗位可能引起误判。访客可以补充职责或手动调整。页面内不保存访客档案。关闭面板后当前页面仍可继续编辑，清空输入或刷新可以重新开始。浏览器可能缓存公开模型和静态素材。网站没有接入第三方分析或付费推理接口。
