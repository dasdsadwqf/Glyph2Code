# Glyph2Vue 中文说明

给定绘制要求、组件接口和一条带参考图的公开记录，生成一份可复用的图形组件。评测时保持代码不变，让它和参考组件处理相同的 128 条新输入，逐条比较渲染结果。

[英文主页](README.md) · [任务索引](benchmark/tasks.json) · [SmartAdP 示例](benchmark/C/contract.json) · [实验结果](results/numbers.json) · [复现细节](PROTOCOL.md)

## 数据范围

- 设计目录收录 612 个设计、14,826 条实例标注和 1,724 条视觉编码记录。实例通过设计 ID 关联，保留论文、页码、图号和原框等元数据。
- 正式评测覆盖 569 个设计、571 项任务。Ovis 和 LBSN 各有两个独立变体。每项任务包含公开契约、样例数据、参考程序及 128 条留出输入。
- 结果归档覆盖 4 个模型和 7 种策略，包含 15,988 份提交对应的 2,046,464 个评分位置、失败标记和复算脚本。
- 仓库不含原论文、原始页面或原刊裁图。568 张示例图可直接查看。另 3 项依赖原刊局部素材，使用读者自备的两篇论文在本地恢复，详见[说明](PROTOCOL.md#local-artwork)。

## 运行

建议使用 Python 3.11、Node.js 24 和已安装的 Microsoft Edge。在仓库根目录执行下列命令。只复算论文结果时无需下载原论文、安装浏览器或调用模型。

```sh
python sampling/materialize.py --check
python -m pip install numpy==2.2.6
python results/reproduce.py
python results/check_sampling.py
python results/check_cases.py
```

评测自己的组件时，先在独立环境安装依赖。以下示例只画了速度指针和成本圆盘，故意省略两条覆盖标尺，便于观察缺失图元对评分的影响。

```sh
python -m pip install -r requirements.txt
npm ci --ignore-scripts
python evaluator/test_evaluation.py
python evaluator/evaluate.py C --example public.png
python evaluator/evaluate.py C --reference target.png --index 0
python evaluator/evaluate.py C --vue examples/speed-pointer.vue
```

模型生成阶段只提供所选任务的 `contract.json`、`example.png` 和方法指令。留出输入、参考实现和得分单独保存在评测端。公开后的历史测试集可用于复现，不能再视为保密测试集。请只在隔离环境中运行已审查的代码。

透明底渲染采用 256 × 256 CSS 像素视口和 4 倍设备像素比，实际比较 1024 × 1024 像素。每条输入的误差包括前景覆盖差异和重叠部分的颜色差异。每项任务先对 128 个误差做指数聚合，再对 571 项任务等权平均。误差越小越好，运行失败的位置记为 1。
