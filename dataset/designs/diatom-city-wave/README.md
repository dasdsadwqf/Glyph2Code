# diatom-city-wave

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/diatom-city-wave/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `diatom-city-wave` · **Catalog anchor** `d1a0672e7e14-p001-af3ce17e64:3`

Generative Design Inspiration for Glyphs with Diatoms, p. 1, Fig. 1

**Drawing source**  [DiatomCityWaveReference.js](DiatomCityWaveReference.js)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "region": "northeast",
  "area": 1213,
  "population": 8537673,
  "bike": 65,
  "transit": 85,
  "walk": 89
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs diatom-city-wave --example public.png
node evaluation/evaluate.mjs diatom-city-wave --reference target.png --index 0
~~~
