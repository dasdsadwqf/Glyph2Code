# mcda-attention-arc

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `mcda-attention-arc` · **Anchor** `f808b556a873-p008-08fd058771:3`

Multi-Criteria Decision Analysis for Aiding Glyph Design, p. 8, Fig. 6, panel b

**Drawing source**  [McdaGlyph.vue](../../../dataset/glyphs/mcda/McdaGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    0.4065,
    0.60128
  ],
  "arc": 293.486,
  "dotArc": 123.365,
  "marker": 0.10637,
  "field": "#c3d69b"
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py mcda-attention-arc --example public.png
python evaluation/evaluate.py mcda-attention-arc --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/mcda-attention-arc.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
