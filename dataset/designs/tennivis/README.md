# tennivis

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `tennivis` · **Catalog anchor** `c91743beaac1-p006-d2e0187c45:1`

TenniVis: Visualization for Tennis Match Analysis, p. 6, Fig. 5

**Drawing source**  [TennisOutcomeGlyph.vue](TennisOutcomeGlyph.vue)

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs tennivis --example public.png
node evaluation/evaluate.mjs tennivis --reference target.png --index 0
~~~
