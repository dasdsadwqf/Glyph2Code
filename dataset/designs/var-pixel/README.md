# var-pixel

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/var-pixel/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `var-pixel` · **Catalog anchor** `ea3eb0c1db88-p009-f3ab083916:1`

Value and Relation Display: Interactive Visual Exploration of Large Data Sets with Hundreds of Dimensions, p. 9, Fig. 5, panel a

**Drawing source**  [VarPixelGlyph.vue](VarPixelGlyph.vue)

**Public record**  See `variants.default.contract.example` in the [design record](design.json).

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs var-pixel --example public.png
node evaluation/evaluate.mjs var-pixel --reference target.png --index 0
~~~
