# matrixwave-a

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `matrixwave-a` · **Anchor** `fb2d43b55d72-p004-a40ebdf3a6:1`

MatrixWave: Visual Comparison of Event Sequence Data, p. 4, Fig. 4, panel a

**Drawing source**  [MatrixwaveGlyph.vue](../../../dataset/glyphs/matrixwave/MatrixwaveGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "first": 0.9984382143090387,
  "second": 0.5335505853252351
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py matrixwave-a --example public.png
python evaluation/evaluate.py matrixwave-a --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/matrixwave-a.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
