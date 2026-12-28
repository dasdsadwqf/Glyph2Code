# spatial-frequency

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `spatial-frequency` · **Anchor** `32b273b95656-p004-dcd37afe33:1`

Set Size Matters: Capacity-Limited Perception of Grouped Spatial-Frequency Glyphs, p. 4, Fig. 2

**Drawing source**  [SpatialFrequencyGlyph.vue](../../../dataset/glyphs/spatial-frequency/SpatialFrequencyGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "level": 0
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py spatial-frequency --example public.png
python evaluation/evaluate.py spatial-frequency --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/spatial-frequency.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
