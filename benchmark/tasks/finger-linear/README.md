# finger-linear

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `finger-linear` · **Anchor** `50d1d9d2c766-p007-459e6868f5:2`

Geometry-Driven Detection, Tracking and Visual Analysis of Viscous and Gravitational Fingers, p. 7, Fig. 5, panel h

**Drawing source**  [FingerLinearGlyph.vue](../../../dataset/glyphs/finger-linear/FingerLinearGlyph.vue)

**Public record**  Open the full example field in [contract.json](contract.json). The record is too long to display here.

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py finger-linear --example public.png
python evaluation/evaluate.py finger-linear --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/finger-linear.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
