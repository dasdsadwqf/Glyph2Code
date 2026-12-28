# tensor-ellipsoid

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `tensor-ellipsoid` · **Catalog anchor** `6fa79f5d4fde-p002-e17656f384:97`

An Evaluation of Glyph Perception for Real Symmetric Traceless Tensor Properties, p. 2, Fig. 2, panel c，B-T 组，S 等级 ++，b 等级 −

**Drawing source**  [TensorGlyph.vue](../_shared/tensor/TensorGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "uniaxiality": 1.0,
  "biaxiality": 0.16666666666666666,
  "orientation": "B-T"
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs tensor-ellipsoid --example public.png
node evaluation/evaluate.mjs tensor-ellipsoid --reference target.png --index 0
~~~
