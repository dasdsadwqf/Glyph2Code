# dataquilt-gas

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `dataquilt-gas` · **Anchor** `bac1fe61d714-p006-8b18c4b159:1`

DataQuilt: Extracting Visual Elements from Images to Craft Pictorial Visualizations, p. 6, Fig. 7

**Drawing source**  [DataQuiltCategoryGlyph.vue](../../../dataset/glyphs/data-quilt-category/DataQuiltCategoryGlyph.vue)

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py dataquilt-gas --example public.png
python evaluation/evaluate.py dataquilt-gas --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/dataquilt-gas.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
