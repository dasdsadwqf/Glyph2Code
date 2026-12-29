# tender-flat-diagram

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/tender-flat-diagram/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `tender-flat-diagram` · **Catalog anchor** `e23865f571da-p004-1b5a13d5d6:1`

Glyph-Based Comparative Visualization for Diffusion Tensor Fields, p. 4, Fig. 3, panel a

**Drawing source**  [TenderDiagramGlyph.vue](../_shared/tender-diagram/TenderDiagramGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "second": {
    "axes": [
      1.008008,
      0.317731
    ],
    "rotation": -73.316522,
    "exponent": 8.034479
  }
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs tender-flat-diagram --example public.png
node evaluation/evaluate.mjs tender-flat-diagram --reference target.png --index 0
~~~
