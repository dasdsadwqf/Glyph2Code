# dataquilt-rocket-stretch

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `dataquilt-rocket-stretch` · **Anchor** `bac1fe61d714-p001-9eb0307711:1`

DataQuilt: Extracting Visual Elements from Images to Craft Pictorial Visualizations, p. 1, Fig. 1

**Drawing source**  [DataQuiltRocketGlyph.vue](../../../dataset/glyphs/data-quilt-rocket/DataQuiltRocketGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "distanceAu": 0.39
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py dataquilt-rocket-stretch --example public.png
python evaluation/evaluate.py dataquilt-rocket-stretch --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/dataquilt-rocket-stretch.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
