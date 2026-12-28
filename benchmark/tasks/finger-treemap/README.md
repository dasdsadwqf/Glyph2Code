# finger-treemap

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `finger-treemap` · **Anchor** `50d1d9d2c766-p011-457493ba11:15`

Geometry-Driven Detection, Tracking and Visual Analysis of Viscous and Gravitational Fingers, p. 11, Fig. 10, panel 时间步 20

**Drawing source**  [FingerTreemapGlyph.vue](../../../dataset/glyphs/finger-treemap/FingerTreemapGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "area": 2070.0,
  "aspect": 0.62609,
  "weights": [
    0.3391304,
    0.0811594,
    0.1623188,
    0.4173913
  ],
  "selectedLeaves": []
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py finger-treemap --example public.png
python evaluation/evaluate.py finger-treemap --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/finger-treemap.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
