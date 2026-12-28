# hifive-double-cone

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `hifive-double-cone` · **Anchor** `fc5b9a60abac-p001-10e97ffcc1:9`

HiFiVE: A Hilbert Space Embedding of Fiber Variability Estimates for Uncertainty Modeling and Visualization, p. 1, Fig. 1, panel c

**Drawing source**  [HiFiveGlyph.vue](../../../dataset/glyphs/hi-five/HiFiveGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "axisAngle": 89.149,
  "axisLength": 30.205,
  "axisWidth": 6.461,
  "colors": [
    "#1414b6",
    "#1515b8"
  ],
  "knee": 0.5039,
  "lobes": [
    {
      "angle": -69.04,
      "length": 9.721,
      "halfWidth": 28.59
    },
    {
      "angle": 66.99,
      "length": 9.406,
      "halfWidth": 28.65
    }
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py hifive-double-cone --example public.png
python evaluation/evaluate.py hifive-double-cone --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/hifive-double-cone.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
