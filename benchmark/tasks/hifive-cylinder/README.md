# hifive-cylinder

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `hifive-cylinder` · **Anchor** `fc5b9a60abac-p006-9b6b9e8829:2`

HiFiVE: A Hilbert Space Embedding of Fiber Variability Estimates for Uncertainty Modeling and Visualization, p. 6, Fig. 5, panel b

**Drawing source**  [HiFiveGlyph.vue](../../../dataset/glyphs/hi-five/HiFiveGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "axisAngle": -75.85,
  "axisLength": 22.928,
  "axisWidth": 0.605,
  "colors": [
    "#6b9e69",
    "#6ca16b"
  ],
  "lobes": [
    {
      "angle": 80.51,
      "length": 8.958,
      "halfWidth": 29.12
    },
    {
      "angle": -42.64,
      "length": 7.576,
      "halfWidth": 27.92
    }
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py hifive-cylinder --example public.png
python evaluation/evaluate.py hifive-cylinder --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/hifive-cylinder.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
