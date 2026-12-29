# tender-orientation

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/tender-orientation/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `tender-orientation` · **Catalog anchor** `e23865f571da-p005-e7c2821397:1`

Glyph-Based Comparative Visualization for Diffusion Tensor Fields, p. 5, Fig. 7, panel column 1

**Drawing source**  [TenderOrientationGlyph.vue](TenderOrientationGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "firstFa": 0.7,
  "secondFa": 0.7,
  "rotation": 90
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs tender-orientation --example public.png
node evaluation/evaluate.mjs tender-orientation --reference target.png --index 0
~~~
