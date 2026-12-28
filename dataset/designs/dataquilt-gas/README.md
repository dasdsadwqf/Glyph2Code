# dataquilt-gas

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `dataquilt-gas` · **Catalog anchor** `bac1fe61d714-p006-8b18c4b159:1`

DataQuilt: Extracting Visual Elements from Images to Craft Pictorial Visualizations, p. 6, Fig. 7

**Drawing source**  [DataQuiltCategoryGlyph.vue](../_shared/data-quilt-category/DataQuiltCategoryGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs dataquilt-gas --example public.png
node evaluation/evaluate.mjs dataquilt-gas --reference target.png --index 0
~~~
