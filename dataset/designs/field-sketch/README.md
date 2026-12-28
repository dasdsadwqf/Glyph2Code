# field-sketch

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/field-sketch/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `field-sketch` · **Reference source** `92a97ebde971-p005-f09-isolated-fork-30` · **Catalog anchor** `92a97ebde971-p005-6be3f79c2f:1`

Interactive Exploratory Visualization of 2D Vector Fields, p. 5, Fig. 9, panel 涡旋模拟 LIC 注记图，修订后的第 30 窗

**Drawing source**  [FieldSketchGlyph.vue](FieldSketchGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "bearing": 16.843281,
  "strength": 27.325640986194653
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs field-sketch --example public.png
node evaluation/evaluate.mjs field-sketch --reference target.png --index 0
~~~
