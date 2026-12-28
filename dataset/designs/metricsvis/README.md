# metricsvis

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/metricsvis/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `metricsvis` · **Catalog anchor** `1393b13125c9-p006-9bcaaa4d4c:2`

MetricsVis: A Visual Analytics System for Evaluating Employee Performance in Public Safety Agencies, p. 6, Fig. 7

**Drawing source**  [MetricsVisGlyph.vue](MetricsVisGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs metricsvis --example public.png
node evaluation/evaluate.mjs metricsvis --reference target.png --index 0
~~~
