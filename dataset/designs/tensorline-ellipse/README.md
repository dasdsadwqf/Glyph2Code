# tensorline-ellipse

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/tensorline-ellipse/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `tensorline-ellipse` · **Catalog anchor** `9f98619f06cf-p002-0611c87eb5:1`

Tensorlines: Advection-Diffusion based Propagation through Diffusion Tensor Fields, p. 2, Fig. 3

**Drawing source**  [TensorlineEllipseGlyph.vue](TensorlineEllipseGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "major": 9.3070068359375,
  "minor": 4.957000732421875,
  "bearing": 0.0
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs tensorline-ellipse --example public.png
node evaluation/evaluate.mjs tensorline-ellipse --reference target.png --index 0
~~~
