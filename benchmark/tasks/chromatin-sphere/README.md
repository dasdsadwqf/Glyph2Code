# chromatin-sphere

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `chromatin-sphere` · **Anchor** `d00731a05cb3-p006-803f5c9680:1`

Tasks and Visual Abstractions for 3D Chromatin Representation, p. 6, Fig. 2, panel b

**Drawing source**  [ChromatinGlyph.vue](../../../dataset/glyphs/chromatin/ChromatinGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "points": [
    [
      -1.3284130434782608,
      0,
      0
    ],
    [
      1.3284130434782608,
      0,
      0
    ]
  ],
  "multiplier": 1.0,
  "color": "#9dc24e"
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py chromatin-sphere --example public.png
python evaluation/evaluate.py chromatin-sphere --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/chromatin-sphere.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
