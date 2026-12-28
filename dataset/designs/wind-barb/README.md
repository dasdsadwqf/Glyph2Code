# wind-barb

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/wind-barb/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `wind-barb` · **Catalog anchor** `4af1c4d354fc-p019-efa9d5a0ac:1`

Glyphs for visualizing uncertainty in vector fields, p. 19, Fig. 17, panel 时高网格第 9 列，第 1 行

**Drawing source**  [WindBarbRecordGlyph.vue](WindBarbRecordGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs wind-barb --example public.png
node evaluation/evaluate.mjs wind-barb --reference target.png --index 0
~~~
