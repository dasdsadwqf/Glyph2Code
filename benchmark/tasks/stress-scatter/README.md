# stress-scatter

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `stress-scatter` · **Anchor** `902db045b9d2-p002-5ab30ee39b:4`

Glyph-Based Comparative Stress Tensor Visualization in Cerebral Aneurysms, p. 2, Fig. 1

**Drawing source**  [StressScatterGlyph.vue](../../../dataset/glyphs/stress-scatter/StressScatterGlyph.vue)

**Public record**  Open the full example field in [contract.json](contract.json). The record is too long to display here.

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py stress-scatter --example public.png
python evaluation/evaluate.py stress-scatter --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/stress-scatter.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
