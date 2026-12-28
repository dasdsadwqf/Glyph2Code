# aortic-vortex

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `aortic-vortex` · **Anchor** `2fa186a6adc5-p006-f37a75d28f:2`

A Survey of Flattening-Based Medical Visualization Techniques, p. 6, Fig. 6, panel 6(b)

**Drawing source**  [AorticVortexGlyph.vue](../../../dataset/glyphs/aortic-vortex/AorticVortexGlyph.vue)

**Public record**  Open the full example field in [contract.json](contract.json). The record is too long to display here.

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py aortic-vortex --example public.png
python evaluation/evaluate.py aortic-vortex --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/aortic-vortex.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
