# var-pixel

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `var-pixel` · **Anchor** `ea3eb0c1db88-p009-f3ab083916:1`

Value and Relation Display: Interactive Visual Exploration of Large Data Sets with Hundreds of Dimensions, p. 9, Fig. 5, panel a

**Drawing source**  [VarPixelGlyph.vue](../../../dataset/glyphs/var-pixel/VarPixelGlyph.vue)

**Public record**  Open the full example field in [contract.json](contract.json). The record is too long to display here.

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py var-pixel --example public.png
python evaluation/evaluate.py var-pixel --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/var-pixel.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
