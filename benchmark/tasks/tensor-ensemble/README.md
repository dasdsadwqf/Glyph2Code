# tensor-ensemble

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `tensor-ensemble` · **Anchor** `f3e1890d37a9-p004-85c250381f:1`

Overview + Detail Visualization for Ensembles of Diffusion Tensors, p. 4, Fig. 4, panel a

**Drawing source**  [TensorEnsembleGlyph.vue](../../../dataset/glyphs/tensor-ensemble/TensorEnsembleGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "tensors": [
    [
      0.424952270662415,
      0.424952270662415,
      0.15009545867517007,
      -0.27485681198724493,
      0.0,
      0.0
    ],
    [
      0.424952270662415,
      0.424952270662415,
      0.15009545867517007,
      0.27485681198724493,
      0.0,
      0.0
    ]
  ],
  "variationThreshold": null
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py tensor-ensemble --example public.png
python evaluation/evaluate.py tensor-ensemble --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/tensor-ensemble.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
