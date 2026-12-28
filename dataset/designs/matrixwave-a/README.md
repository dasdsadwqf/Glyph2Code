# matrixwave-a

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `matrixwave-a` · **Catalog anchor** `fb2d43b55d72-p004-a40ebdf3a6:1`

MatrixWave: Visual Comparison of Event Sequence Data, p. 4, Fig. 4, panel a

**Drawing source**  [MatrixwaveGlyph.vue](../../glyphs/matrixwave/MatrixwaveGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "first": 0.9984382143090387,
  "second": 0.5335505853252351
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py matrixwave-a --example public.png
python evaluation/evaluate.py matrixwave-a --reference target.png --index 0
~~~
