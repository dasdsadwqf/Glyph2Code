# schultz-reynolds

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/schultz-reynolds/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `schultz-reynolds` · **Catalog anchor** `e1a9ebb01b47-p007-4a6184388c:2`

Superquadric Glyphs for Symmetric Second-Order Tensors, p. 7, Fig. 7

**Drawing source**  [SchultzTensorGlyph.vue](../_shared/schultz-tensor/SchultzTensorGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "eigenvalues": [
    1,
    0.14593010033764323,
    -0.14384361949741156
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs schultz-reynolds --example public.png
node evaluation/evaluate.mjs schultz-reynolds --reference target.png --index 0
~~~
