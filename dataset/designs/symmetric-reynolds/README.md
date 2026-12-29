# symmetric-reynolds

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/symmetric-reynolds/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `symmetric-reynolds` · **Catalog anchor** `e1a9ebb01b47-p004-42643f4653:22`

Superquadric Glyphs for Symmetric Second-Order Tensors, p. 4, Fig. 2, panel b, row 1, column 1

**Drawing source**  [SymmetricTensorGlyph.vue](../_shared/symmetric-tensor/SymmetricTensorGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "lambda1": 0.84,
  "lambda2": -0.36
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs symmetric-reynolds --example public.png
node evaluation/evaluate.mjs symmetric-reynolds --reference target.png --index 0
~~~
