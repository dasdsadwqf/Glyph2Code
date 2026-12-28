# suggestive-radial

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `suggestive-radial` · **Anchor** `8aa55e1e4202-p005-249c003e82:1`

Structure-Based Suggestive Exploration: A New Approach for Effective Exploration of Large Networks, p. 5, Fig. 4, panel a

**Drawing source**  [SuggestiveGlyph.vue](../../../dataset/glyphs/suggestive/SuggestiveGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "lengths": [
    0.71449,
    0.42868,
    0.5716,
    0.85741,
    0.57161,
    0.71451,
    0.4287,
    0.5716
  ],
  "totalTone": 1
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py suggestive-radial --example public.png
python evaluation/evaluate.py suggestive-radial --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/suggestive-radial.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
