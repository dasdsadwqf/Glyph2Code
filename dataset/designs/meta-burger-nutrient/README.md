# meta-burger-nutrient

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/meta-burger-nutrient/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `meta-burger-nutrient` · **Catalog anchor** `edf2b597bc53-p008-1567f4ed28:1`

MetaGlyph: Automatic Generation of Metaphoric Glyph-based Visualization, p. 8, Fig. 6, panel 生成示例第 1 行第 1 列

**Drawing source**  [MetaNutrientAnchored.vue](MetaNutrientAnchored.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "nutrients": [
    1.0,
    0.18056,
    1.0,
    0.0
  ],
  "lettuce": 2,
  "bacon": 1,
  "sugar": 1
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs meta-burger-nutrient --example public.png
node evaluation/evaluate.mjs meta-burger-nutrient --reference target.png --index 0
~~~
