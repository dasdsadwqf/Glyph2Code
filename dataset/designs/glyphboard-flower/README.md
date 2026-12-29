# glyphboard-flower

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/glyphboard-flower/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `glyphboard-flower` · **Catalog anchor** `31a51f3fa56f-p002-bee001784c:1`

Glyphboard: Visual Exploration of High-Dimensional Data Combining Glyphs with Dimensionality Reduction, p. 2, Fig. 2

**Drawing source**  [ScopedGlyphboard.vue](../_shared/glyphboard-flower/ScopedGlyphboard.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "values": [
    null,
    0.7630271854643553,
    0.7877203137327053,
    0.9935234613800094,
    0
  ],
  "palette": "red"
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs glyphboard-flower --example public.png
node evaluation/evaluate.mjs glyphboard-flower --reference target.png --index 0
~~~
