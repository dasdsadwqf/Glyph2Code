# symmetric-exponential

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/symmetric-exponential/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `symmetric-exponential` · **Catalog anchor** `e1a9ebb01b47-p004-42643f4653:1`

Superquadric Glyphs for Symmetric Second-Order Tensors, p. 4, Fig. 2, panel a，第 1 行第 1 列

**Drawing source**  [SymmetricTensorGlyph.vue](../_shared/symmetric-tensor/SymmetricTensorGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "lambda1": 0.707106781,
  "lambda2": 0.707106781
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs symmetric-exponential --example public.png
node evaluation/evaluate.mjs symmetric-exponential --reference target.png --index 0
~~~
