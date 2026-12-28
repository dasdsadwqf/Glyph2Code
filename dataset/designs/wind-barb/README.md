# wind-barb

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `wind-barb` · **Catalog anchor** `4af1c4d354fc-p019-efa9d5a0ac:1`

Glyphs for visualizing uncertainty in vector fields, p. 19, Fig. 17, panel 时高网格第 9 列，第 1 行

**Drawing source**  [WindBarbRecordGlyph.vue](../../glyphs/wind-barb-record/WindBarbRecordGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "id": "wind",
    "speedKnots": 15,
    "fromBearingDegrees": 315
  },
  "context": {}
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py wind-barb --example public.png
python evaluation/evaluate.py wind-barb --reference target.png --index 0
~~~
