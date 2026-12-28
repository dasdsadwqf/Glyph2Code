# distance-cartographic

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `distance-cartographic` · **Anchor** `8a7e9a7a8982-p007-b0702ce436:7`

Visual Encoding of Dissimilarity Data via Topology-Preserving Map Deformation, p. 7, Fig. 8, panel c

**Drawing source**  [DistanceAdjustmentGlyph.vue](../../../dataset/glyphs/distance-adjustment/DistanceAdjustmentGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "error": 0.86,
  "angle": 0
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py distance-cartographic --example public.png
python evaluation/evaluate.py distance-cartographic --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/distance-cartographic.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
