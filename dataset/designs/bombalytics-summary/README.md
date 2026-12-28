# bombalytics-summary

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `bombalytics-summary` · **Catalog anchor** `5eada4515026-p005-cc8d8844db:1`

Bombalytics: Visualization of Competition and Collaboration Strategies of Players in a Bomb Laying Game, p. 5, Fig. 3

**Drawing source**  [RegisteredBombalyticsSummary.vue](../../glyphs/bombalytics-summary/RegisteredBombalyticsSummary.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "countA": 20,
  "countB": 8,
  "topTeam": "A",
  "winner": "A",
  "durationStates": 85
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py bombalytics-summary --example public.png
python evaluation/evaluate.py bombalytics-summary --reference target.png --index 0
~~~
