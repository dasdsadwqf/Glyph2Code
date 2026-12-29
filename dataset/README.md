# Glyph2Code dataset card

[Glyph annotations](glyphs/) · [Design catalog](designs/) · [Benchmark tasks](../benchmark/) · [JSON Schemas](schemas/)

Glyph2Code connects glyphs in research figures to descriptions of their visual encodings and to executable drawing programs. Use the catalog to study how a visual mark represents a field. Use the English benchmark to test whether a generated component preserves those mappings on new inputs.

## Scope and units

| Unit | Count | What one record represents |
|---|---:|---|
| [Instance](glyphs/index.json) | 14,826 | One mapped glyph annotation in a source scene |
| [Design](designs/index.json) | 612 | A group of instances that share a design |
| Field description | 5,088 | A named field, its meaning, evidence and unit when known |
| Encoding | 1,724 | A mapping from one or more fields to a visual channel |
| [Task](../benchmark/tasks.json) | 571 | One selected design variant with an English drawing contract and a reference program |

The annotations span 701 source scenes. Multiple annotations can point to one crop, so the catalog has 14,780 distinct crop IDs. Field and encoding counts sum the entries across designs. A field name can appear in several designs.

## From a figure to a task

1. **Locate the glyph.** Look up the instance ID in the [glyph index](glyphs/index.json). The source gives the paper title, page, figure or table, scene and, where available, panel and PDF digest. `bbox` gives two corners `[x1, y1, x2, y2]` in scene coordinates, which can be fractional. Each design's [source file](glyphs/C/sources.json) groups those annotations by full WebP filename. The [indexing script](../scripts/glyph-sources.mjs) derives these groups from the instance index.
2. **Look up the design.** Follow `designId` into the [design index](designs/index.json). Paths there start at the repository root. Open `file` to read `description.semantics`, including the represented entity, field meanings, mappings, non-encoding elements and source citations. The index's `source` links the selected implementation. `checkedComponent` records the earlier catalog review. Some designs reuse [shared components and helpers](designs/_shared/).
3. **Select a benchmark variant.** Look up a task in [tasks.json](../benchmark/tasks.json), then use its `designId` and `variant` to select the corresponding `variants` entry in both the index and the design file. An omitted variant selects `default`. The contract's `design` identifies the task. Four task names differ from the catalog design ID.

For example, [SmartAdP instance `4151f1421203-p006-1ff30d0e74:3`](glyphs/C/sources.json) is on page 6, Figure 3C. In [design C](designs/C/design.json), the lengths to the left and right of the divider encode weekday and weekend reach. The [shared component](designs/_shared/smartadp/SmartAdpGlyph.vue) renders the [public preview](designs/C/public-example/example.png). The [walkthrough](../examples/smartadp/) compares two submissions on the same task.

## Labels and interpretation

The instance state `mapped` records a link to a design. Evidence labels apply to individual claims about the entity, fields, encodings and non-encoding elements. They describe the basis for a claim.

| Evidence | Interpretation |
|---|---|
| `paper` | The source publication documents the claim. |
| `observed` | The feature is visible in an example. |
| `inferred` | The description relies on interpretation or calibration from available evidence. |
| `implementation` | The reconstruction makes this choice. |
| `unknown` | Available evidence leaves the meaning or value unresolved. |

A null unit leaves the unit unspecified. Some examples use normalized display ratios or digitized positions. For instance, the speed pointer in SmartAdP C supports a relative reading, while the original mean speed remains unknown.

## Benchmark construction and data access

The [selection process](../PROTOCOL.md#identifiers-and-inputs) retained 569 designs. The 43 catalog-only records have an `input` example and empty `variants`. [Ovis](designs/ovis/) and [LBSN](designs/lbsn-anonymization/) each contribute two tasks. [Eigenvalue Wheel](designs/eigenvalue-wheel/surface/) contributes one named variant. Each selected variant has three parts.

| Part | Contents and role |
|---|---|
| [`contract`](schemas/contract.schema.json) | Public drawing instructions, example and typed interface. In 515 tasks the example is a flat record. In 56 it contains `record` and `context`. |
| [`domain`](schemas/domain.schema.json) | Sampling rules for bounded numbers, integers, enumerations, arrays, tuples, objects and unions, with constraints across fields. Preserve field order for reproducible sampling. |
| [`reference`](schemas/reference.schema.json) | Source location, rectangle, fixed settings, adapter, runtime bundle, required artwork and checksums. Join the catalog by `frozenAnchor`. The reviewed `referenceSource.id` differs in 24 tasks and can use a separate naming scheme. |

The benchmark partitions information by its role. The generator receives only `contract.json`, `example.png` and the method instructions. From the repository root, run `npm run export -- C output/C` to write the two public files to a new directory. Keep reference code, evaluator settings, test draws and results out of the generation context. See the [generation policy](../benchmark/generation.json).

The [sampling policy](../benchmark/sampling.json) generates 128 ordered test draws per task, or 73,088 positions. It excludes public examples and retains natural repetitions. These draws are synthetic. They test changes within each task's domain. The draws and frozen reference bundles are [separate data packs](../PROTOCOL.md). The benchmark makes its test inputs available for reproduction, so disclose any use of these records for training, prompt tuning or selection.

## Validation

The [Draft 2020-12 schemas](schemas/) use relative references. Register the files together by their `$id` values. The [validation tests](../tests/dataset/schema.test.mjs) show how to load them with Ajv.

| Resource | Schema |
|---|---|
| `dataset/glyphs/index.json` | [Instance index](schemas/glyph-index.schema.json) |
| `dataset/glyphs/<designId>/sources.json` | [Source groups](schemas/sources.schema.json) |
| `dataset/designs/index.json` | [Design index](schemas/design-index.schema.json) |
| `dataset/designs/<designId>/design.json` | [Design record](schemas/design.schema.json) |
| `benchmark/tasks.json` | [Task selectors](schemas/tasks.schema.json) |

After `npm ci`, run these read-only checks from the repository root. They require no data packs, private artwork or model credentials.

```sh
node --test tests/dataset/schema.test.mjs
node scripts/glyph-sources.mjs --check
```

The schemas check record structure. The tests also check scene IDs, rectangle ordering and field references. The indexing script compares each source file against its annotations. The [sampler](../evaluation/sampling/constraints/domain.mjs) enforces relationships between values when constructing test records.

## Limitations and reuse

The catalog reflects selected research figures. Designs can share publications, components and data conventions. For a new training and evaluation split, check for shared sources and code across partitions. A pixel score measures agreement with a reconstruction under a specific renderer. It cannot establish the accuracy of an inferred quantity, accessibility or fidelity to every interaction in the original application. Browser and font changes can affect new renders.

Source publications, scanned pages and original crops are excluded. `localImage` describes the private research copy. `imageAssetId` identifies a catalog crop independently of WebP encoding. Public previews are rendered examples. Two catalog entries (`chung-rugby-sorting`, `matchpad-metaphor`) have no distributable preview. Three tasks (`dataquilt-coffee`, `dataquilt-texture-ring`, `eye-flower`) require ten pieces of artwork from the reader's own copies for live rendering. See [local artwork](../PROTOCOL.md#local-artwork). Archived numerical results can be analyzed without those documents.

Cite the relevant source publications when discussing their designs. Record the repository revision, task IDs and sampling and rendering settings when reporting benchmark results. The repository grants no rights in third-party materials. Consult the [notices](../NOTICE) for attribution and license scope.
