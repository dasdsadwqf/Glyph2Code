# general-tensor-construction

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/general-tensor-construction/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `general-tensor-construction` · **Catalog anchor** `4b53d729ee41-p004-0de4ffc311:1`

Glyphs for General Second-Order 2D and 3D Tensors, p. 4, Fig. 2, panel a

**Drawing source**  [TensorConstructionGlyph.vue](TensorConstructionGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "mode": "ellipse",
  "heading": 13.394687,
  "separation": 61.025522,
  "first": 1.0,
  "second": 0.754121
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs general-tensor-construction --example public.png
node evaluation/evaluate.mjs general-tensor-construction --reference target.png --index 0
~~~
