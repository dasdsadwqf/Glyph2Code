# symmetric-exponential

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `symmetric-exponential` · **Catalog anchor** `e1a9ebb01b47-p004-42643f4653:1`

Superquadric Glyphs for Symmetric Second-Order Tensors, p. 4, Fig. 2, panel a，第 1 行第 1 列

**Drawing source**  [SymmetricTensorGlyph.vue](../_shared/symmetric-tensor/SymmetricTensorGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "lambda1": 0.707106781,
  "lambda2": 0.707106781
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs symmetric-exponential --example public.png
node evaluation/evaluate.mjs symmetric-exponential --reference target.png --index 0
~~~
