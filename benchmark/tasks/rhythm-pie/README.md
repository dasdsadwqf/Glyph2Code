# rhythm-pie

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `rhythm-pie` · **Anchor** `d29387e09875-p005-bd9cb9360b:4`

MAICO: A Visualization Design Study on AI-Assisted Music Composition, p. 5, Fig. 3

**Drawing source**  [RhythmPieGlyph.vue](../../../dataset/glyphs/rhythm-pie/RhythmPieGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "quarterCount": 18,
  "halfCount": 6,
  "totalSteps": 128
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py rhythm-pie --example public.png
python evaluation/evaluate.py rhythm-pie --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/rhythm-pie.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
