# Reproduction guide

Use Node.js 24.14+ and run `npm ci`, then [install the benchmark data](README.md#reproduce-the-results). The three v1.1.0 data packs supply reference programs, ordered records and archived results. The current design records provide the English contracts. Keep the measurement archive paired with the run you want to reproduce.

## Identifiers and inputs

The catalog and task list have different inclusion criteria. The catalog includes the 612 designs with verified instance links. For the benchmark, 1 design stayed in the catalog only, 28 awaited review, 9 were out of scope and 2 duplicated retained designs. Two variants each for Ovis and LBSN brought 572 eligible designs to 574 task candidates. One source conflict and two missing icon sets left 569 designs and 571 tasks.

- The key in [dataset/glyphs/index.json](dataset/glyphs/index.json) identifies an annotated unit. Its `designId` joins [the design catalog](dataset/designs/). Boxes contain the two corner coordinates in the annotated scene's coordinate system. The scene and source fields locate the evidence. The catalog distinguishes observed, documented and inferred encodings and implementation choices. Display parameters should not be interpreted as recovered real-world measurements.
- [benchmark/tasks.json](benchmark/tasks.json) selects a design and optional variant. Look up the design in [dataset/designs/index.json](dataset/designs/index.json), then select the variant or `default`. All paths in this index start at the repository root. The historical `design` inside a public contract identifies the task. Four such names differ from the catalog design ID.
- Follow the index’s `file` to [design.json](dataset/designs/C/design.json). Under `variants[variant]`, `contract` contains the English task and `domain` specifies the sampling distribution. Do not sort the domain fields. The [generation rules](benchmark/generation.json) define the two model-visible files. `npm run export -- C output/C` exports just those inputs. Method-specific instructions are supplied separately.
- The variant's `reference` object records the reviewed source, rectangle, frozen anchor, executable bundle, fixed payload, asset requirements and hashes. The source may differ from the original anchor. `recordKeys` preserves nested field order, `recordLiteral` preserves numeric serialization where required, and five designs also exclude an earlier public record. The runtime manifest in [assets.json](scripts/assets.json) supplies exact status messages for nine reference bundles that emit an additional DOM element. These checks run only on the reference side. Keep the design record and manifest out of the generator input.
- The task ID is the filename stem under `benchmark/heldout/`. In 515 tasks each entry is the variable record. In 56 tasks it has record and context fields. In both cases the evaluator keeps options fixed. For the nested variant, an inner options field is exposed as context.parameters to avoid shadowing the fixed options.
- The [design index](dataset/designs/index.json) links each design to a `file` containing its `description` and each task variant to readable code. Sources used by one design live in that design's folder. Shared components and helpers live in [designs/_shared](dataset/designs/_shared/). The selected entry is a Vue component for 553 tasks and a JavaScript or TypeScript module for 18 tasks.
- For reference rendering, the evaluator uses the bundle and settings in the selected dataset variant. These preserve historical adaptations and shared code. The readable sources support inspection and reuse. They do not constitute a stand-alone rebuild of the original research application. External raster imports and unused source artwork in bundles are omitted.

## Sampling and scoring

[Sampling](benchmark/sampling.json) and [scoring](benchmark/scoring.json) are benchmark policies. Their implementations live under [evaluation](evaluation/). The typed field law draws bounded numbers uniformly, uses inclusive integer ranges and uniform discrete choices, and proposes null with probability 1/5 for nullable fields. Array lengths and union alternatives are drawn before their contents. Domain constraints and constructors can change the resulting distribution. See [the generator](evaluation/sampling/constraints/domain.mjs).

For each task and zero-based draw index, the generator derives its random stream from the protocol identifier, master seed 18532, task ID, draw index and retry index. Whole records are sampled subject to the domain and cross-field constraints. Public records are excluded, scheduled cases are disabled and natural repetitions are retained. Compare [evaluation/sampling/regenerate.mjs](evaluation/sampling/regenerate.mjs) with [evaluation/sampling/materialize.mjs](evaluation/sampling/materialize.mjs) for the pre-adaptation hashes and the exposed fields, respectively. All methods share the same ordered draws. Six tasks use English category labels in place of the identifiers in the original input pack. The loader verifies the pack and applies the exact value aliases in [assets.json](scripts/assets.json). Locally regenerated inputs already use these labels. There are 65,444 distinct records counted within tasks.

The check against [ordered hashes](experiments/input-digests.json) protects the published run. For an independent sampling experiment, pass a policy object to `sample(design, policy)` in [sampler.mjs](evaluation/sampling/sampler.mjs) and use a separate output directory. Changing a policy does not change the archived comparison.

The scoring path `direct-rgba-v1` reads both sides through Canvas. SVG uses Chromium's `drawElementImage` and `requestPaint`. Canvas references use a fitted `drawImage` with snapped edges. Pixel transfer uses raw RGBA or lossless run lengths. Unsupported readout raises an error. A bundled [WebAssembly SIMD module](evaluation/scoring/metric.wasm) computes the three integer sums. Alpha sums fit in 32 bits and weighted color uses 64-bit accumulation. The JS fallback uses exact integers below 2^53. The [WAT source](evaluation/scoring/metric.wat) can be rebuilt by maintainers with wabt 1.0.39 (`wat2wasm metric.wat -o metric.wasm`). Exponential terms and the final logarithm use 40 decimal digits internally and round to binary64 before compensated summation and final division, respectively. The JSON fields `renderer`, `kernel` and `browser` identify the configuration. Compilation can fail before a browser starts.

The v1.2.0 evaluator used transparent PNG screenshots. Direct readout can change edge coverage, particularly for thin strokes. Compare submissions using the same renderer, browser and fonts. To reproduce archived tables use the stored losses. To inspect the older rendering code check out tag `v1.2.0`.

The scoring entry point uses a persistent Node.js compiler and a pool of Node worker threads. Each worker owns a browser. Use the CLI or import the session in an ES module at the repository root.

```js
import { EvaluationSession } from './evaluation/evaluate.mjs'
const session = new EvaluationSession({ workers: 4 })
try {
  const files = ['Complete.vue', 'Incomplete.vue']
  const results = await session.scoreMany(files.map(file => ({
    task: 'C', path: 'examples/smartadp/' + file
  })))
  results.forEach((r,i) => console.log(files[i], r.score, r.failed))
} finally {
  await session.close()
}
```

Submit a PiCCL factory with `session.score(task, path, {piccl:true})`. The session checks the frozen input pack, contract and program hashes. Consecutive tasks with the same reference share immutable, session-local frames keyed by task, payload, bundle, group offset and ordered records. Each full task needs up to 512 MiB of cached pixels. Changing designs with two active submissions can briefly keep both sets. A browser version change aborts the call. Restart the session with a consistent browser. The public submission page provides immutable evidence for that submission only. Each group decides independently whether to remove the background. The evaluator repeats the probe for common time and random APIs. This source check cannot prove determinism. Use `--repeat-public` or `{reusePublic:false}` for any other stateful code.

Use `scoreMany` or repeated CLI file options to overlap preparation and compilation with active rendering. `depth` (CLI `--depth`) bounds in-flight submissions to 1 or 2. `policy` (`--policy`) accepts `static` (assigned lanes), `queue` (first eligible group), or `steal` (own groups first, then the longest pending queue). A single compiler prepares submissions in order. Rendering workers score their own groups and only completed reference frames cross worker boundaries. Results follow input order. Separate API calls are serialized. Save returned batches outside the evaluator and resume at the first unsaved batch. The CLI has no persistent checkpoint.

Each page receives at most 16 inputs at once. It processes them in order with the original per-record unmount, mount, font and paint barriers. Responses carry local indices and return at most four frames at a time, with an earlier flush for large transfers. A failed render keeps its position. Invalid transfers stop the evaluation.

The reference and submission are rendered separately on a transparent 256 CSS pixel square at device scale 4. White-background examples are for generation only. The foreground policy distinguishes border-connected white backing, recognized structural backing and semantic paint. Backing checks involving the submission use the public example and groups of 16 draws, matching the comparison protocol. Frames are matched by task ID and draw index. Both failure penalties and repeated records contribute to the task error.

Let $a_p,b_p$ be the alpha values at pixel $p$, $u_p=\max(a_p,b_p)$ and $m_p=\min(a_p,b_p)$. RGB values in the following expression are normalized to $[0,1]$.

$$
\ell=\frac{\sum_p (u_p-m_p)+\sum_p m_p\lVert R_p-G_p\rVert_1/3}{\sum_p u_p}.
$$

If both foregrounds are empty the error is zero. A failed frame receives 1. An invalid submission receives 1 at every position. A reference or infrastructure error should be investigated separately. See [portable metric](evaluation/scoring/portable.mjs) and [group policy](evaluation/rendering/groups.mjs).

$$
E_d=\frac{1}{8}\log\!\left(\frac{1}{128}\sum_{i=1}^{128}\exp(8\ell_{d,i})\right),\qquad
E=\frac{1}{571}\sum_d E_d.
$$

The archived scores use all 128 positions. The first 32 draws were used to choose a confidence-sequence rule retrospectively. The checks at 48, 64, 80, 96, 112 and 128 are precision diagnostics. They did not truncate the comparison. The backing checks can couple losses across a group, so the uncertainty analysis is conditional.

## Local artwork

No document is fetched or sent to an external service. For the three tasks below, provide your own copies of the cited editions. Outside this checkout, name each file by the SHA-256 digest listed in [evaluation/rendering/external.json](evaluation/rendering/external.json), followed by the PDF extension. Only the relevant document is required for each task.

| Tasks | Document | Pages |
| --- | --- | --- |
| dataquilt-coffee, dataquilt-texture-ring | DataQuilt: Extracting Visual Elements from Images to Craft Pictorial Visualizations | 1, 8 |
| eye-flower | Active Gaze Labeling: Visualization for Trust Building | 2 |

```sh
node evaluation/rendering/assets.mjs /path/to/private-copies
npm run evaluate -- eye-flower --artwork-dir /path/to/private-copies --example private-example.png
npm run evaluate -- dataquilt-coffee --artwork-dir /path/to/private-copies --reference private-target.png
```

The first command verifies both documents and ten extracted assets. For a single task, `--artwork-dir` loads only the necessary document. MuPDF renders the regions in memory and sharp encodes the WebP asset. The loader checks each asset digest. The session also accepts a verified `artwork` map via its constructor. Keep the PDFs and any locally restored images private. Archived comparisons need neither document.

## Generation and resumption

```sh
npm run generate -- --help
npm run generate -- --task C --model qwen3.8-flash --method direct
npm run generate -- --task public --model all --method all
npm run generate -- --task all --model all --method all --artwork-dir /path/to/private-copies
```

All four commands run offline. The last one covers 571 tasks and 15,988 configurations. It constructs 11,420 first-stage requests. The remaining stages depend on actual model replies. `critique` (Feedback) uses the Direct draft, `repair` reuses the DB draft and `plan` first obtains a plan. A selection includes required parents. `public` selects the 568 tasks that need no local artwork.

Paid generation requires the explicit combination `--paid --out DIR --budget TOKENS --max-calls N` and environment variables `DASHSCOPE_BASE_URL` and `DASHSCOPE_API_KEY`. The base URL must be an accepted HTTPS compatible-mode endpoint. Use a private run directory such as `output/run-01`, outside version control. Set `--rpm` and `--concurrency` to control dispatch. Only run generated code in an isolated environment. Feedback may execute a generated draft. The provider receives the task instructions, public example and method-specific material, including draft code or previews when applicable. Select tasks with local artwork for a paid run only if sending the reconstructed example is permitted.

Keep the entire directory together. One writer records reservations in `ledger.jsonl` before sending. The caps cover the whole directory, including earlier attempts. To pause new requests, create `HOLD` in that directory. Resume with the same directory and endpoint after clearing the hold. Never remove `generation.lock` while a writer is active. An uncertain request without a verifiable receipt blocks resumption to prevent duplicate charges. Inspect the provider record and restore consistent checkpoints before continuing.

Text checks and local Tesseract OCR can hold a configuration for review (exit code 2). Inspect the flagged previews. For an approved preview only, add its SHA-256 to the JSON array in `DIR/approved-images.json` and rerun the same selection. Approval does not bypass text checks. No OCR data is fetched at runtime.

Each `DIR/<model>/jobs/<task>/<method>/generation.json` records the source digest or failure. For a reviewed successful submission pass the adjacent `Submission.vue` to `npm run evaluate -- TASK --vue PATH` or `factory.js` to `npm run evaluate -- TASK --piccl PATH`. Include all failed configurations when comparing methods. The archived-table commands below read pinned measurements, independent of this directory.

## Archived results

The result axes are task ID (see the task array in measurements.npz), model, method and draw. [results.json](experiments/results.json) specifies the model and method order. Do not infer the order from directory listings. Arrays include per-draw loss and failure masks, public example scores where available, diagnostic scores, counts of distinct records, and source-group indices. The diagnostic archive contains sequential endpoints and failure summaries. The paired intervals use 317 source groups, 10,000 resamples and seed 18536.

| Method | Implementation in the comparison | Maximum calls |
| --- | --- | ---: |
| Direct | Vue baseline with a JSON response | 1 |
| DB | DesignBench adapted to the component contract | 1 |
| NoCodeGPT | Authors' prompt and parser with a typed stub | 1 |
| Plan | Plot2Code planning adapted to glyph implementation | 2 |
| Feedback | MatPlotAgent critique adapted to the Vue task | 3 |
| Repair | Single revision of a DB draft | 2 |
| PiCCL | Authors' renderer with a custom factory prompt | 1 |

```sh
npm run setup -- results
npm run reproduce
npm run precision
npm run cases
```

`reproduce` recomputes the historical aggregate errors, completion counts, paired comparisons and table fragments. It checks the pinned `results.json` and writes JSON and TeX files to `experiments/generated/`. Six raster-density annotations are carried forward from the earlier diagnostic study. The pack does not contain those raw observations. `precision` checks sampling diagnostics and `cases` verifies historical examples. The earlier quality audit does not estimate residual error in this release.

If you have the English run’s separate `measurements.npz`, supply its containing directory. The loader checks the archive digest and uses its fixed task, model and method order. Keep outputs separate. The historical case diagnostics are unavailable for this pack.

```sh
npm run reproduce -- --data /path/to/english --output output/english
npm run precision -- --data /path/to/english --output output/english
```

New Vue submissions must be a single component with a TypeScript script setup block, a single SVG root and no external resources. For PiCCL, supply a JavaScript function expression accepting the PiCCL library, the record and options, returning an array of native objects. The host provides the library. Browser versions and typefaces can affect new renders. The historical environment used Edge 159.0.4402.72 on Windows with GPU rasterization disabled.
