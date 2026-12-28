# material-dots

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `material-dots` · **Anchor** `f808b556a873-p004-25f07821d8:18`

Multi-Criteria Decision Analysis for Aiding Glyph Design, p. 4, Fig. 2

**Drawing source**  [MaterialGranularityGlyph.vue](../../../dataset/glyphs/material-granularity/MaterialGranularityGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "level": 4
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py material-dots --example public.png
python evaluation/evaluate.py material-dots --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/material-dots.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
