# dataquilt-coffee

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

This example uses source artwork. [Restore it locally](../../../PROTOCOL.md#local-artwork) with your own document.

**Design** `dataquilt-coffee` · **Anchor** `bac1fe61d714-p001-9eb0307711:9`

DataQuilt: Extracting Visual Elements from Images to Craft Pictorial Visualizations, p. 1, Fig. 1

**Drawing source**  [DataQuiltCoffeeGlyph.vue](../../../dataset/glyphs/data-quilt-coffee/DataQuiltCoffeeGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "category": "leaf",
  "relativeDiameter": 0.96353,
  "handleDegrees": 8.0
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py dataquilt-coffee --papers /path/to/private-copies --example public.png
python evaluation/evaluate.py dataquilt-coffee --papers /path/to/private-copies --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/dataquilt-coffee.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
