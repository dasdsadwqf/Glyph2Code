# tender-orientation

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `tender-orientation` · **Anchor** `e23865f571da-p005-e7c2821397:1`

Glyph-Based Comparative Visualization for Diffusion Tensor Fields, p. 5, Fig. 7, panel 第 1 列

**Drawing source**  [TenderOrientationGlyph.vue](../../../dataset/glyphs/tender-orientation/TenderOrientationGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "firstFa": 0.7,
  "secondFa": 0.7,
  "rotation": 90
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py tender-orientation --example public.png
python evaluation/evaluate.py tender-orientation --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/tender-orientation.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
