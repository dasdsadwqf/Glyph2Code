# matrixwave-b

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `matrixwave-b` · **Catalog anchor** `fb2d43b55d72-p004-a40ebdf3a6:4`

MatrixWave: Visual Comparison of Event Sequence Data, p. 4, Fig. 4, panel b

**Drawing source**  [MatrixwaveGlyph.vue](../../glyphs/matrixwave/MatrixwaveGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "first": 0.999557159309162,
  "second": 0.534124778792606
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py matrixwave-b --example public.png
python evaluation/evaluate.py matrixwave-b --reference target.png --index 0
~~~
