# gnnlens-node

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `gnnlens-node` · **Anchor** `518d85edc0dd-p017-4846a48036:1`

<i>GNNLens</i>                     : A Visual Analytics Approach for Prediction Error Diagnosis of Graph Neural Networks, p. 17, Fig. 11

**Drawing source**  [GnnLensGlyph.vue](../../../dataset/glyphs/gnn-lens/GnnLensGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py gnnlens-node --example public.png
python evaluation/evaluate.py gnnlens-node --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/gnnlens-node.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
