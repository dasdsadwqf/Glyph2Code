# tender-individual-single

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/tender-individual-single/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `tender-individual-single` · **Catalog anchor** `e23865f571da-p004-58b70ce4c2:22`

Glyph-Based Comparative Visualization for Diffusion Tensor Fields, p. 4, Fig. 4, panel b，第 1 行第 1 列

**Drawing source**  [TenderGlyph.vue](../_shared/tender/TenderGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "first": [
    1,
    1.0,
    1.0
  ],
  "second": [
    1.0,
    0.994903,
    0.981011
  ],
  "firstScale": 1,
  "secondScale": 1.0599
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs tender-individual-single --example public.png
node evaluation/evaluate.mjs tender-individual-single --reference target.png --index 0
~~~
