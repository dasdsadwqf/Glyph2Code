# Glyph2Code dataset

[Browse 612 designs](designs/) · [14,826 annotated glyphs](glyphs/) · [571 evaluation tasks](../benchmark/)

| Start with | Open | Follow |
|---|---|---|
| A glyph in a paper | [glyphs/index.json](glyphs/index.json) | Look up its instance ID, source location and bounding box. Follow `designId` to the design. |
| A design | [designs/index.json](designs/index.json) | Open its `description` for semantics and the selected variant’s `source` for drawing code. Paths start at the repository root. |
| A benchmark task | [tasks.json](../benchmark/tasks.json) | Select the indicated design and variant, or `default` when the variant is omitted. |

## Reading a design folder

The [source annotations for C](glyphs/C/sources.json) map each full WebP filename to its annotations under `images`. The [design page](designs/C/) links the implementation. When a design has named variants, open a variant to find its example and evaluation files.

| Folder | File | Purpose |
|---|---|---|
| `public-example/` | `example.png` | Component rendering for the public input. Scored tasks use it as the model's visual example. |
| | `contract.json` | Public data, drawing instructions and component interface for a scored task. |
| | `input.json` | Example data for a catalog-only design. |
| `metadata/` | `description.json` | Design-level field meanings and visual encodings. |
| | `domain.json` | Legal values used to sample evaluation inputs. |
| | `reference.json` | Source evidence, fixed settings, runtime bundle and file checksums. |

Only the two generation files defined by the [protocol](../benchmark/generation.json) go to the model. Five examples lack a distributable PNG, including three scored tasks that require [local artwork](../PROTOCOL.md#local-artwork).

## SmartAdP example

Instance `4151f1421203-p006-1ff30d0e74:3` comes from page 6, Figure 3C. Its [design](designs/C/) links [field meanings](designs/C/metadata/description.json), the [public input](designs/C/public-example/contract.json) and [drawing code](designs/_shared/smartadp/SmartAdpGlyph.vue). Its [example](designs/C/public-example/example.png) is rendered by the component. Local source crops are documented under [glyphs](glyphs/).

## Code and provenance

A single-design implementation lives with its design. Reused implementations, geometry helpers and adapters live under [designs/_shared](designs/_shared/). `checkedComponent` records the historical catalog review. Use `source` for the selected implementation. The [reference settings](designs/C/metadata/reference.json) keep the frozen catalog anchor and the reviewed source separate, as they may differ. See [Ovis](designs/ovis/) for an example.
