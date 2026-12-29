# hedgehog-arrow

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/hedgehog-arrow/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `hedgehog-arrow` · **Catalog anchor** `ba7a3abd9f91-p002-408b5dbfcc:1`

Vector Field Analysis and Visualization through Variational Clustering, p. 2, Fig. 2, panel a

**Drawing source**  [WindGlyph.vue](../_shared/wind/WindGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "bearing": 178.011,
  "magnitude": 45.4781
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs hedgehog-arrow --example public.png
node evaluation/evaluate.mjs hedgehog-arrow --reference target.png --index 0
~~~
