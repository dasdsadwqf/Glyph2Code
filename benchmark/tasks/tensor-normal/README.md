# tensor-normal

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `tensor-normal` · **Anchor** `e1c529990aab-p001-b4ee977676:1`

Visualizing Tensor Normal Distributions at Multiple Levels of Detail, p. 1, Fig. 1

**Drawing source**  [TensorNormalGlyph.vue](../../../dataset/glyphs/tensor-normal/TensorNormalGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "axes": [
    1,
    0.9006964552581632,
    0.6
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py tensor-normal --example public.png
python evaluation/evaluate.py tensor-normal --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/tensor-normal.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
