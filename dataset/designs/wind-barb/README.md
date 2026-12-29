# wind-barb

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/wind-barb/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `wind-barb` · **Catalog anchor** `4af1c4d354fc-p019-efa9d5a0ac:1`

Glyphs for visualizing uncertainty in vector fields, p. 19, Fig. 17, panel time-height grid column 9, row 1

**Drawing source**  [WindBarbRecordGlyph.vue](WindBarbRecordGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs wind-barb --example public.png
node evaluation/evaluate.mjs wind-barb --reference target.png --index 0
~~~
