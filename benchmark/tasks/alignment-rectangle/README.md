# alignment-rectangle

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `alignment-rectangle` · **Anchor** `9ae785ea6148-p002-a6f35e4979:11`

A Topologically-Informed Hyperstreamline Seeding Method for Alignment Tensor Fields, p. 2, Fig. 1, panel 1(b), existing component 99

**Drawing source**  [AlignmentProjectedPrismGlyph.vue](../../../dataset/glyphs/alignment-projected-prism/AlignmentProjectedPrismGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "bearing": 45.0,
  "length": 27.87,
  "width": 13.73,
  "color": "#00feea"
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py alignment-rectangle --example public.png
python evaluation/evaluate.py alignment-rectangle --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/alignment-rectangle.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
