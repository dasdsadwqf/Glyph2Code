# stream-seed

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `stream-seed` · **Anchor** `ba80062e5f35-p005-f6759d09c3:1`

Automatic Stream Surface Seeding: A Feature Centered Approach, p. 5, Fig. 4

**Drawing source**  [StreamSeedGlyph.vue](../../../dataset/glyphs/stream-seed/StreamSeedGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "arrows": [
    {
      "origin": [
        157,
        157
      ],
      "bearing": 302.057,
      "length": 116.812,
      "headFraction": 0.34671,
      "shaftRatio": 0.05779,
      "headRatio": 0.15409,
      "tilt": 0.08,
      "lightSide": 1,
      "clipped": false
    }
  ],
  "panel": "left",
  "occluded": false
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py stream-seed --example public.png
python evaluation/evaluate.py stream-seed --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/stream-seed.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
