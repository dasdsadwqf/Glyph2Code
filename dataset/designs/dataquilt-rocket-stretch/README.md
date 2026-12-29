# dataquilt-rocket-stretch

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/dataquilt-rocket-stretch/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `dataquilt-rocket-stretch` · **Catalog anchor** `bac1fe61d714-p001-9eb0307711:1`

DataQuilt: Extracting Visual Elements from Images to Craft Pictorial Visualizations, p. 1, Fig. 1

**Drawing source**  [DataQuiltRocketGlyph.vue](../_shared/data-quilt-rocket/DataQuiltRocketGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "distanceAu": 0.39
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs dataquilt-rocket-stretch --example public.png
node evaluation/evaluate.mjs dataquilt-rocket-stretch --reference target.png --index 0
~~~
