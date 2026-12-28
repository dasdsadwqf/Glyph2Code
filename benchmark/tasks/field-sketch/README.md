# field-sketch

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `field-sketch` · **Anchor** `92a97ebde971-p005-6be3f79c2f:1`

Interactive Exploratory Visualization of 2D Vector Fields, p. 5, Fig. 9, panel 涡旋模拟 LIC 注记图，修订后的第 30 窗

**Drawing source**  [FieldSketchGlyph.vue](../../../dataset/glyphs/field-sketch/FieldSketchGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "bearing": 16.843281,
  "strength": 27.325640986194653
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py field-sketch --example public.png
python evaluation/evaluate.py field-sketch --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/field-sketch.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
