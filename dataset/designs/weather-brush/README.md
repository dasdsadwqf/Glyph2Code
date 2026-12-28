# weather-brush

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/weather-brush/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `weather-brush` · **Catalog anchor** `1d286c6228c9-p007-adaeae3e4e:1`

Attribute preserving dataset simplification, p. 7, Fig. 4

**Drawing source**  [WeatherBrushGlyph.vue](WeatherBrushGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    0.58,
    0.55,
    0.6,
    0.45
  ],
  "seed": 2081,
  "empty": false
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs weather-brush --example public.png
node evaluation/evaluate.mjs weather-brush --reference target.png --index 0
~~~
