# roseshapes

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `roseshapes` · **Anchor** `5b85589a09de-p003-a580f76af0:1`

Applying feature integration theory to glyph-based information visualization, p. 3, Fig. 6, panel 第1行第1列

**Drawing source**  [RoseShapeGlyph.vue](../../../dataset/glyphs/rose-shape/RoseShapeGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "n": 3,
  "d": 1,
  "a": 0.0,
  "radius": 75.22,
  "rotation": 30.0,
  "alpha": 0.337
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py roseshapes --example public.png
python evaluation/evaluate.py roseshapes --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/roseshapes.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
