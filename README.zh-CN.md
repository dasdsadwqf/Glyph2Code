# Glyph2Code

给定一个公开示例、绘制要求和数据接口，生成一份组件代码。固定这份代码，依次换入 128 条留出记录，与参考组件在同一输入下的渲染结果配对比较。

[**用 npm 启动评分**](#渲染和评分) · [**571 项任务**](benchmark/) · [612 个设计](dataset/) · [SmartAdP 示例](examples/smartadp/) · [v1.2.0 离线归档](https://github.com/dasdsadwqf/Glyph2Code/releases/download/v1.2.0/Glyph2Code-v1.2.0-offline.zip) · [英文主页](README.md)

<p>
  <a href="dataset/designs/C/"><img src="dataset/designs/C/public-example/example.png" width="113" alt="C"></a>
  <a href="dataset/designs/D/"><img src="dataset/designs/D/public-example/example.png" width="113" alt="D"></a>
  <a href="dataset/designs/E/"><img src="dataset/designs/E/public-example/example.png" width="113" alt="E"></a>
  <a href="dataset/designs/agent-pie/"><img src="dataset/designs/agent-pie/public-example/example.png" width="113" alt="agent-pie"></a>
  <a href="dataset/designs/tangram-duration/"><img src="dataset/designs/tangram-duration/public-example/example.png" width="113" alt="tangram-duration"></a>
  <a href="dataset/designs/ovis/sea-level-threshold/"><img src="dataset/designs/ovis/sea-level-threshold/public-example/example.png" width="113" alt="ovis-sea-level-threshold"></a>
  <a href="dataset/designs/maico-flower/"><img src="dataset/designs/maico-flower/public-example/example.png" width="113" alt="maico-flower"></a>
</p>

点击图形即可查看公开输入、对应源码、论文页图定位和运行命令。以 SmartAdP 为例，[C](dataset/designs/C/)、[D](dataset/designs/D/) 和 [E](dataset/designs/E/) 共用[绘图组件](dataset/designs/_shared/smartadp/SmartAdpGlyph.vue)。布局由配置选择，[几何函数](dataset/designs/_shared/smartadp.ts)负责将输入转成视觉标记。

## 从实例找到代码

1. 打开裁图所在目录的 [sources.json](dataset/glyphs/C/sources.json)，在 `images` 中按完整 WebP 文件名查出处。每张裁图对应一组标注，包含实例 ID、论文、页码、图表编号、已知分图和标注框。可用 `instanceId` 回查 [实例索引](dataset/glyphs/index.json)。14,826 条标注对应 612 个设计，原文与裁图不随仓库发布。
2. 在 [设计索引](dataset/designs/) 或 [index.json](dataset/designs/index.json) 里定位该设计。569 个设计进入正式评测，Ovis 和 LBSN 各拆成两项，共 571 项任务。另有 43 个设计只有案例记录，没有正式得分。
3. 打开设计页查看源码链接。`source` 指向本设计的绘图代码或 [共用组件](dataset/designs/_shared/)，`related` 列出相关实现。以 [SmartAdP C](dataset/designs/C/) 为例，[示例图](dataset/designs/C/public-example/example.png) 由参考组件根据公开输入绘制。
4. 每种设计一份 [design.json](dataset/designs/C/design.json)。`description` 说明字段语义，`variants.default` 或具名变体中依次有英文题面 `contract`、采样域 `domain` 和参考设置 `reference`。仅收录的设计用 `input` 保存示例。用 `npm run export -- C output/C` 导出给模型的两个文件，请勿把整份设计记录发给模型。
5. 生成时仅使用当项题面、示例图和方法指令。参考代码、留出输入与得分只供评测。公开后的历史留出输入已无法作为保密测试集。

运行 `npm run export -- C output/C` 可单独导出题面和示例图。Benchmark 指定[生成要求](benchmark/generation.json)、[采样策略](benchmark/sampling.json)与[评分参数](benchmark/scoring.json)，执行程序放在 [evaluation](evaluation/)。

## 复算四个模型和七种方法

在仓库根目录使用 Node.js 24.14+ 和 npm。以下命令不需要 API 凭据，也不会调用模型。

```sh
npm ci
npm run setup -- --generate
npm run setup -- --verify
npm test
npm run evaluate
npm run generate
npm run reproduce
npm run precision
npm run cases
```

`npm ci` 安装依赖并检查浏览器。`setup` 校验数据包，缺少输入时按种子在本地重建。去掉 `--generate` 可直接下载输入。可追加 `--local 路径` 从本地 ZIP 安装，校验不通过的已有文件会保留。用 `npm run sample -- --check` 将全部 73,088 条输入与已安装的文件逐一比对。

`npm run evaluate` 用同一组 128 条输入评测两份 SmartAdP 示例。`npm run generate` 默认离线检查一份英文请求。用 `npm run generate -- --task public --model all --method all` 检查无需自备素材的 568 题。付费调用、预算和断点规则见[生成说明](PROTOCOL.md#generation-and-resumption)。

只复算已发布的历史主表时，依次运行 `npm ci`、`npm run setup -- results`、`npm run reproduce`。若持有独立英文实验归档，用 `npm run reproduce -- --data 归档目录 --output output/english` 显式选择。`precision` 也接受这两个参数。`cases` 使用历史归档中的案例证据。

复算覆盖 15,988 份提交、2,046,464 个评分位置，含失败项。脚本将结果与[发布数据](experiments/results.json)核对，新表格写入 `experiments/generated/`。复算无需原始文献和模型 API。归档保留逐条误差和失败标记，未收录历史模型回复和全部生成代码，无法仅凭该包重绘每份历史提交。

## 渲染和评分

安装 Node.js 24.14+ 和 npm 后，第一条命令安装软件依赖。安装程序优先使用本机 Edge，否则下载 Playwright 匹配的 Chromium 无头浏览器。可在安装和运行时均设置 `GLYPH_BROWSER=chromium` 或 `msedge` 固定选择。Linux 可能另需系统库。浏览器已自行配好时可用 `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1` 跳过浏览器准备和检查。

第二条命令安装评分用的冻结数据包，核对压缩包和文件树的 SHA-256。已有本地包时可追加 `--local 路径`。中断后重新运行即可，已有且被修改的文件会保留并报错。省略包名会同时安装历史数值归档。仅在隔离环境运行审查过的提交。

```sh
npm ci
npm run setup -- runtime inputs
npm test
node evaluation/evaluate.mjs C --reference target.png --index 0
node evaluation/evaluate.mjs C --vue examples/smartadp/Complete.vue --vue examples/smartadp/Incomplete.vue
```

同一任务下可重复传入 `--vue` 或 `--piccl`，单份输出对象，多份按顺序输出数组。默认最多 4 个浏览器，`--workers 1 --depth 1` 切回串行。多次调用可共用 [EvaluationSession](PROTOCOL.md)，按任务连续运行。默认最多两份提交在途。相邻同任务共享参考缓存，完整 128 张占 512 MiB。跨任务交接时可能短暂持有两套缓存。使用 `--depth 1` 限制在途提交，`--policy static|queue|steal` 选择静态分组、共享队列或工作窃取。

每份确定性提交单独检查一次公开样例。对含随机数或时间等信号的提交保留逐组检查，其他有状态组件可显式加 `--repeat-public`。每组最多 16 条，在浏览器内依次重新挂载，分小批回传，保留逐组背景判断及失败编号。

在线程内使用仓库自带的 WebAssembly SIMD 算子，不支持时回退纯 JS，也可以设置 `GLYPH_KERNEL=js`。图像处理使用 npm 分发的预编译依赖，安装时需保留平台相关的可选包。无需本机编译器或 GPU。设置 `GLYPH_RENDER_TEST=1` 后运行 `npm test` 可加测真实浏览器。比较时请统一渲染版本。历史表格仍从原始误差归档复算。三个依赖原刊素材的任务可按[操作说明](PROTOCOL.md#local-artwork)用独立工具在内存中准备素材。

每条输入按 1024 × 1024 透明底渲染，比较前景覆盖和重叠部分的颜色。失败位置误差记为 1。每项先对 128 条误差做指数聚合，再对 571 项等权平均。详见[复现协议](PROTOCOL.md)。

正式任务中 568 张示例图随仓库提供。DataQuilt 两项及 EyeFlower 一项需[自备原文](PROTOCOL.md#local-artwork)，在内存中恢复素材。仅收录的设计中 41 项提供组件渲染图，另两项依赖外部图标，只展示实例数据与代码。所有版本均不附原论文、原刊裁图、密钥或服务日志。浏览器版本和字体可能影响新渲染的像素。
