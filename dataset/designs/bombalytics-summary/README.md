# bombalytics-summary

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/bombalytics-summary/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `bombalytics-summary` · **Catalog anchor** `5eada4515026-p005-cc8d8844db:1`

Bombalytics: Visualization of Competition and Collaboration Strategies of Players in a Bomb Laying Game, p. 5, Fig. 3

**Drawing source**  [RegisteredBombalyticsSummary.vue](RegisteredBombalyticsSummary.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "countA": 20,
  "countB": 8,
  "topTeam": "A",
  "winner": "A",
  "durationStates": 85
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs bombalytics-summary --example public.png
node evaluation/evaluate.mjs bombalytics-summary --reference target.png --index 0
~~~
