# dataink-tree

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `dataink-tree` · **Catalog anchor** `c165ad1393ab-p003-8b74f4afe8:1`

DataInk: Direct and Creative Data-Oriented Drawing, p. 3, Fig. 2, panel c，为果树属性增加黑点，固定窗 1

**Drawing source**  [DataInkTreeGlyph.vue](../../glyphs/data-ink-tree/DataInkTreeGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "crown": "lobed",
  "fruitTree": false
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py dataink-tree --example public.png
python evaluation/evaluate.py dataink-tree --reference target.png --index 0
~~~
