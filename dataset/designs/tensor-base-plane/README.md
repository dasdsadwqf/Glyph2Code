# tensor-base-plane

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/tensor-base-plane/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `tensor-base-plane` · **Catalog anchor** `4b53d729ee41-p001-e6efd3b527:3`

Glyphs for General Second-Order 2D and 3D Tensors, p. 1, Fig. 1

**Drawing source**  [TensorBasePlaneGlyph.vue](TensorBasePlaneGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs tensor-base-plane --example public.png
node evaluation/evaluate.mjs tensor-base-plane --reference target.png --index 0
~~~
