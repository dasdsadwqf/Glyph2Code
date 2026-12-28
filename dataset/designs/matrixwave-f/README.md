# matrixwave-f

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/matrixwave-f/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `matrixwave-f` · **Catalog anchor** `fb2d43b55d72-p004-a40ebdf3a6:18`

MatrixWave: Visual Comparison of Event Sequence Data, p. 4, Fig. 4, panel f

**Drawing source**  [MatrixwaveGlyph.vue](../_shared/matrixwave/MatrixwaveGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "average": 0.9985147233143223,
  "difference": 1
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs matrixwave-f --example public.png
node evaluation/evaluate.mjs matrixwave-f --reference target.png --index 0
~~~
