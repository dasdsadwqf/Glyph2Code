# matrixwave-c

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `matrixwave-c` · **Catalog anchor** `fb2d43b55d72-p004-a40ebdf3a6:7`

MatrixWave: Visual Comparison of Event Sequence Data, p. 4, Fig. 4, panel c

**Drawing source**  [MatrixwaveGlyph.vue](../../glyphs/matrixwave/MatrixwaveGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "average": 0.9994525011981649,
  "difference": 1
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py matrixwave-c --example public.png
python evaluation/evaluate.py matrixwave-c --reference target.png --index 0
~~~
