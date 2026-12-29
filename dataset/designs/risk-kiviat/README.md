# risk-kiviat

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/risk-kiviat/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `risk-kiviat` · **Catalog anchor** `5b8f2d0d2f9d-p002-31b03a120e:1`

Precision Risk Analysis of Cancer Therapy with Interactive Nomograms and Survival Plots, p. 2, Fig. 1

**Drawing source**  [RiskKiviatGlyph.vue](RiskKiviatGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs risk-kiviat --example public.png
node evaluation/evaluate.mjs risk-kiviat --reference target.png --index 0
~~~
