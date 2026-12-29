# charticulator-bookshelf

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/charticulator-bookshelf/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `charticulator-bookshelf` · **Catalog anchor** `c12805f9caf9-p004-6b2fbc506f:1`

Charticulator: Interactive Construction of Bespoke Chart Layouts, p. 4, Fig. 3, panel right Chart-level

**Drawing source**  [BookshelfGlyph.vue](BookshelfGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "category": "fiction",
  "span": 1,
  "depth": 16.349210476505274,
  "ageDepth": 11.499701979522108,
  "bestseller": false
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs charticulator-bookshelf --example public.png
node evaluation/evaluate.mjs charticulator-bookshelf --reference target.png --index 0
~~~
