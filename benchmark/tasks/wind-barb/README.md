# wind-barb

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `wind-barb` · **Anchor** `4af1c4d354fc-p019-efa9d5a0ac:1`

Glyphs for visualizing uncertainty in vector fields, p. 19, Fig. 17, panel 时高网格第 9 列，第 1 行

**Drawing source**  [WindBarbRecordGlyph.vue](../../../dataset/glyphs/wind-barb-record/WindBarbRecordGlyph.vue)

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py wind-barb --example public.png
python evaluation/evaluate.py wind-barb --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/wind-barb.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
