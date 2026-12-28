# meta-burger-nutrient

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `meta-burger-nutrient` · **Anchor** `edf2b597bc53-p008-1567f4ed28:1`

MetaGlyph: Automatic Generation of Metaphoric Glyph-based Visualization, p. 8, Fig. 6, panel 生成示例第 1 行第 1 列

**Drawing source**  [MetaNutrientAnchored.vue](../../../dataset/glyphs/meta-burger-nutrient/MetaNutrientAnchored.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py meta-burger-nutrient --example public.png
python evaluation/evaluate.py meta-burger-nutrient --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/meta-burger-nutrient.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
