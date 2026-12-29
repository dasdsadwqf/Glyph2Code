# glyphboard-star

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/glyphboard-star/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `glyphboard-star` · **Catalog anchor** `31a51f3fa56f-p002-bee001784c:5`

Glyphboard: Visual Exploration of High-Dimensional Data Combining Glyphs with Dimensionality Reduction, p. 2, Fig. 2

**Drawing source**  [ScopedGlyphboard.vue](../_shared/glyphboard-flower/ScopedGlyphboard.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "values": [
    null,
    0.7995579223157891,
    0.7692852958080986,
    0.9371037895488286,
    0
  ],
  "palette": "red"
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs glyphboard-star --example public.png
node evaluation/evaluate.mjs glyphboard-star --reference target.png --index 0
~~~
