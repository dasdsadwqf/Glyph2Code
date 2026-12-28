# force-arrow

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `force-arrow` · **Anchor** `b732dd9dbce3-p005-c4482eb2d3:2`

Sketching Uncertainty into Simulations, p. 5, Fig. 7, panel 局部力场箭图

**Drawing source**  [ForceArrowGlyph.vue](../../../dataset/glyphs/force-arrow/ForceArrowGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "bearing": 56.338,
  "forceLevel": 0.1846
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py force-arrow --example public.png
python evaluation/evaluate.py force-arrow --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/force-arrow.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
