# dataink-tree

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/dataink-tree/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `dataink-tree` · **Catalog anchor** `c165ad1393ab-p003-8b74f4afe8:1`

DataInk: Direct and Creative Data-Oriented Drawing, p. 3, Fig. 2, panel c, black dots for fruit trees, fixed crop 1

**Drawing source**  [DataInkTreeGlyph.vue](DataInkTreeGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "crown": "lobed",
  "fruitTree": false
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs dataink-tree --example public.png
node evaluation/evaluate.mjs dataink-tree --reference target.png --index 0
~~~
