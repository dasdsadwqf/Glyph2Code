# fiber-tensor

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/fiber-tensor/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `fiber-tensor` · **Catalog anchor** `c0b8eb5baa13-p006-8f281a4c15:1`

Feature-Based Tensor Field Visualization for Fiber Reinforced Polymers, p. 6, Fig. 5, panel 纤维取向三角网格

**Drawing source**  [FiberTensorGlyph.vue](FiberTensorGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "linear": 0.0,
  "planar": 0.0,
  "gamma": 1.561152
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs fiber-tensor --example public.png
node evaluation/evaluate.mjs fiber-tensor --reference target.png --index 0
~~~
