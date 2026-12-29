# forecast-feature

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/forecast-feature/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `forecast-feature` · **Catalog anchor** `1171e1069971-p006-6a461f6cb6:1`

Visual Interpretation of Recurrent Neural Network on Multi-dimensional Time-series Forecast, p. 6, Fig. 6, panel C

**Drawing source**  [ForecastFeatureGlyph.vue](ForecastFeatureGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "category": "pm10",
  "bearing": 315.0,
  "distanceFraction": 0.8
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs forecast-feature --example public.png
node evaluation/evaluate.mjs forecast-feature --reference target.png --index 0
~~~
