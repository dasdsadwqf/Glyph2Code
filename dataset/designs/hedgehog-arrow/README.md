# hedgehog-arrow

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/hedgehog-arrow/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `hedgehog-arrow` · **Catalog anchor** `ba7a3abd9f91-p002-408b5dbfcc:1`

Vector Field Analysis and Visualization through Variational Clustering, p. 2, Fig. 2, panel a

**Drawing source**  [WindGlyph.vue](../_shared/wind/WindGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "bearing": 178.011,
  "magnitude": 45.4781
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs hedgehog-arrow --example public.png
node evaluation/evaluate.mjs hedgehog-arrow --reference target.png --index 0
~~~
