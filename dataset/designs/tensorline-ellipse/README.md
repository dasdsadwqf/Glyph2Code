# tensorline-ellipse

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `tensorline-ellipse` · **Catalog anchor** `9f98619f06cf-p002-0611c87eb5:1`

Tensorlines: Advection-Diffusion based Propagation through Diffusion Tensor Fields, p. 2, Fig. 3

**Drawing source**  [TensorlineEllipseGlyph.vue](../../glyphs/tensorline-ellipse/TensorlineEllipseGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "major": 9.3070068359375,
  "minor": 4.957000732421875,
  "bearing": 0.0
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py tensorline-ellipse --example public.png
python evaluation/evaluate.py tensorline-ellipse --reference target.png --index 0
~~~
