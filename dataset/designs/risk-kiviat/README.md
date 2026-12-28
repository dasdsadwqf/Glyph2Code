# risk-kiviat

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/risk-kiviat/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `risk-kiviat` · **Catalog anchor** `5b8f2d0d2f9d-p002-31b03a120e:1`

Precision Risk Analysis of Cancer Therapy with Interactive Nomograms and Survival Plots, p. 2, Fig. 1

**Drawing source**  [RiskKiviatGlyph.vue](RiskKiviatGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    0.75,
    1.0,
    0.21202,
    0.26263,
    1.0,
    0.50947,
    0.99369,
    0.26263
  ],
  "legendPosition": 0.56
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs risk-kiviat --example public.png
node evaluation/evaluate.mjs risk-kiviat --reference target.png --index 0
~~~
