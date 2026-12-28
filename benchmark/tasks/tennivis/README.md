# tennivis

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `tennivis` · **Anchor** `c91743beaac1-p006-d2e0187c45:1`

TenniVis: Visualization for Tennis Match Analysis, p. 6, Fig. 5

**Drawing source**  [TennisOutcomeGlyph.vue](../../../dataset/glyphs/tennis-outcome/TennisOutcomeGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "present": true,
  "pointWinner": 2,
  "outcome": "forced",
  "durationSeconds": 19,
  "serveAttempt": 2,
  "serveSide": "deuce"
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py tennivis --example public.png
python evaluation/evaluate.py tennivis --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/tennivis.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
