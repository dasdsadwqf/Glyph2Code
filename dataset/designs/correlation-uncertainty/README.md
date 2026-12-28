# correlation-uncertainty

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/correlation-uncertainty/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `correlation-uncertainty` · **Catalog anchor** `54e295e6dfb6-p006-3d11af7e30:1`

Visual Analytics for Correlation-Based Comparison of Time Series Ensembles, p. 6, Fig. 4, panel 下网格第 1 行、第 1 列

**Drawing source**  [CorrelationGlyph.vue](CorrelationGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs correlation-uncertainty --example public.png
node evaluation/evaluate.mjs correlation-uncertainty --reference target.png --index 0
~~~
