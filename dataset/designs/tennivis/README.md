# tennivis

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/tennivis/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `tennivis` · **Catalog anchor** `c91743beaac1-p006-d2e0187c45:1`

TenniVis: Visualization for Tennis Match Analysis, p. 6, Fig. 5

**Drawing source**  [TennisOutcomeGlyph.vue](TennisOutcomeGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs tennivis --example public.png
node evaluation/evaluate.mjs tennivis --reference target.png --index 0
~~~
