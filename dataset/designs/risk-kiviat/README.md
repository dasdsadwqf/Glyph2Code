# risk-kiviat

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `risk-kiviat` · **Catalog anchor** `5b8f2d0d2f9d-p002-31b03a120e:1`

Precision Risk Analysis of Cancer Therapy with Interactive Nomograms and Survival Plots, p. 2, Fig. 1

**Drawing source**  [RiskKiviatGlyph.vue](RiskKiviatGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs risk-kiviat --example public.png
node evaluation/evaluate.mjs risk-kiviat --reference target.png --index 0
~~~
