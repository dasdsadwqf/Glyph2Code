# motion-glyph

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/motion-glyph/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `motion-glyph` · **Catalog anchor** `b4582be1afcc-p005-2772932113:1`

MotionGlyphs: Visual Abstraction of Spatio-Temporal Networks in Collective Animal Behavior, p. 5, Fig. 3, panel index 3654 frame · reviewed instance 1

**Drawing source**  [native-composite-reference.js](native-composite-reference.js) · [MotionGlyphView.vue](MotionGlyphView.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs motion-glyph --example public.png
node evaluation/evaluate.mjs motion-glyph --reference target.png --index 0
~~~
