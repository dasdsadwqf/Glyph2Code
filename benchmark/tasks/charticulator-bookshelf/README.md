# charticulator-bookshelf

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `charticulator-bookshelf` · **Anchor** `c12805f9caf9-p004-6b2fbc506f:1`

Charticulator: Interactive Construction of Bespoke Chart Layouts, p. 4, Fig. 3, panel 右侧 Chart-level

**Drawing source**  [BookshelfGlyph.vue](../../../dataset/glyphs/bookshelf/BookshelfGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "category": "fiction",
  "span": 1,
  "depth": 16.349210476505274,
  "ageDepth": 11.499701979522108,
  "bestseller": false
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py charticulator-bookshelf --example public.png
python evaluation/evaluate.py charticulator-bookshelf --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/charticulator-bookshelf.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
