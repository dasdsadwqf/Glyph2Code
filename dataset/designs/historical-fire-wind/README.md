# historical-fire-wind

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/historical-fire-wind/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `historical-fire-wind` · **Catalog anchor** `c182e476bb7e-p004-a1a9cd93d6:1`

An Interactive System for Exploring Historical Fire Data, p. 4, Fig. 4

**Drawing source**  [HistoricalFireGlyph.vue](../_shared/historical-fire/HistoricalFireGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "bearing": 175.0,
  "length": 28.5
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs historical-fire-wind --example public.png
node evaluation/evaluate.mjs historical-fire-wind --reference target.png --index 0
~~~
