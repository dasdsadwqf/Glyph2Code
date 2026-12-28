# glyphboard-star

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `glyphboard-star` · **Anchor** `31a51f3fa56f-p002-bee001784c:5`

Glyphboard: Visual Exploration of High-Dimensional Data Combining Glyphs with Dimensionality Reduction, p. 2, Fig. 2

**Drawing source**  [ScopedGlyphboard.vue](../../../dataset/glyphs/glyphboard-flower/ScopedGlyphboard.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    null,
    0.7995579223157891,
    0.7692852958080986,
    0.9371037895488286,
    0
  ],
  "palette": "red"
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py glyphboard-star --example public.png
python evaluation/evaluate.py glyphboard-star --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/glyphboard-star.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
