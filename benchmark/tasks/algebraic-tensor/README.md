# algebraic-tensor

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `algebraic-tensor` · **Anchor** `a650bc9591f9-p005-d32d85628a:2`

An Algebraic Process for Visualization Design, p. 5, Fig. 4

**Drawing source**  [AlgebraicTensorGlyph.vue](../../../dataset/glyphs/algebraic-tensor/AlgebraicTensorGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "id": "new-spectral-record-2",
    "eigenvalues": [
      2,
      1,
      1
    ],
    "orientation": [
      0,
      0,
      0
    ]
  },
  "context": {
    "parameters": {
      "shape": "superquadric",
      "operation": "tensor-scale",
      "axisScale": [
        0.5,
        1,
        1
      ]
    }
  }
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py algebraic-tensor --example public.png
python evaluation/evaluate.py algebraic-tensor --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/algebraic-tensor.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
