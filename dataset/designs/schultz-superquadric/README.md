# schultz-superquadric

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/schultz-superquadric/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `schultz-superquadric` · **Catalog anchor** `e1a9ebb01b47-p007-4a6184388c:8`

Superquadric Glyphs for Symmetric Second-Order Tensors, p. 7, Fig. 7, panel b

**Drawing source**  [SchultzTensorGlyph.vue](../_shared/schultz-tensor/SchultzTensorGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "eigenvalues": [
    1,
    0.14593010033764323,
    -0.14384361949741156
  ],
  "method": "halo",
  "offset": 0.03808599754971519
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs schultz-superquadric --example public.png
node evaluation/evaluate.mjs schultz-superquadric --reference target.png --index 0
~~~
