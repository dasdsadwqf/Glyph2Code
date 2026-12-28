# tensor-base-plane

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `tensor-base-plane` · **Anchor** `4b53d729ee41-p001-e6efd3b527:3`

Glyphs for General Second-Order 2D and 3D Tensors, p. 1, Fig. 1

**Drawing source**  [TensorBasePlaneGlyph.vue](../../../dataset/glyphs/tensor-base-plane/TensorBasePlaneGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "tensor": {
    "tensorId": "DISPLAY-ESTIMATE-1",
    "baseMatrix": [
      [
        6.123233995736766e-17,
        1
      ],
      [
        -1,
        6.123233995736766e-17
      ]
    ],
    "planeFrame": [
      [
        1,
        0,
        0
      ],
      [
        0,
        1,
        0
      ]
    ],
    "axialDirection": [
      0,
      0.12575140068573346,
      0.9920617849839677
    ],
    "axialValue": 1.0034022034687402
  }
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py tensor-base-plane --example public.png
python evaluation/evaluate.py tensor-base-plane --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/tensor-base-plane.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
