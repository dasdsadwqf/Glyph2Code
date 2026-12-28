# fiber-tensor

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `fiber-tensor` · **Catalog anchor** `c0b8eb5baa13-p006-8f281a4c15:1`

Feature-Based Tensor Field Visualization for Fiber Reinforced Polymers, p. 6, Fig. 5, panel 纤维取向三角网格

**Drawing source**  [FiberTensorGlyph.vue](../../glyphs/fiber-tensor/FiberTensorGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "linear": 0.0,
  "planar": 0.0,
  "gamma": 1.561152
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py fiber-tensor --example public.png
python evaluation/evaluate.py fiber-tensor --reference target.png --index 0
~~~
