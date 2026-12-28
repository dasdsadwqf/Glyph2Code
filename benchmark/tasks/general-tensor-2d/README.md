# general-tensor-2d

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `general-tensor-2d` · **Anchor** `4b53d729ee41-p006-0e24d23d1a:17`

Glyphs for General Second-Order 2D and 3D Tensors, p. 6, Fig. 6, panel 左侧参数盘，样位 17

**Drawing source**  [GeneralTensor2dGlyph.vue](../../../dataset/glyphs/general-tensor2d/GeneralTensor2dGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "gamma": 0,
  "radial": 0.7,
  "orientation": 0
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py general-tensor-2d --example public.png
python evaluation/evaluate.py general-tensor-2d --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/general-tensor-2d.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
