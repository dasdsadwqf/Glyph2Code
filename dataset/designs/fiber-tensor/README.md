# fiber-tensor

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/fiber-tensor/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `fiber-tensor` · **Catalog anchor** `c0b8eb5baa13-p006-8f281a4c15:1`

Feature-Based Tensor Field Visualization for Fiber Reinforced Polymers, p. 6, Fig. 5, panel fiber orientation triangular grid

**Drawing source**  [FiberTensorGlyph.vue](FiberTensorGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "linear": 0.0,
  "planar": 0.0,
  "gamma": 1.561152
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs fiber-tensor --example public.png
node evaluation/evaluate.mjs fiber-tensor --reference target.png --index 0
~~~
