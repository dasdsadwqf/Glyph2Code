# metricsvis

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/metricsvis/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `metricsvis` · **Catalog anchor** `1393b13125c9-p006-9bcaaa4d4c:2`

MetricsVis: A Visual Analytics System for Evaluating Employee Performance in Public Safety Agencies, p. 6, Fig. 7

**Drawing source**  [MetricsVisGlyph.vue](MetricsVisGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "counts": [
    2553,
    138,
    70,
    19,
    8,
    21
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs metricsvis --example public.png
node evaluation/evaluate.mjs metricsvis --reference target.png --index 0
~~~
