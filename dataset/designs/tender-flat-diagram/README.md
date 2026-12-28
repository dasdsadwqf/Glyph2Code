# tender-flat-diagram

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/tender-flat-diagram/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `tender-flat-diagram` · **Catalog anchor** `e23865f571da-p004-1b5a13d5d6:1`

Glyph-Based Comparative Visualization for Diffusion Tensor Fields, p. 4, Fig. 3, panel a

**Drawing source**  [TenderDiagramGlyph.vue](../_shared/tender-diagram/TenderDiagramGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs tender-flat-diagram --example public.png
node evaluation/evaluate.mjs tender-flat-diagram --reference target.png --index 0
~~~
