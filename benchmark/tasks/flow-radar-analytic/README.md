# flow-radar-analytic

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `flow-radar-analytic` · **Anchor** `c9dc32cfb64b-p002-e85d31d334:2`

Flow Radar Glyphs—Static Visualization of Unsteady Flow with Uncertainty, p. 2, Fig. 3, panel b，第 1 行第 1 列

**Drawing source**  [FlowRadarGlyph.vue](../../../dataset/glyphs/flow-radar/FlowRadarGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "spatialX": 0.1,
  "exponent": 3.0
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py flow-radar-analytic --example public.png
python evaluation/evaluate.py flow-radar-analytic --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/flow-radar-analytic.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
