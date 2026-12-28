# matrixwave-e

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/matrixwave-e/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `matrixwave-e` · **Catalog anchor** `fb2d43b55d72-p004-a40ebdf3a6:15`

MatrixWave: Visual Comparison of Event Sequence Data, p. 4, Fig. 4, panel e

**Drawing source**  [MatrixwaveGlyph.vue](../_shared/matrixwave/MatrixwaveGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "first": 0.5658960839112599,
  "second": 0.09330383936564124
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs matrixwave-e --example public.png
node evaluation/evaluate.mjs matrixwave-e --reference target.png --index 0
~~~
