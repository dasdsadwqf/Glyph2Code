# historical-fire-aggregate

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `historical-fire-aggregate` · **Anchor** `c182e476bb7e-p003-74c3e4b0f5:1`

An Interactive System for Exploring Historical Fire Data, p. 3, Fig. 2, panel A

**Drawing source**  [HistoricalFireGlyph.vue](../../../dataset/glyphs/historical-fire/HistoricalFireGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "count": 207,
  "startYear": 2010,
  "endYear": 2017,
  "hasLargeFire": true
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py historical-fire-aggregate --example public.png
python evaluation/evaluate.py historical-fire-aggregate --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/historical-fire-aggregate.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
