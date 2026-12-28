# flow-radar-measured

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `flow-radar-measured` · **Anchor** `c9dc32cfb64b-p001-1e38e38aae:1`

Flow Radar Glyphs—Static Visualization of Unsteady Flow with Uncertainty, p. 1, Fig. 1, panel 左侧雷达图第 1 行第 1 列

**Drawing source**  [FlowRadarGlyph.vue](../../../dataset/glyphs/flow-radar/FlowRadarGlyph.vue)

**Public record**  Open the full example field in [contract.json](contract.json). The record is too long to display here.

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py flow-radar-measured --example public.png
python evaluation/evaluate.py flow-radar-measured --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/flow-radar-measured.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
