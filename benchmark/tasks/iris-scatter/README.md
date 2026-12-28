# iris-scatter

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `iris-scatter` · **Anchor** `473f8480a4d7-p003-d25fe3ad81:1`

Interactive visual analysis and exploration of injection systems simulations, p. 3, Fig. 5

**Drawing source**  [IrisScatterGlyph.vue](../../../dataset/glyphs/iris-scatter/IrisScatterGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "count": 1,
  "highlighted": true
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py iris-scatter --example public.png
python evaluation/evaluate.py iris-scatter --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/iris-scatter.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
