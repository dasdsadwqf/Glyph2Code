# gnnlens-node

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/gnnlens-node/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `gnnlens-node` · **Catalog anchor** `518d85edc0dd-p017-4846a48036:1`

<i>GNNLens</i>                     : A Visual Analytics Approach for Prediction Error Diagnosis of Graph Neural Networks, p. 17, Fig. 11

**Drawing source**  [GnnLensGlyph.vue](GnnLensGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "groundTruth": "Neural_Networks",
  "predictions": [
    {
      "model": "GAT",
      "label": "Probabilistic_Methods"
    },
    {
      "model": "MLP",
      "label": "Probabilistic_Methods"
    }
  ],
  "selected": true
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs gnnlens-node --example public.png
node evaluation/evaluate.mjs gnnlens-node --reference target.png --index 0
~~~
