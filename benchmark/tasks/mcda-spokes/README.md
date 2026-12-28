# mcda-spokes

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `mcda-spokes` · **Anchor** `f808b556a873-p008-d57d28e73d:2`

Multi-Criteria Decision Analysis for Aiding Glyph Design, p. 8, Fig. 7, panel b

**Drawing source**  [McdaGlyph.vue](../../../dataset/glyphs/mcda/McdaGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    0.93122,
    0.60012,
    0.93355,
    0.2671,
    0.80017,
    0.46653,
    0.79952,
    0.1995,
    0.46623
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py mcda-spokes --example public.png
python evaluation/evaluate.py mcda-spokes --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/mcda-spokes.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
