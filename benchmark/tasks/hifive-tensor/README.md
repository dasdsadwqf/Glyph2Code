# hifive-tensor

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `hifive-tensor` · **Anchor** `fc5b9a60abac-p005-de589c37ed:1`

HiFiVE: A Hilbert Space Embedding of Fiber Variability Estimates for Uncertainty Modeling and Visualization, p. 5, Fig. 2, panel a

**Drawing source**  [HiFiveGlyph.vue](../../../dataset/glyphs/hi-five/HiFiveGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "axisAngle": -78.805,
  "axisLength": 12.005,
  "axisWidth": 10.555,
  "colors": [
    "#9f97a0",
    "#9e969f"
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py hifive-tensor --example public.png
python evaluation/evaluate.py hifive-tensor --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/hifive-tensor.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
