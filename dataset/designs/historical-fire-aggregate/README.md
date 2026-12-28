# historical-fire-aggregate

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/historical-fire-aggregate/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `historical-fire-aggregate` · **Catalog anchor** `c182e476bb7e-p003-74c3e4b0f5:1`

An Interactive System for Exploring Historical Fire Data, p. 3, Fig. 2, panel A

**Drawing source**  [HistoricalFireGlyph.vue](../_shared/historical-fire/HistoricalFireGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "count": 207,
  "startYear": 2010,
  "endYear": 2017,
  "hasLargeFire": true
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs historical-fire-aggregate --example public.png
node evaluation/evaluate.mjs historical-fire-aggregate --reference target.png --index 0
~~~
