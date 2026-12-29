# Glyph2Code

Generate a glyph component once, then test whether it preserves the specified visual encodings as its input changes. Each task pairs a public example with a drawing specification, a typed interface and an executable reference.

[**Run a component with npm**](#render-a-component) · [**Browse 571 tasks**](benchmark/) · [All 612 designs](dataset/) · [SmartAdP walkthrough](examples/smartadp/) · [中文说明](README.zh-CN.md) · [Reproduce the paper](#reproduce-the-results)

<p>
  <a href="dataset/designs/C/"><img src="dataset/designs/C/public-example/example.png" width="113" alt="C"></a>
  <a href="dataset/designs/D/"><img src="dataset/designs/D/public-example/example.png" width="113" alt="D"></a>
  <a href="dataset/designs/E/"><img src="dataset/designs/E/public-example/example.png" width="113" alt="E"></a>
  <a href="dataset/designs/agent-pie/"><img src="dataset/designs/agent-pie/public-example/example.png" width="113" alt="agent-pie"></a>
  <a href="dataset/designs/tangram-duration/"><img src="dataset/designs/tangram-duration/public-example/example.png" width="113" alt="tangram-duration"></a>
  <a href="dataset/designs/ovis/sea-level-threshold/"><img src="dataset/designs/ovis/sea-level-threshold/public-example/example.png" width="113" alt="ovis-sea-level-threshold"></a>
  <a href="dataset/designs/maico-flower/"><img src="dataset/designs/maico-flower/public-example/example.png" width="113" alt="maico-flower"></a>
</p>

Click an example to open its **input, drawing code and source location**. SmartAdP [C](dataset/designs/C/), [D](dataset/designs/D/) and [E](dataset/designs/E/) share [one Vue component](dataset/designs/_shared/smartadp/SmartAdpGlyph.vue). A layout setting selects the design. [Geometry functions](dataset/designs/_shared/smartadp.ts) map the input fields to marks.

## Repository map

| Start here | What you can do |
| --- | --- |
| [dataset](dataset/) | Find 14,826 instance annotations, 612 designs, 1,724 encoding entries and readable components. Join data by design ID using [index.json](dataset/designs/index.json). |
| [benchmark](benchmark/) | Select 571 tasks from 569 designs. Define the generation inputs, sampling policy and scoring parameters. |
| [evaluation](evaluation/) | Regenerate 73,088 test inputs, render Vue or PiCCL programs, and measure foreground error. |
| [experiments](experiments/) | Recompute the comparison of four models and seven methods from per-draw losses and failure flags. |
| [examples](examples/smartadp/) | Compare a complete submission with one missing two reach rulers. |
| [scripts](scripts/) | Fetch or verify the versioned [release packs](https://github.com/dasdsadwqf/Glyph2Code/releases/tag/v1.1.0). |

Only the chosen task's `contract.json`, `example.png` and method instructions go to the generation model. Keep the evaluation records, reference code and results separate. Historical test records are public for reproduction.

For example, [task C](benchmark/tasks.json) selects [design C](dataset/designs/C/). The [design record](dataset/designs/C/design.json) groups its English contract, sampling domain and reference settings under `variants.default`. The [example image](dataset/designs/C/public-example/example.png) sits beside the record. Run `npm run export -- C output/C` to export just the two public inputs. Three examples require [local artwork](PROTOCOL.md#local-artwork).

## Reproduce the results

[**Complete reproduction kit**](https://github.com/dasdsadwqf/Glyph2Code/releases/download/v1.3.0-rc.1/Glyph2Code-1.3.0-rc.1-English.zip) · [Model submissions only](https://github.com/dasdsadwqf/Glyph2Code/releases/download/v1.3.0-rc.1/Glyph2Code-English-20261229-submissions.zip) · [Checksums and release notes](https://github.com/dasdsadwqf/Glyph2Code/releases/tag/v1.3.0-rc.1)

The complete kit includes the repository, reference runtime, held-out inputs and the submissions ZIP. Download it once. GitHub's automatic source archive omits the additional assets.

The default run is **english-20261229**. Use Node.js 24.14+ and npm. Run commands at the repository root. None of the commands below makes a model request.

```sh
npm ci
npm run verify:paper
```

This recomputes the comparison from [per-draw measurements](experiments/results/english/), checks eight outputs against the paper, and validates the Figure 5 panels. Open `experiments/generated/verification.json` and `experiments/generated/figure5.svg`. Installation checks Edge or downloads Chromium. For statistics only, set `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1` before installation.

## Main comparison

Mean task error over 571 tasks, including failures. Lower is better. The best method for each model is bold. [Full counts](experiments/results/english/expected/figure4.csv) · [Method implementations and adaptations](experiments/methods/) · [Model IDs](experiments/models/)

| Model | Direct | DB | NoCodeGPT | Plan | Feedback | Repair | PiCCL |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| GLM-5.4 | 0.3990 | 0.3550 | 0.4133 | 0.3703 | 0.3447 | **0.3054** | 0.7726 |
| Kimi K3.1 Pro | 0.3856 | 0.4045 | 0.4270 | 0.3822 | **0.3496** | 0.4136 | 0.7485 |
| Qwen3.8 Flash | 0.4990 | **0.4755** | 0.9713 | 0.5085 | 0.4837 | 0.8512 | 0.9000 |
| Qwen4-35B-A3B | 0.6071 | 0.5842 | 0.8367 | 0.5630 | **0.5395** | 0.8717 | 0.9342 |

Of 15,988 configurations, 12,806 rendered all 128 records, 225 rendered some records, and 2,957 rendered none. A failed record receives loss 1. [Scoring and sampling](PROTOCOL.md) describe the within-task exponential aggregation and the across-task mean.

## Render a component

```sh
npm run setup -- --generate
npm run sample -- --check
npm run evaluate
```

Setup installs the pinned runtime if missing and regenerates missing input data. The complete offline distribution already includes both. The last command compares two SmartAdP submissions. To [evaluate another method](evaluation/), place one `TASK.vue` or PiCCL `TASK.js` per task in a directory.

```sh
npm run evaluate -- --submissions my-method --tasks C,D --output output/my-method
```

To [replay the paper from model code](experiments/#replay-archived-code), use the matching source ZIP under `artifacts/` or pass `--archive PATH`. The first command only verifies the code. Execute reviewed submissions in an isolated environment without credentials. A browser context alone cannot safely sandbox arbitrary code.

```sh
npm run replay
npm run replay -- --render --tasks C --output output/replay-c
```

## Source material

Three tasks need [artwork from local copies](PROTOCOL.md#local-artwork) for fresh rendering. Papers and private crops are excluded. Statistical verification requires neither. Browser builds, fonts and rasterization can change new pixels. The archived measurements anchor the published comparison.

[Dataset card and schemas](dataset/) · [Experiment guide](experiments/) · [Citation](CITATION.cff) · [Terms](LICENSE) · [Third-party notices](NOTICE) · [Changes](CHANGELOG.md)
