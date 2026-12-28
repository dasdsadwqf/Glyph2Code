# strain-tensor

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `strain-tensor` · **Anchor** `17ab098ab020-p004-a2fdb0b6b8:2`

Tensor field visualisation using adaptive filtering of noise fields combined with glyph rendering, p. 4, Fig. 5

**Drawing source**  [StrainTensorGlyph.vue](../../../dataset/glyphs/strain-tensor/StrainTensorGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "display": {
    "axes": [
      [
        0.0,
        11.79710910496631
      ],
      [
        101.77223072394969,
        -160.63032546322924
      ],
      [
        19.097035823387017,
        8.572871453760454
      ]
    ],
    "signs": [
      -1,
      1,
      -1
    ]
  }
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py strain-tensor --example public.png
python evaluation/evaluate.py strain-tensor --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/strain-tensor.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
