# motion-glyph

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `motion-glyph` · **Anchor** `b4582be1afcc-p005-2772932113:1`

MotionGlyphs: Visual Abstraction of Spatio-Temporal Networks in Collective Animal Behavior, p. 5, Fig. 3, panel 第 3654 帧 · 审阅实例 1

**Drawing source**  [native-composite-reference.js](../../../dataset/glyphs/motion-glyph/native-composite-reference.js) · [MotionGlyphView.vue](../../../dataset/glyphs/motion-glyph/MotionGlyphView.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "speed": 0.69,
  "direction": 87,
  "scale": 1,
  "bands": [
    0.84,
    0.4967,
    0.7167,
    0.8167,
    0.4933,
    0.7967,
    0.7667,
    0.4933,
    0.8633,
    0.7367,
    0.1167,
    0.3267,
    0.5233,
    0.1033,
    null,
    null,
    null,
    null,
    null,
    null,
    null,
    null,
    null,
    null,
    null,
    null,
    null,
    null,
    null,
    null,
    null,
    null,
    0.1367,
    0.5133,
    0.4967,
    0.6467
  ],
  "line": {
    "from": [
      0.16,
      -0.43
    ],
    "to": [
      -0.17,
      0.43
    ],
    "strength": 0.84
  }
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py motion-glyph --example public.png
python evaluation/evaluate.py motion-glyph --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/motion-glyph.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
