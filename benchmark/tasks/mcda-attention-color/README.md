# mcda-attention-color

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `mcda-attention-color` · **Anchor** `f808b556a873-p008-08fd058771:1`

Multi-Criteria Decision Analysis for Aiding Glyph Design, p. 8, Fig. 6, panel a

**Drawing source**  [McdaGlyph.vue](../../../dataset/glyphs/mcda/McdaGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    0.62425,
    0.37032,
    0.87289,
    0.49728
  ],
  "colors": [
    "#ff0000",
    "#ff0000",
    "#0000ff",
    "#92d050"
  ],
  "directions": [
    90,
    -90,
    0,
    0
  ],
  "solidRing": true
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py mcda-attention-color --example public.png
python evaluation/evaluate.py mcda-attention-color --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/mcda-attention-color.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
