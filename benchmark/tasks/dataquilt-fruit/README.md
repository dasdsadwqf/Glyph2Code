# dataquilt-fruit

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `dataquilt-fruit` · **Anchor** `bac1fe61d714-p008-cc865b9afd:1`

DataQuilt: Extracting Visual Elements from Images to Craft Pictorial Visualizations, p. 8, Fig. 10, panel left

**Drawing source**  [DataQuiltCategoryGlyph.vue](../../../dataset/glyphs/data-quilt-category/DataQuiltCategoryGlyph.vue)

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py dataquilt-fruit --example public.png
python evaluation/evaluate.py dataquilt-fruit --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/dataquilt-fruit.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
