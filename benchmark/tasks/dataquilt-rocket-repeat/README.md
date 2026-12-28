# dataquilt-rocket-repeat

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `dataquilt-rocket-repeat` · **Anchor** `bac1fe61d714-p006-1ec365a84b:6`

DataQuilt: Extracting Visual Elements from Images to Craft Pictorial Visualizations, p. 6, Fig. 9, panel 9(b)

**Drawing source**  [DataQuiltRocketGlyph.vue](../../../dataset/glyphs/data-quilt-rocket/DataQuiltRocketGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "distanceAu": 1
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py dataquilt-rocket-repeat --example public.png
python evaluation/evaluate.py dataquilt-rocket-repeat --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/dataquilt-rocket-repeat.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
