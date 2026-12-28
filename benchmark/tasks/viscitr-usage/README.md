# viscitr-usage

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `viscitr-usage` · **Anchor** `21b0be17ab8e-p008-cd9fd049fb:1`

ViSCitR: Visual Summarization and Comparison of Hotel Reviews, p. 8, Fig. 表 3, panel 兴趣地点

**Drawing source**  [ViSCitRGlyph.vue](../../../dataset/glyphs/vi-s-cit-r/ViSCitRGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "participant": "L1",
  "usage": 2
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py viscitr-usage --example public.png
python evaluation/evaluate.py viscitr-usage --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/viscitr-usage.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
