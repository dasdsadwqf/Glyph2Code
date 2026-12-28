# uncertain-tensor

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `uncertain-tensor` · **Anchor** `390e08a0905a-p007-61a75dbfa6:1`

Towards Glyphs for Uncertain Symmetric Second-Order Tensors, p. 7, Fig. 6

**Drawing source**  [UncertainTensorGlyph.vue](../../../dataset/glyphs/uncertain-tensor/UncertainTensorGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "axes": [
    1,
    0.8,
    0.5
  ],
  "zVariance": 0.2
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py uncertain-tensor --example public.png
python evaluation/evaluate.py uncertain-tensor --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/uncertain-tensor.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
