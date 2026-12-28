# moment-tailing

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `moment-tailing` · **Anchor** `32e928484015-p004-f2f047574f:7`

Visualizing Summary Statistics and Uncertainty, p. 4, Fig. 5, panel c

**Drawing source**  [MomentSummaryGlyph.vue](../../../dataset/glyphs/moment-summary/MomentSummaryGlyph.vue)

**Public record**  Open the full example field in [contract.json](contract.json). The record is too long to display here.

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py moment-tailing --example public.png
python evaluation/evaluate.py moment-tailing --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/moment-tailing.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
