# general-tensor-2d

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/general-tensor-2d/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `general-tensor-2d` · **Catalog anchor** `4b53d729ee41-p006-0e24d23d1a:17`

Glyphs for General Second-Order 2D and 3D Tensors, p. 6, Fig. 6, panel 左侧参数盘，样位 17

**Drawing source**  [GeneralTensor2dGlyph.vue](GeneralTensor2dGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "gamma": 0,
  "radial": 0.7,
  "orientation": 0
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs general-tensor-2d --example public.png
node evaluation/evaluate.mjs general-tensor-2d --reference target.png --index 0
~~~
