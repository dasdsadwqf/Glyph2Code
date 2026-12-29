# tender-spatial-diagram

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/tender-spatial-diagram/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `tender-spatial-diagram` · **Catalog anchor** `e23865f571da-p004-fd4497c4e5:1`

Glyph-Based Comparative Visualization for Diffusion Tensor Fields, p. 4, Fig. 2, panel a

**Drawing source**  [TenderDiagramGlyph.vue](../_shared/tender-diagram/TenderDiagramGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "second": [
    1,
    0.655032,
    0.374347
  ],
  "secondView": [
    18.31987,
    10.753597,
    -43.759603
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs tender-spatial-diagram --example public.png
node evaluation/evaluate.mjs tender-spatial-diagram --reference target.png --index 0
~~~
