# Glyph2Code

给定一个公开示例、绘制要求和数据接口，生成一份组件代码。固定这份代码，依次换入 128 条留出记录，与参考组件在同一输入下的渲染结果配对比较。

[**571 项任务**](benchmark/) · [612 个设计](dataset/) · [SmartAdP 示例](examples/smartadp/) · [v1.2.0 离线归档](https://github.com/dasdsadwqf/Glyph2Code/releases/download/v1.2.0/Glyph2Code-v1.2.0-offline.zip) · [英文主页](README.md)

<p>
  <a href="dataset/designs/C/"><img src="dataset/designs/C/example.png" width="113" alt="C"></a>
  <a href="dataset/designs/D/"><img src="dataset/designs/D/example.png" width="113" alt="D"></a>
  <a href="dataset/designs/E/"><img src="dataset/designs/E/example.png" width="113" alt="E"></a>
  <a href="dataset/designs/agent-pie/"><img src="dataset/designs/agent-pie/example.png" width="113" alt="agent-pie"></a>
  <a href="dataset/designs/tangram-duration/"><img src="dataset/designs/tangram-duration/example.png" width="113" alt="tangram-duration"></a>
  <a href="dataset/designs/ovis/sea-level-threshold/"><img src="dataset/designs/ovis/sea-level-threshold/example.png" width="113" alt="ovis-sea-level-threshold"></a>
  <a href="dataset/designs/maico-flower/"><img src="dataset/designs/maico-flower/example.png" width="113" alt="maico-flower"></a>
</p>

点击图形即可查看公开输入、对应源码、论文页图定位和运行命令。以 SmartAdP 为例，[C](dataset/designs/C/)、[D](dataset/designs/D/) 和 [E](dataset/designs/E/) 共用[绘图组件](dataset/glyphs/smartadp/SmartAdpGlyph.vue)。布局由配置选择，[几何函数](dataset/glyphs/_shared/smartadp.ts)负责将输入转成视觉标记。

## 从实例找到代码

1. 在 [instances.json](dataset/instances.json) 找到标注实例，读取 `designId`。14,826 个实例对应 612 个设计。
2. 在 [设计索引](dataset/) 或 [index.json](dataset/index.json) 里定位该设计。569 个设计进入正式评测，Ovis 和 LBSN 各拆成两项，共 571 项任务。另有 43 个设计只有案例记录，没有正式得分。
3. 打开任务页，`contract.json` 包含公开输入、接口和绘制规范。`source` 指向可阅读的绘制入口，`related` 列出相关实现。需要精确复现时，评测程序按 [任务清单](benchmark/tasks.json) 加载冻结程序和对应设置。一个组件可服务多个任务。
4. 生成时仅使用当项题面、示例图和方法指令。参考代码、留出输入与得分只供评测。公开后的历史留出输入已无法作为保密测试集。

运行 `python evaluation/protocol.py C output/C` 可单独导出题面和示例图。Benchmark 指定[生成要求](benchmark/generation.json)、[采样策略](benchmark/sampling.json)与[评分参数](benchmark/scoring.json)，执行程序放在 [evaluation](evaluation/)。

## 复算四个模型和七种方法

在项目根目录使用 Python 3.11。历史版可解压[v1.2.0 离线包](https://github.com/dasdsadwqf/Glyph2Code/releases/download/v1.2.0/Glyph2Code-v1.2.0-offline.zip)，跳过第一行。该包使用旧版 PNG 评分程序。直接读取 RGBA 需使用本版源码，三个数据分包可复用。若按需下载，`--only results` 只取数值归档，`--only runtime` 只取参考程序，`--only inputs --generate` 可在本地重新生成输入。安装程序会核对压缩包和解压内容的 SHA-256，遇到不一致的现有文件会停止。

```sh
python scripts/setup.py
python scripts/setup.py --verify
python -m pip install numpy==2.2.6
python experiments/reproduce.py
python experiments/analysis/check_sampling.py
python experiments/analysis/check_cases.py
python evaluation/sampling/materialize.py --check
python scripts/test_release.py
python evaluation/test_protocol.py
```

复算覆盖 15,988 份提交、2,046,464 个评分位置，含失败项。脚本将结果与[发布数据](experiments/results.json)核对，新表格写入 `experiments/generated/`。复算无需原始文献和模型 API。归档保留逐条误差和失败标记，未收录历史模型回复和全部生成代码，无法仅凭该包重绘每份历史提交。

## 渲染和评分

评分入口为 Node.js 24.14+，使用 Playwright Core 和 C++17 原生扩展。已在 Windows Edge 159.0.4402.78 验证。评分所需的 `runtime` 和 `inputs` 分包可以按上文安装，也可以核对[压缩包校验值](scripts/assets.json)后直接解压到仓库根目录。评分进程直接读取冻结输入，不启动 Python。

Windows 在 Visual Studio x64 开发者命令提示符下编译。编译脚本查找本机头文件与 node-gyp 缓存，找不到时将 `NODE_SDK` 设为含 `include/node/node_api.h` 和 `x64/node.lib` 的对应版本 SDK 目录。仅在隔离环境运行审查过的提交。

```sh
npm ci --ignore-scripts
npm run build:metric
npm test
node evaluation/evaluate.mjs C --reference target.png --index 0
node evaluation/evaluate.mjs C --vue examples/smartadp/Complete.vue --vue examples/smartadp/Incomplete.vue
```

同一任务下可重复传入 `--vue` 或 `--piccl`，单份输出对象，多份按顺序输出数组。默认最多 4 个浏览器，`--workers 1` 切回串行。多次调用可共用 [EvaluationSession](PROTOCOL.md)，按任务连续运行。最多缓存当前任务的 128 张参考图，像素占用上限 512 MiB。

每份确定性提交单独检查一次公开样例。对含随机数或时间等信号的提交保留逐组检查，其他有状态组件可显式加 `--repeat-public`。每组最多 16 条，在浏览器内依次重新挂载，分小批回传，保留逐组背景判断及失败编号。

扩展自动选择 AVX2，源码或平台变化后需重编。设置 `GLYPH_RENDER_TEST=1` 后运行 `npm test` 可加测真实浏览器。比较时请统一渲染版本。历史表格仍从原始误差归档复算。三个依赖原刊素材的任务可按[操作说明](PROTOCOL.md#local-artwork)用独立工具在内存中准备素材。

每条输入按 1024 × 1024 透明底渲染，比较前景覆盖和重叠部分的颜色。失败位置误差记为 1。每项先对 128 条误差做指数聚合，再对 571 项等权平均。详见[复现协议](PROTOCOL.md)。

正式任务中 568 张示例图随仓库提供。DataQuilt 两项及 EyeFlower 一项需[自备原文](PROTOCOL.md#local-artwork)，在内存中恢复素材。仅收录的设计中 41 项提供组件渲染图，另两项依赖外部图标，只展示实例数据与代码。所有版本均不附原论文、原刊裁图、密钥或服务日志。浏览器版本和字体可能影响新渲染的像素。
