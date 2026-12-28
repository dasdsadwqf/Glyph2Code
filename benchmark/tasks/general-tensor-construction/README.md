# general-tensor-construction

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `general-tensor-construction` · **Anchor** `4b53d729ee41-p004-0de4ffc311:1`

Glyphs for General Second-Order 2D and 3D Tensors, p. 4, Fig. 2, panel a

**Drawing source**  [TensorConstructionGlyph.vue](../../../dataset/glyphs/tensor-construction/TensorConstructionGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "mode": "ellipse",
  "heading": 13.394687,
  "separation": 61.025522,
  "first": 1.0,
  "second": 0.754121
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py general-tensor-construction --example public.png
python evaluation/evaluate.py general-tensor-construction --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/general-tensor-construction.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
