# Glyph2Code

给定一个公开示例、绘制要求和数据接口，生成一份组件代码。固定这份代码，依次换入 128 条留出记录，与参考组件在同一输入下的渲染结果配对比较。

[**用 npm 启动评分**](#渲染和评分) · [**571 项任务**](benchmark/) · [612 个设计](dataset/) · [SmartAdP 示例](examples/smartadp/) · [复算论文](#复算四个模型和七种方法) · [英文主页](README.md)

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

[**完整复现包**](https://github.com/dasdsadwqf/Glyph2Code/releases/download/v1.3.0-rc.1/Glyph2Code-1.3.0-rc.1-English.zip) · [单独下载模型源码](https://github.com/dasdsadwqf/Glyph2Code/releases/download/v1.3.0-rc.1/Glyph2Code-English-20261229-submissions.zip) · [校验值与版本说明](https://github.com/dasdsadwqf/Glyph2Code/releases/tag/v1.3.0-rc.1)

完整包已包含仓库、参考程序、留出输入和模型源码，下载这一份即可。GitHub 自动生成的源码压缩包不含上述配套资源。

默认使用 **english-20261229** 英文实验。请在仓库根目录使用 Node.js 24.14+ 和 npm。下列命令都不调用模型。

```sh
npm ci
npm run verify:paper
```

程序读取[逐条误差与失败标记](experiments/results/english/)，重算图 4、表 3、表 4 和附录采样诊断等八份输出，并核对图 5 的两组案例。查看 `experiments/generated/verification.json` 和 `experiments/generated/figure5.svg`。安装时会检查 Edge 或下载 Chromium。仅做统计可在安装前设置 `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1`。

下表给出各组合在 571 题上的平均误差，包含失败罚分。越低越好，每行最优加粗。[完整渲染计数](experiments/results/english/expected/figure4.csv) · [方法来源与适配](experiments/methods/) · [模型标识](experiments/models/)

| 模型 | Direct | DB | NoCodeGPT | Plan | Feedback | Repair | PiCCL |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| GLM-5.4 | 0.3990 | 0.3550 | 0.4133 | 0.3703 | 0.3447 | **0.3054** | 0.7726 |
| Kimi K3.1 Pro | 0.3856 | 0.4045 | 0.4270 | 0.3822 | **0.3496** | 0.4136 | 0.7485 |
| Qwen3.8 Flash | 0.4990 | **0.4755** | 0.9713 | 0.5085 | 0.4837 | 0.8512 | 0.9000 |
| Qwen4-35B-A3B | 0.6071 | 0.5842 | 0.8367 | 0.5630 | **0.5395** | 0.8717 | 0.9342 |

15,988 个配置中，12,806 个完成全部 128 条渲染，225 个仅完成部分，2,957 个没有有效输出。每个失败位置计 1 分，任务内按指数公式聚合，任务间取算术平均。详见[评测协议](PROTOCOL.md)。

## 渲染和评分

```sh
npm run setup -- --generate
npm run sample -- --check
npm run evaluate
```

第一条会安装缺失的参考程序、从种子重建缺失的留出输入。完整复现包已包含两项。最后一条比较两份 SmartAdP 代码。要[评测自有方法](evaluation/)，在单独目录为每道题放置 `任务ID.vue` 或 PiCCL 的 `任务ID.js`。

```sh
npm run evaluate -- --submissions my-method --tasks C,D --output output/my-method
```

要从模型源码[重绘英文实验](experiments/#replay-archived-code)，请使用完整包中 `artifacts/` 下的源码 ZIP，或指定 `--archive 路径`。第一条只校验源码。请先审查代码，再在隔离且没有凭据的环境执行第二条，浏览器上下文不能提供完整的系统隔离。

```sh
npm run replay
npm run replay -- --render --tasks C --output output/replay-c
```

全量重绘有三道题需要[自备原刊素材](PROTOCOL.md#local-artwork)。原刊和私有裁图不随包分发。复算统计无需原刊。重绘可能受浏览器版本、字体和光栅化差异影响，核对论文数据请使用存档误差。

[数据集与字段规范](dataset/) · [实验说明](experiments/) · [引用](CITATION.cff) · [权利说明](LICENSE) · [第三方声明](NOTICE) · [变更记录](CHANGELOG.md)
