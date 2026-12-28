# general-tensor-spd

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/general-tensor-spd/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `general-tensor-spd` · **Catalog anchor** `4b53d729ee41-p001-e6efd3b527:2`

Glyphs for General Second-Order 2D and 3D Tensors, p. 1, Fig. 1

**Drawing source**  [GeneralTensor3dGlyph.vue](GeneralTensor3dGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs general-tensor-spd --example public.png
node evaluation/evaluate.mjs general-tensor-spd --reference target.png --index 0
~~~
