# forecast-feature

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/forecast-feature/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `forecast-feature` · **Catalog anchor** `1171e1069971-p006-6a461f6cb6:1`

Visual Interpretation of Recurrent Neural Network on Multi-dimensional Time-series Forecast, p. 6, Fig. 6, panel C

**Drawing source**  [ForecastFeatureGlyph.vue](ForecastFeatureGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "category": "pm10",
  "bearing": 315.0,
  "distanceFraction": 0.8
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs forecast-feature --example public.png
node evaluation/evaluate.mjs forecast-feature --reference target.png --index 0
~~~
