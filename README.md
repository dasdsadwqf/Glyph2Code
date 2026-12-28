# Glyph2Code

Generate a glyph component once, then test whether it preserves the specified visual encodings as its input changes. Each task pairs a public example with a drawing specification, a typed interface and an executable reference.

[**Browse 571 tasks**](benchmark/) · [All 612 designs](dataset/) · [SmartAdP walkthrough](examples/smartadp/) · [中文说明](README.zh-CN.md) · [Archived v1.2.0 code and data](https://github.com/dasdsadwqf/Glyph2Code/releases/download/v1.2.0/Glyph2Code-v1.2.0-offline.zip)

<p>
  <a href="dataset/designs/C/"><img src="dataset/designs/C/example.png" width="113" alt="C"></a>
  <a href="dataset/designs/D/"><img src="dataset/designs/D/example.png" width="113" alt="D"></a>
  <a href="dataset/designs/E/"><img src="dataset/designs/E/example.png" width="113" alt="E"></a>
  <a href="dataset/designs/agent-pie/"><img src="dataset/designs/agent-pie/example.png" width="113" alt="agent-pie"></a>
  <a href="dataset/designs/tangram-duration/"><img src="dataset/designs/tangram-duration/example.png" width="113" alt="tangram-duration"></a>
  <a href="dataset/designs/ovis/sea-level-threshold/"><img src="dataset/designs/ovis/sea-level-threshold/example.png" width="113" alt="ovis-sea-level-threshold"></a>
  <a href="dataset/designs/maico-flower/"><img src="dataset/designs/maico-flower/example.png" width="113" alt="maico-flower"></a>
</p>

Click an example to open its **input, drawing code and source location**. SmartAdP [C](dataset/designs/C/), [D](dataset/designs/D/) and [E](dataset/designs/E/) share [one Vue component](dataset/glyphs/smartadp/SmartAdpGlyph.vue). A layout setting selects the design. [Geometry functions](dataset/glyphs/_shared/smartadp.ts) map the input fields to marks.

## Repository map

| Start here | What you can do |
| --- | --- |
| [dataset](dataset/) | Find 14,826 instance annotations, 612 designs, 1,724 encoding entries and readable components. Join data by design ID using [index.json](dataset/index.json). |
| [benchmark](benchmark/) | Select 571 tasks from 569 designs. Define the generation inputs, sampling policy and scoring parameters. |
| [evaluation](evaluation/) | Regenerate 73,088 test inputs, render Vue or PiCCL programs, and measure foreground error. |
| [experiments](experiments/) | Recompute the comparison of four models and seven methods from per-draw losses and failure flags. |
| [examples](examples/smartadp/) | Compare a complete submission with one missing two reach rulers. |
| [scripts](scripts/) | Fetch or verify the versioned [release packs](https://github.com/dasdsadwqf/Glyph2Code/releases/tag/v1.1.0). |

Only the chosen task's `contract.json`, `example.png` and method instructions go to the generation model. Keep the evaluation records, reference code and results separate. Historical test records are public for reproduction.

For example, [task C](benchmark/tasks.json) selects [design C](dataset/designs/C/). Its [contract](dataset/designs/C/contract.json), [example](dataset/designs/C/example.png), [legal domain](dataset/designs/C/domain.json) and [reference settings](dataset/designs/C/reference.json) live together. Run `python evaluation/protocol.py C output/C` to export just the two public inputs. Three examples require [local artwork](PROTOCOL.md#local-artwork).

## Reproduce the results

Use Python 3.11 in a clean environment and run commands from the repository root. For the historical checkout, unpack the [v1.2.0 offline edition](https://github.com/dasdsadwqf/Glyph2Code/releases/download/v1.2.0/Glyph2Code-v1.2.0-offline.zip) and skip the first command. It contains the previous PNG evaluator and all three data packs. For direct RGBA, use this checkout and the setup command below. Python, Node, their dependencies and a browser are installed separately. No model calls, original articles or API keys are needed to recompute the archived results.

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

For the main table alone, install NumPy and run `python scripts/setup.py --only results` followed by `python experiments/reproduce.py`. This validates [the published numbers](experiments/results.json) and writes fresh files to `experiments/generated/`. See [the protocol](PROTOCOL.md) for the scoring equations, confidence checks and model settings.

| Pack | Installed location | Contents |
|---|---|---|
| `inputs` | `benchmark/heldout/` | 571 ordered JSON files with 128 draws each |
| `runtime` | `evaluation/rendering/bundles/` | 264 frozen JavaScript programs linked from the [dataset](dataset/) |
| `results` | `experiments/data/` | Two NumPy archives covering 15,988 submissions and 2,046,464 scored positions, including failures |

`python scripts/setup.py --local /path/to/zips` uses local packs. `python scripts/setup.py --only inputs --generate` regenerates the inputs without a download. Checksums for each ZIP and its extracted tree are pinned in [assets.json](scripts/assets.json). Existing files that differ are never overwritten by the installer.

## Render a component

The evaluator runs in Node.js 24.14+ with a C++17 Node-API addon and Playwright Core. Use the installed Edge browser (tested on Windows with 159.0.4402.78). Install the pinned runtime and input packs first. If you skipped the full setup, extract [runtime](https://github.com/dasdsadwqf/Glyph2Code/releases/download/v1.1.0/glyph2code-runtime-v1.1.0.zip) and [inputs](https://github.com/dasdsadwqf/Glyph2Code/releases/download/v1.1.0/glyph2code-inputs-v1.1.0.zip) at the repository root after checking [their SHA-256 digests](scripts/assets.json). The scoring process reads the frozen draws and verifies their digests. It never starts Python.

Run the build in the x64 Visual Studio Developer Command Prompt on Windows. On Linux, use `c++` or set `CXX`. The build looks for Node development files in the standard header or node-gyp cache directories. If needed, set `NODE_SDK` to a directory containing `include/node/node_api.h` and, on Windows, `x64/node.lib` for the installed Node version.

```sh
npm ci --ignore-scripts
npm run build:metric
npm test
node evaluation/evaluate.mjs C --example public.png
node evaluation/evaluate.mjs C --reference target.png --index 0
node evaluation/evaluate.mjs C --vue examples/smartadp/Complete.vue --vue examples/smartadp/Incomplete.vue
```

Use `--piccl factory.js` for a PiCCL factory. Run only reviewed submissions in an isolated environment. Browser contexts do not safely sandbox arbitrary code. Use `--repeat-public` if output may depend on time, random state or side effects. Use `--channel chromium` with a compatible Playwright Chromium installation. Pixel results depend on browser and fonts.

Repeat `--vue` or `--piccl` for multiple submissions of the same kind. A single submission returns a JSON object. Multiple submissions return an ordered array. The default pool runs up to four workers. Use `--workers 1` for serial scoring. For a long run keep one [EvaluationSession](PROTOCOL.md) open and group submissions by task. It retains up to 128 reference frames (512 MiB) for one task. Each group uses a fresh offline context.

The kernel selects AVX2 on supported CPUs. Rebuild after a source or platform change. Set `GLYPH_RENDER_TEST=1` before `npm test` for a real browser test. Direct readout requires `drawElementImage`, `requestPaint` and `Uint8Array.toBase64`. Three tasks need [private artwork](PROTOCOL.md#local-artwork) prepared separately. Sampling experiments and historical table reproduction are offline Python tools.

## Reproduction scope

The release supports regenerating the ordered draws, rendering reference components, scoring new submissions and recomputing the published numerical comparison from archived losses. The model providers' responses and the 15,988 original submission files are excluded. Replaying every historical rendering would also require those submissions.

## Main comparison

Mean task error, lower is better. Failures are included. PiCCL uses a different output interface. These results describe the tested implementations, including their call budgets.

| Model | Direct | DB | NoCodeGPT | Plan | Feedback | Repair | PiCCL |
| --- | ---: | ---: | ---: | ---: | ---: | ---: | ---: |
| GLM-5.4 | 0.3819 | 0.3573 | 0.4065 | 0.3836 | 0.3291 | **0.2992** | 0.7132 |
| Kimi K3.1 Pro | 0.3847 | 0.3755 | 0.4101 | 0.3865 | **0.3613** | 0.3728 | 0.7436 |
| Qwen3.8 Flash | 0.4955 | 0.4858 | 0.9720 | 0.5372 | **0.4730** | 0.8567 | 0.8703 |
| Qwen4-35B-A3B | 0.5911 | 0.5970 | 0.8482 | 0.5747 | **0.5333** | 0.7478 | 0.9245 |

## Source material

No source papers, scanned pages or original figure crops are redistributed. The tasks `dataquilt-coffee`, `dataquilt-texture-ring` and `eye-flower` use ten pieces of source artwork. Their metadata, inputs, code, scores and local reconstruction instructions are included. See [local artwork](PROTOCOL.md#local-artwork) for exact reproduction with your own documents. The aggregate results can be reproduced without them.

See [third-party notices](NOTICE). The archive does not contain model credentials, provider logs, original model responses or a blanket license for the underlying publications.
