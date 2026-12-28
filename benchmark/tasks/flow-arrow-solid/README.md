# flow-arrow-solid

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `flow-arrow-solid` · **Anchor** `c9dc32cfb64b-p002-8b6daa21e9:1`

Flow Radar Glyphs—Static Visualization of Unsteady Flow with Uncertainty, p. 2, Fig. 2, panel 左侧方向序列第 1 项

**Drawing source**  [FlowArrowGlyph.vue](../../../dataset/glyphs/flow-arrow/FlowArrowGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "bearing": 96.0518,
  "magnitude": 13.6387
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py flow-arrow-solid --example public.png
python evaluation/evaluate.py flow-arrow-solid --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/flow-arrow-solid.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
