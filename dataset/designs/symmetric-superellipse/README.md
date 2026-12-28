# symmetric-superellipse

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `symmetric-superellipse` · **Catalog anchor** `e1a9ebb01b47-p004-90128ee32b:1`

Superquadric Glyphs for Symmetric Second-Order Tensors, p. 4, Fig. 3, panel 第 1 行第 1 列

**Drawing source**  [SymmetricTensorGlyph.vue](../_shared/symmetric-tensor/SymmetricTensorGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "lambda1": 0.707106781,
  "lambda2": 0.707106781,
  "exponent": 1.0
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs symmetric-superellipse --example public.png
node evaluation/evaluate.mjs symmetric-superellipse --reference target.png --index 0
~~~
