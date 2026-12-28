# schultz-reynolds

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `schultz-reynolds` · **Catalog anchor** `e1a9ebb01b47-p007-4a6184388c:2`

Superquadric Glyphs for Symmetric Second-Order Tensors, p. 7, Fig. 7

**Drawing source**  [SchultzTensorGlyph.vue](../_shared/schultz-tensor/SchultzTensorGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "eigenvalues": [
    1,
    0.14593010033764323,
    -0.14384361949741156
  ]
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs schultz-reynolds --example public.png
node evaluation/evaluate.mjs schultz-reynolds --reference target.png --index 0
~~~
