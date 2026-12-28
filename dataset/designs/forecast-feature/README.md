# forecast-feature

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `forecast-feature` · **Catalog anchor** `1171e1069971-p006-6a461f6cb6:1`

Visual Interpretation of Recurrent Neural Network on Multi-dimensional Time-series Forecast, p. 6, Fig. 6, panel C

**Drawing source**  [ForecastFeatureGlyph.vue](../../glyphs/forecast-feature/ForecastFeatureGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "category": "pm10",
  "bearing": 315.0,
  "distanceFraction": 0.8
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py forecast-feature --example public.png
python evaluation/evaluate.py forecast-feature --reference target.png --index 0
~~~
