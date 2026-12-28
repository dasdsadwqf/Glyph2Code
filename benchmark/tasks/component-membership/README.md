# component-membership

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `component-membership` · **Anchor** `9a6ebccb3ce4-p002-bdc6e67809:1`

Pie Chart Glyph Visualization of Uncertain Connected Components, p. 2, Fig. 1, panel b

**Drawing source**  [ComponentPieGlyph.vue](../../../dataset/glyphs/component-pie/ComponentPieGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "slices": [
    {
      "weight": 5,
      "color": "#dcdcdc"
    },
    {
      "weight": 1,
      "color": "#53fa0d"
    }
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py component-membership --example public.png
python evaluation/evaluate.py component-membership --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/component-membership.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
