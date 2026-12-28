# general-tensor-spd

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `general-tensor-spd` · **Anchor** `4b53d729ee41-p001-e6efd3b527:2`

Glyphs for General Second-Order 2D and 3D Tensors, p. 1, Fig. 1

**Drawing source**  [GeneralTensor3dGlyph.vue](../../../dataset/glyphs/general-tensor3d/GeneralTensor3dGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "eigenvalues": [
    1.0,
    0.9,
    0.4
  ],
  "yaw": 62.12661,
  "pitch": -13.12038,
  "roll": 53.10657,
  "sharpness": 3
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py general-tensor-spd --example public.png
python evaluation/evaluate.py general-tensor-spd --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/general-tensor-spd.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
