# hifive-density

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `hifive-density` · **Anchor** `fc5b9a60abac-p001-10e97ffcc1:1`

HiFiVE: A Hilbert Space Embedding of Fiber Variability Estimates for Uncertainty Modeling and Visualization, p. 1, Fig. 1, panel a

**Drawing source**  [HiFiveGlyph.vue](../../../dataset/glyphs/hi-five/HiFiveGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "axisAngle": 89.152,
  "axisLength": 19.513,
  "axisWidth": 1.554,
  "colors": [
    "#161caf",
    "#161eae"
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py hifive-density --example public.png
python evaluation/evaluate.py hifive-density --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/hifive-density.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
