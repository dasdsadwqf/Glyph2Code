# Glyph2Code dataset

[Browse 612 designs](designs/) · [14,826 annotated glyphs](glyphs/) · [571 evaluation tasks](../benchmark/)

| Start with | Open | Follow |
|---|---|---|
| A glyph in a paper | [glyphs/index.json](glyphs/index.json) | Look up its instance ID, source location and bounding box. Follow `designId` to the design. |
| A design | [designs/index.json](designs/index.json) | Follow `file` to the design record for semantics and the selected variant’s `source` for drawing code. Paths start at the repository root. |
| A benchmark task | [tasks.json](../benchmark/tasks.json) | Select the indicated design and variant, or `default` when the variant is omitted. |

## Reading a design folder

The [source annotations for C](glyphs/C/sources.json) map each full WebP filename to its annotations under `images`. The [design page](designs/C/) links the implementation. When a design has named variants, open a variant to see its example. Its contract and reference settings are in the parent design record.

Each design has one [design.json](designs/C/design.json). The design index lists the file, drawing code and preview paths. A design with multiple tasks has one named variant per task. Other evaluated designs use `default`.

| Field | Contents |
|---|---|
| `designId` | Identifier shared with glyph annotations and the task index. |
| `description` | Name, instance count, field meanings, visual mappings and evidence. |
| `variants.<key>.contract` | English drawing instructions, example data and component interface. |
| `variants.<key>.domain` | Legal values and constraints used to sample test inputs. |
| `variants.<key>.reference` | Reviewed source, fixed settings, runtime bundle and checksums. |
| `input` | Example data for catalog-only designs, which have an empty `variants` object. |

The preview is stored separately as `public-example/example.png` under the design or its named variant. JSON resources imported by drawing code remain with that code.

Only the two generation files defined by the [protocol](../benchmark/generation.json) go to the model. Five examples lack a distributable PNG, including three scored tasks that require [local artwork](../PROTOCOL.md#local-artwork).

## SmartAdP example

Instance `4151f1421203-p006-1ff30d0e74:3` comes from page 6, Figure 3C. Its [design](designs/C/) links the [design record](designs/C/design.json) and [drawing code](designs/_shared/smartadp/SmartAdpGlyph.vue). Its [example](designs/C/public-example/example.png) is rendered by the component. Local source crops are documented under [glyphs](glyphs/).

## Code and provenance

A single-design implementation lives with its design. Reused implementations, geometry helpers and adapters live under [designs/_shared](designs/_shared/). `checkedComponent` records the historical catalog review. Use `source` for the selected implementation. The [reference settings](designs/C/design.json) keep the frozen catalog anchor and the reviewed source separate, as they may differ. See [Ovis](designs/ovis/) for an example.
