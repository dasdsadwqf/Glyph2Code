# charticulator-bookshelf

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/charticulator-bookshelf/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `charticulator-bookshelf` · **Catalog anchor** `c12805f9caf9-p004-6b2fbc506f:1`

Charticulator: Interactive Construction of Bespoke Chart Layouts, p. 4, Fig. 3, panel 右侧 Chart-level

**Drawing source**  [BookshelfGlyph.vue](BookshelfGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "category": "fiction",
  "span": 1,
  "depth": 16.349210476505274,
  "ageDepth": 11.499701979522108,
  "bestseller": false
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs charticulator-bookshelf --example public.png
node evaluation/evaluate.mjs charticulator-bookshelf --reference target.png --index 0
~~~
