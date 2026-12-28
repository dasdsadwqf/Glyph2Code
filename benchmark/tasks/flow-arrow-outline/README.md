# flow-arrow-outline

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `flow-arrow-outline` · **Anchor** `c9dc32cfb64b-p001-1e38e38aae:16`

Flow Radar Glyphs—Static Visualization of Unsteady Flow with Uncertainty, p. 1, Fig. 1, panel 右侧，第 1 幅第 1 行

**Drawing source**  [FlowArrowGlyph.vue](../../../dataset/glyphs/flow-arrow/FlowArrowGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "bearing": 91.0715,
  "magnitude": 23.2054
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py flow-arrow-outline --example public.png
python evaluation/evaluate.py flow-arrow-outline --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/flow-arrow-outline.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
