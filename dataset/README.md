# Glyph2Code dataset

[Browse 612 designs](designs/) · [14,826 annotated glyphs](glyphs/) · [571 evaluation tasks](../benchmark/)

| Start with | Open | Follow |
|---|---|---|
| A glyph in a paper | [glyphs/index.json](glyphs/index.json) | Look up its instance ID, source location and bounding box. Follow `designId` to the design. |
| A design | [designs/index.json](designs/index.json) | Open its `description` for semantics and the selected variant’s `source` for drawing code. Paths start at the repository root. |
| A benchmark task | [tasks.json](../benchmark/tasks.json) | Select the indicated design and variant, or `default` when the variant is omitted. |

## SmartAdP example

Instance `4151f1421203-p006-1ff30d0e74:3` comes from page 6, Figure 3C. Its [design](designs/C/) links [field meanings](designs/C/description.json), the [public input](designs/C/contract.json) and [drawing code](designs/_shared/smartadp/SmartAdpGlyph.vue). Its [example](designs/C/example.png) is rendered by the component. Local source crops are documented under [glyphs](glyphs/).

## Code and provenance

A single-design implementation lives with its design. Reused implementations, geometry helpers and adapters live under [designs/_shared](designs/_shared/). `checkedComponent` records the historical catalog review. Use `source` for the selected implementation. The [reference settings](designs/C/reference.json) keep the frozen catalog anchor and the reviewed source separate, as they may differ. See [Ovis](designs/ovis/) for an example.
