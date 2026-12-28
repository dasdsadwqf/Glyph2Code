# tender-orientation

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/tender-orientation/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `tender-orientation` · **Catalog anchor** `e23865f571da-p005-e7c2821397:1`

Glyph-Based Comparative Visualization for Diffusion Tensor Fields, p. 5, Fig. 7, panel 第 1 列

**Drawing source**  [TenderOrientationGlyph.vue](TenderOrientationGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "firstFa": 0.7,
  "secondFa": 0.7,
  "rotation": 90
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs tender-orientation --example public.png
node evaluation/evaluate.mjs tender-orientation --reference target.png --index 0
~~~
