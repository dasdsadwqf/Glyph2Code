# general-tensor-2d

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/general-tensor-2d/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `general-tensor-2d` · **Catalog anchor** `4b53d729ee41-p006-0e24d23d1a:17`

Glyphs for General Second-Order 2D and 3D Tensors, p. 6, Fig. 6, panel left parameter dial, sample location 17

**Drawing source**  [GeneralTensor2dGlyph.vue](GeneralTensor2dGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "gamma": 0,
  "radial": 0.7,
  "orientation": 0
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs general-tensor-2d --example public.png
node evaluation/evaluate.mjs general-tensor-2d --reference target.png --index 0
~~~
