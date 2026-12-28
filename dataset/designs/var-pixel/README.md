# var-pixel

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/var-pixel/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `var-pixel` · **Catalog anchor** `ea3eb0c1db88-p009-f3ab083916:1`

Value and Relation Display: Interactive Visual Exploration of Large Data Sets with Hundreds of Dimensions, p. 9, Fig. 5, panel a

**Drawing source**  [VarPixelGlyph.vue](VarPixelGlyph.vue)

**Public record**  Open the full example field in [contract.json](public-example/contract.json). The record is too long to display here.

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs var-pixel --example public.png
node evaluation/evaluate.mjs var-pixel --reference target.png --index 0
~~~
