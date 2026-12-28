# aggre-set-relative

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `aggre-set-relative` · **Anchor** `1c5c5efea99e-p004-ce8f2eb401:1`

AggreSet: Rich and Scalable Set Exploration using Visualizations of Element Aggregations, p. 4, Fig. 5, panel 相对模式矩阵

**Drawing source**  [AggreSetGlyph.vue](../../../dataset/glyphs/aggre-set/AggreSetGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "intersection": 90,
  "selected": 20,
  "topSize": 491,
  "rightSize": 530
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py aggre-set-relative --example public.png
python evaluation/evaluate.py aggre-set-relative --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/aggre-set-relative.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
