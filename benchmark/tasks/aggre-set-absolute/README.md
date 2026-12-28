# aggre-set-absolute

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `aggre-set-absolute` · **Anchor** `1c5c5efea99e-p005-b6ad4c688f:1`

AggreSet: Rich and Scalable Set Exploration using Visualizations of Element Aggregations, p. 5, Fig. 6, panel left

**Drawing source**  [AggreSetGlyph.vue](../../../dataset/glyphs/aggre-set/AggreSetGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "intersection": 9,
  "selected": 0
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py aggre-set-absolute --example public.png
python evaluation/evaluate.py aggre-set-absolute --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/aggre-set-absolute.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
