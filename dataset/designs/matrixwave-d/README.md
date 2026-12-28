# matrixwave-d

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `matrixwave-d` · **Catalog anchor** `fb2d43b55d72-p004-a40ebdf3a6:12`

MatrixWave: Visual Comparison of Event Sequence Data, p. 4, Fig. 4, panel d

**Drawing source**  [MatrixwaveGlyph.vue](../../glyphs/matrixwave/MatrixwaveGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "first": 0.5658960839112599,
  "second": 0.09330383936564124
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py matrixwave-d --example public.png
python evaluation/evaluate.py matrixwave-d --reference target.png --index 0
~~~
