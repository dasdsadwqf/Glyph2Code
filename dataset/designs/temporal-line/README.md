# temporal-line

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/temporal-line/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `temporal-line` · **Catalog anchor** `fb7d2d132085-p003-015c67a2f5:2`

Evaluation of alternative glyph designs for time series data in a small multiple setting, p. 3, Fig. table 1, panel Line Glyph row

**Drawing source**  [TemporalGlyph.vue](../_shared/temporal/TemporalGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "samples": [
    {
      "time": 0,
      "value": 2
    },
    {
      "time": 0.2,
      "value": 16
    },
    {
      "time": 0.5,
      "value": -5
    },
    {
      "time": 0.68,
      "value": 24
    },
    {
      "time": 1,
      "value": 12
    }
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs temporal-line --example public.png
node evaluation/evaluate.mjs temporal-line --reference target.png --index 0
~~~
