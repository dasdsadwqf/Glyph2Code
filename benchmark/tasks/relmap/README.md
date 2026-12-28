# relmap

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `relmap` · **Anchor** `06a6674c219e-p006-6821b50ce1:1`

RelMap: Reliable Spatiotemporal Sensor Data Visualization via Imputative Spatial Interpolation, p. 6, Fig. 8

**Drawing source**  [RelMapGlyph.vue](../../../dataset/glyphs/rel-map/RelMapGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "mean": 0.43647947,
  "lower": 0.38266821,
  "upper": 0.49575397,
  "width": 0.80334875
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py relmap --example public.png
python evaluation/evaluate.py relmap --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/relmap.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
