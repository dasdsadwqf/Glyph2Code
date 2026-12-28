# matrixwave-d

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `matrixwave-d` · **Anchor** `fb2d43b55d72-p004-a40ebdf3a6:12`

MatrixWave: Visual Comparison of Event Sequence Data, p. 4, Fig. 4, panel d

**Drawing source**  [MatrixwaveGlyph.vue](../../../dataset/glyphs/matrixwave/MatrixwaveGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "first": 0.5658960839112599,
  "second": 0.09330383936564124
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py matrixwave-d --example public.png
python evaluation/evaluate.py matrixwave-d --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/matrixwave-d.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
