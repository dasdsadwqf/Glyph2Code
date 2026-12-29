# tensor-base-plane

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/tensor-base-plane/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `tensor-base-plane` · **Catalog anchor** `4b53d729ee41-p001-e6efd3b527:3`

Glyphs for General Second-Order 2D and 3D Tensors, p. 1, Fig. 1

**Drawing source**  [TensorBasePlaneGlyph.vue](TensorBasePlaneGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs tensor-base-plane --example public.png
node evaluation/evaluate.mjs tensor-base-plane --reference target.png --index 0
~~~
