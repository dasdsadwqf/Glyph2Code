# English experiment

The run `english-20261229` uses 571 tasks, four models, seven methods and 128 ordered draws per task. The [configuration](configs/english.json) fixes the axis order. A task links through [tasks.json](../benchmark/tasks.json) to one design variant. A submission is keyed by **task, model and method**. There are 15,988 outcomes, including 392 reused English configurations. Each model–method cell uses the same 571 tasks.

| Goal | What you need | Entry point |
| --- | --- | --- |
| Verify the paper statistics | Checkout and `npm ci` | `npm run verify:paper` |
| Re-evaluate generated code | Above, matching source pack, reference runtime, test inputs and a compatible browser | `npm run replay -- --render --output output/english --artwork-dir PATH` |
| Compare a new method | Your own files and the evaluator | [Batch evaluation](../evaluation/) |
| Construct new requests | Public task materials and [adapters](methods/) | `npm run generate` previews requests offline |

## Verify paper statistics

Use Node.js 24.14+ at the repository root. For a statistics-only installation, set `PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD=1` before `npm ci`. Verification is local. No payment, raw model replies, private PDFs, source ZIP or browser execution is required.

```sh
npm ci
npm run verify:paper
```

[measurements.npz](results/english/measurements.npz) contains the **2,046,464** losses and failure flags, along with the task and source grouping. [submissions.json](results/english/submissions.json) pins the source archive, draw order, original execution environments and outcomes. [probes.json](results/english/probes.json) contains 6,413 targeted test records. The [diagnostic losses](results/english/probe-losses.json.gz) cover the 179,564 corresponding comparisons, separate from the 128 draws.

The verifier recomputes the following files in `experiments/generated/` and compares them to the [paper snapshot](results/english/expected/). It also checks the two [Figure 5 panels](results/english/figure5/) and writes `figure5.svg` and `verification.json`. A null `verifiedSources` means that no ZIP was supplied. Statistical verification does not execute the model submissions.

| Command | Recomputed evidence |
| --- | --- |
| `npm run reproduce` | `figure4.csv`, `table3.csv`, `table4.csv`, `bars.tex`, `intervals.tex`, `strategy-total.tex`, `summary.json` |
| `npm run precision` | `sampling.json` with the retrospective precision analysis |
| `npm run cases` | Figure 5, including 30 PNGs, 26 comparisons and two recorded format failures |

The paper uses grouped resampling of 317 sources with 10,000 replicates. The main metric includes a loss of 1 at each failed position. Read [the protocol](../PROTOCOL.md) before interpreting task errors or restricting the analysis to successful renders.

## Replay archived code

The [complete reproduction kit](https://github.com/dasdsadwqf/Glyph2Code/releases/download/v1.3.0-rc.1/Glyph2Code-1.3.0-rc.1-English.zip) includes `artifacts/Glyph2Code-English-20261229-submissions.zip`. A source checkout alone has the inventory. Supply the [matching ZIP](https://github.com/dasdsadwqf/Glyph2Code/releases/download/v1.3.0-rc.1/Glyph2Code-English-20261229-submissions.zip) at that path or use `--archive PATH`. The ZIP must have SHA-256 `1e3eb22993b9da54216378d70248f76e7996d375c7649e5bca44d83786c192c2`. A submission lives at `submissions/<model>/<method>/<task>.vue` or `.js` for PiCCL. For example, `submissions/glm-5.4/direct/C.vue` pairs with [SmartAdP C](../dataset/designs/C/). Use `npm run replay` or `npm run verify:paper -- --archive PATH` to verify every source without executing it.

| Generation outcome | Count | Treatment |
| --- | ---: | --- |
| Generated | 13,923 | Recompile and render 11,753 Vue components and 2,170 PiCCL factories. Keep compile, factory and runtime failures. |
| Response format error | 1,957 | No executable file. Keep 128 penalties. |
| Missing draft | 99 | Keep the dependency failure. |
| Invalid intermediate response | 6 | Keep the planning or feedback failure. |
| Visible token budget exhausted | 3 | Keep the recorded failure. |

**Before running model code**, review the submissions and isolate the runner from credentials, unrelated data and network access. Browser contexts do not provide system isolation. Install browser support first if you skipped it. The runtime and ordered draws are bundled in the local distribution. A plain checkout uses `npm run setup -- --generate` to download the pinned reference runtime and regenerate the missing inputs from seeds.

```sh
npm run setup -- --verify
npm run sample -- --check
npm run replay
npm run replay -- --render --tasks C --output output/replay-c
npm run replay -- --render --tasks C --output output/replay-c --resume
```

For a full run supply the two [locally held publications](../PROTOCOL.md#local-artwork) required by three tasks. No placeholder is substituted. Only the locally prepared assets go into the renderer. To limit the run, pass `--tasks C,D`, `--model glm-5.4` or `--method direct`. Use a new directory for each distinct selection.

```sh
npm run replay -- --render --output output/english --artwork-dir PATH --workers 4
```

Append `--resume` to the same command after interruption. The run manifest pins the source inventory, resolved task configurations, probes, evaluator, platform and worker settings. Completed tasks are verified before filling gaps. Each `tasks/<task>.json` records the main and probe losses, failure indices, public example error and aggregate for every selected submission. `replay.json` reports differences from the archive. Only a complete grid builds all eight statistical outputs from the new measurements. Figure 5 remains an illustration from the recorded run.

The original run used Edge 159.0.4402.78 on Windows for 102 tasks and Chromium 159.0.8154.6 on Linux for 469. Of the Linux tasks, 119 used WASM SIMD and 350 used CUDA integer reductions. This portable runner uses the local browser and WASM SIMD or JS. Fonts and rasterization can change pixels. Use the archived losses to verify the reported numbers and keep new measurements in a separate directory.

## New generation and historical data

- [Models](models/) define provider IDs. [Methods](methods/) document what was reused or adapted and which methods share drafts. [Generation](generation/) handles request construction, validation, billing and recovery. [Add a method](../examples/custom-method/) without changing the paper axes.
- `npm run generate -- --task public --model all --method all` prepares an offline preview of 568 public tasks. To cover all 571, replace `public` with `all` and add `--artwork-dir PATH`. Paid generation requires explicit flags and credentials described in [the protocol](../PROTOCOL.md#generation-and-resumption). New generations can differ from the archived submissions.
- For the earlier comparison only, run `npm run setup -- historical`, followed by `npm run reproduce -- --data experiments/data`. Output goes to `experiments/generated/historical/`. The [historical summary](results/historical/results.json) and additional diagnostic checks belong to that pack.
- Run `npm test` for regression checks. Enable `GLYPH_STATS_FULL=1` for extended statistics and `GLYPH_RENDER_TEST=1` for browser tests after setup. Optional tests read `GLYPH_ARTWORK_DIR` and `GLYPH_SOURCE_ARCHIVE`. None of these tests pays for model generation.
