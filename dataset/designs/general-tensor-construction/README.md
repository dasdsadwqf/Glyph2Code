# general-tensor-construction

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/general-tensor-construction/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `general-tensor-construction` · **Catalog anchor** `4b53d729ee41-p004-0de4ffc311:1`

Glyphs for General Second-Order 2D and 3D Tensors, p. 4, Fig. 2, panel a

**Drawing source**  [TensorConstructionGlyph.vue](TensorConstructionGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "mode": "ellipse",
  "heading": 13.394687,
  "separation": 61.025522,
  "first": 1.0,
  "second": 0.754121
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs general-tensor-construction --example public.png
node evaluation/evaluate.mjs general-tensor-construction --reference target.png --index 0
~~~
