# charticulator-bookshelf

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `charticulator-bookshelf` · **Catalog anchor** `c12805f9caf9-p004-6b2fbc506f:1`

Charticulator: Interactive Construction of Bespoke Chart Layouts, p. 4, Fig. 3, panel 右侧 Chart-level

**Drawing source**  [BookshelfGlyph.vue](BookshelfGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "category": "fiction",
  "span": 1,
  "depth": 16.349210476505274,
  "ageDepth": 11.499701979522108,
  "bestseller": false
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs charticulator-bookshelf --example public.png
node evaluation/evaluate.mjs charticulator-bookshelf --reference target.png --index 0
~~~
