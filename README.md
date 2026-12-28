# Glyph2Code

A benchmark for generating reusable glyph components. Given a drawing specification, a typed interface and one illustrated record, generate a program **once**. Keep that program fixed while changing its input. Compare each rendering with the executable reference for the same record.

[**Browse drawing code for all 571 tasks**](benchmark/README.md) · [中文说明](README.zh-CN.md) · [Results](results/numbers.json) · [Reproduction guide](PROTOCOL.md)

<p>
  <a href="source/components/SmartAdpGlyph.vue"><img src="benchmark/C/example.png" width="120" alt="SmartAdP C source"></a>
  <a href="source/components/AgentPieGlyph.vue"><img src="benchmark/agent-pie/example.png" width="120" alt="Agent states source"></a>
  <a href="source/components/TangramGlyph.vue"><img src="benchmark/tangram-duration/example.png" width="120" alt="Duration source"></a>
  <a href="source/components/OvisGlyph.vue"><img src="benchmark/ovis-sea-level-threshold/example.png" width="120" alt="Sea-level threshold source"></a>
  <a href="source/components/FlowerGlyph.vue"><img src="benchmark/maico-flower/example.png" width="120" alt="Flower source"></a>
</p>

Click a glyph to open its drawing code. Each task selects one reference program and supplies its own settings. The same component can draw many instances and support several designs.

**SmartAdP example.** [C](benchmark/C/example.png), [D](benchmark/D/example.png) and [E](benchmark/E/example.png) share [SmartAdpGlyph.vue](source/components/SmartAdpGlyph.vue). The design selects the layout. For C, [smartadp.ts](source/components/smartadp.ts) maps speed to pointer angle and relative cost to disk radius. Compare the [public input](benchmark/C/contract.json) with the [128 test inputs](heldout/C.json).

The index links the **reference code** used for comparison. The 15,988 model submissions are represented by their scores and failure flags. Their full generated source is not included.

## What is included

| Directory | Contents |
| --- | --- |
| [catalog](catalog) | 612 designs, 1,724 encoding entries and 14,826 linked instance annotations. Source locations are metadata. |
| [benchmark](benchmark) | 571 tasks from 569 designs. Each task has a contract with drawing instructions and one public input. 568 example PNGs are bundled. Three can be reconstructed locally. |
| [sampling](sampling) and [heldout](heldout) | Legal domains, deterministic generator and 73,088 ordered test inputs, 128 per task. |
| [source](source) | Readable [components](source/components), [task variants](source/variants) and [adapters](source/adapters). See the [task-to-code index](benchmark/README.md). |
| [reference](reference) | Frozen executable programs and rendering host used by the evaluator. |
| [evaluator](evaluator) | Transparent rendering, foreground comparison and exponential aggregation. Supports Vue SFCs and PiCCL factories. |
| [results](results) | Four models × seven strategies, 15,988 submissions, 2,046,464 scored positions including failures. NumPy archives and numerical checks. |

**Generation boundary.** Supply only the task's `contract.json` and `example.png` to the model, along with the chosen method instructions. Keep the reference implementation, held-out records, numerical archive and diagnostics separate. The released inputs are for reproducible evaluation. They are no longer a secret test set.

## Try it

Use Python 3.11 and a current Node.js environment (tested with Node 24). Run from the repository root in a clean virtual environment. The first two checks need no browser, model calls or credentials.

```sh
python sampling/materialize.py --check
python -m pip install numpy==2.2.6
python results/reproduce.py
```

To render and score a component, install the remaining dependencies. By default the evaluator uses installed Microsoft Edge, the browser used in the experiments. To use Playwright Chromium instead, run `python -m playwright install chromium` and append `--channel chromium` to the evaluation commands. Browser and font differences can alter pixels.

```sh
python -m pip install -r requirements.txt
npm ci --ignore-scripts
python evaluator/test_evaluation.py
python evaluator/evaluate.py C --example public.png
python evaluator/evaluate.py C --reference target.png --index 0
python evaluator/evaluate.py C --vue examples/speed-pointer.vue --count 16
```

The example is deliberately incomplete. It encodes speed and cost but omits both reach rulers. Remove `--count 16` to evaluate all 128 draws. Replace the file with your own reviewed submission. For a JavaScript factory use `--piccl factory.js` instead of `--vue`. Only run trusted code in an isolated, disposable environment. The host is offline and does not provide a security boundary for untrusted JavaScript.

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
