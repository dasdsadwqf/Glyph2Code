# dataquilt-fruit

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/dataquilt-fruit/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `dataquilt-fruit` · **Catalog anchor** `bac1fe61d714-p008-cc865b9afd:1`

DataQuilt: Extracting Visual Elements from Images to Craft Pictorial Visualizations, p. 8, Fig. 10, panel left

**Drawing source**  [DataQuiltCategoryGlyph.vue](../_shared/data-quilt-category/DataQuiltCategoryGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "category": "apple",
  "bounds": [
    5.89041095890411,
    5.0,
    8.21917808219178,
    10.0
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs dataquilt-fruit --example public.png
node evaluation/evaluate.mjs dataquilt-fruit --reference target.png --index 0
~~~
