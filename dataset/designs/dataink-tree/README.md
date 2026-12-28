# dataink-tree

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/dataink-tree/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `dataink-tree` · **Catalog anchor** `c165ad1393ab-p003-8b74f4afe8:1`

DataInk: Direct and Creative Data-Oriented Drawing, p. 3, Fig. 2, panel c，为果树属性增加黑点，固定窗 1

**Drawing source**  [DataInkTreeGlyph.vue](DataInkTreeGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "crown": "lobed",
  "fruitTree": false
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs dataink-tree --example public.png
node evaluation/evaluate.mjs dataink-tree --reference target.png --index 0
~~~
