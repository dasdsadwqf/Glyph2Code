# matrixwave-g

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `matrixwave-g` · **Catalog anchor** `fb2d43b55d72-p004-a40ebdf3a6:23`

MatrixWave: Visual Comparison of Event Sequence Data, p. 4, Fig. 4, panel g

**Drawing source**  [MatrixwaveGlyph.vue](../_shared/matrixwave/MatrixwaveGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "average": 0.3521476984024048,
  "difference": 1
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs matrixwave-g --example public.png
node evaluation/evaluate.mjs matrixwave-g --reference target.png --index 0
~~~
