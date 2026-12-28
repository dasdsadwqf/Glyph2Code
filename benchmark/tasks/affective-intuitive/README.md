# affective-intuitive

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `affective-intuitive` · **Anchor** `775ea7330c3f-p003-31bfc23567:1`

Glyph-Based Visualization of Affective States, p. 3, Fig. 3

**Drawing source**  [AffectiveIntuitiveGlyph.vue](../../../dataset/glyphs/affective-intuitive/AffectiveIntuitiveGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "valence": 5,
  "arousal": 9
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py affective-intuitive --example public.png
python evaluation/evaluate.py affective-intuitive --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/affective-intuitive.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
