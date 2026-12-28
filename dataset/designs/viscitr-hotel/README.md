# viscitr-hotel

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/viscitr-hotel/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `viscitr-hotel` · **Reference source** `21b0be17ab8e-p006-4a34ebb9cd:1` · **Catalog anchor** `21b0be17ab8e-p004-c40710d0f5:1`

ViSCitR: Visual Summarization and Comparison of Hotel Reviews, p. 6, Fig. 4, panel Royal Vendome Plaza

**Drawing source**  [ViSCitRGlyph.vue](../_shared/vi-s-cit-r/ViSCitRGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "weights": [
    0.138889,
    0.188889,
    0.138194,
    0.041667,
    0.263889,
    0.228472
  ],
  "ratings": [
    4.9015,
    4.0394,
    4.6798,
    4.7291,
    4.8522,
    4.803
  ],
  "minimums": [
    4.8768,
    3.4975,
    3.8177,
    4.0394,
    4.2118,
    4.0887
  ],
  "showAverage": true,
  "printedAverage": 4.7
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs viscitr-hotel --example public.png
node evaluation/evaluate.mjs viscitr-hotel --reference target.png --index 0
~~~
