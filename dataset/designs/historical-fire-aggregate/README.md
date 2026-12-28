# historical-fire-aggregate

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `historical-fire-aggregate` · **Catalog anchor** `c182e476bb7e-p003-74c3e4b0f5:1`

An Interactive System for Exploring Historical Fire Data, p. 3, Fig. 2, panel A

**Drawing source**  [HistoricalFireGlyph.vue](../../glyphs/historical-fire/HistoricalFireGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "count": 207,
  "startYear": 2010,
  "endYear": 2017,
  "hasLargeFire": true
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py historical-fire-aggregate --example public.png
python evaluation/evaluate.py historical-fire-aggregate --reference target.png --index 0
~~~
