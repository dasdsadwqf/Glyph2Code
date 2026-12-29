# tender-individual-single

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/tender-individual-single/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `tender-individual-single` · **Catalog anchor** `e23865f571da-p004-58b70ce4c2:22`

Glyph-Based Comparative Visualization for Diffusion Tensor Fields, p. 4, Fig. 4, panel b, row 1, column 1

**Drawing source**  [TenderGlyph.vue](../_shared/tender/TenderGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs tender-individual-single --example public.png
node evaluation/evaluate.mjs tender-individual-single --reference target.png --index 0
~~~
