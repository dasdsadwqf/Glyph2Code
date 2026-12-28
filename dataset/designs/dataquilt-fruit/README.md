# dataquilt-fruit

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `dataquilt-fruit` · **Catalog anchor** `bac1fe61d714-p008-cc865b9afd:1`

DataQuilt: Extracting Visual Elements from Images to Craft Pictorial Visualizations, p. 8, Fig. 10, panel left

**Drawing source**  [DataQuiltCategoryGlyph.vue](../../glyphs/data-quilt-category/DataQuiltCategoryGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py dataquilt-fruit --example public.png
python evaluation/evaluate.py dataquilt-fruit --reference target.png --index 0
~~~
