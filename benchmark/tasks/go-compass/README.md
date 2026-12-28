# go-compass

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `go-compass` · **Anchor** `0113a1a524ce-p005-2ac2014d5f:1`

GO-Compass: Visual Navigation of Multiple Lists of GO terms, p. 5, Fig. 1

**Drawing source**  [GoCompassGlyph.vue](../../../dataset/glyphs/go-compass/GoCompassGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "sizeValue": 0.10236220472440945,
  "presentFraction": 0.7724014336917563,
  "signal": 0.18823529411764706
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py go-compass --example public.png
python evaluation/evaluate.py go-compass --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/go-compass.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
