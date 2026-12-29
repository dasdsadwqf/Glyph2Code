# correlation-uncertainty

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/correlation-uncertainty/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `correlation-uncertainty` · **Catalog anchor** `54e295e6dfb6-p006-3d11af7e30:1`

Visual Analytics for Correlation-Based Comparison of Time Series Ensembles, p. 6, Fig. 4, panel lower grid row 1, column 1

**Drawing source**  [CorrelationGlyph.vue](CorrelationGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "correlation": 0.19803,
  "uncertainty": [
    0.1,
    0.18,
    0.18
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs correlation-uncertainty --example public.png
node evaluation/evaluate.mjs correlation-uncertainty --reference target.png --index 0
~~~
