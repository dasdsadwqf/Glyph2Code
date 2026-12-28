# mcda-bars

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `mcda-bars` · **Anchor** `f808b556a873-p008-d57d28e73d:1`

Multi-Criteria Decision Analysis for Aiding Glyph Design, p. 8, Fig. 7, panel a

**Drawing source**  [McdaGlyph.vue](../../../dataset/glyphs/mcda/McdaGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    0.44969,
    0.82426,
    0.32484,
    0.19998,
    0.6994,
    0.84965,
    0.39996,
    0.95017,
    0.75019,
    0.27511
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py mcda-bars --example public.png
python evaluation/evaluate.py mcda-bars --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/mcda-bars.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
