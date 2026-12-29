# dataquilt-gas

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/dataquilt-gas/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `dataquilt-gas` · **Catalog anchor** `bac1fe61d714-p006-8b18c4b159:1`

DataQuilt: Extracting Visual Elements from Images to Craft Pictorial Visualizations, p. 6, Fig. 7

**Drawing source**  [DataQuiltCategoryGlyph.vue](../_shared/data-quilt-category/DataQuiltCategoryGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "category": "hydrogen",
  "bounds": [
    5.0,
    5.529411764705882,
    10.0,
    8.941176470588236
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs dataquilt-gas --example public.png
node evaluation/evaluate.mjs dataquilt-gas --reference target.png --index 0
~~~
