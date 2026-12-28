# hifive-confidence

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `hifive-confidence` · **Anchor** `fc5b9a60abac-p001-10e97ffcc1:5`

HiFiVE: A Hilbert Space Embedding of Fiber Variability Estimates for Uncertainty Modeling and Visualization, p. 1, Fig. 1, panel b

**Drawing source**  [HiFiveGlyph.vue](../../../dataset/glyphs/hi-five/HiFiveGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "axisAngle": 89.163,
  "axisLength": 29.044,
  "axisWidth": 9.976,
  "colors": [
    "#1b1bc4",
    "#1313b2"
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py hifive-confidence --example public.png
python evaluation/evaluate.py hifive-confidence --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/hifive-confidence.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
