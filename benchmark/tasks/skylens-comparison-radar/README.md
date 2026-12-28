# skylens-comparison-radar

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `skylens-comparison-radar` · **Anchor** `8b6019ba00e0-p006-3191b26b40:2`

SkyLens: Visual Analysis of Skyline on Multi-Dimensional Data, p. 6, Fig. 6, panel 6 overview

**Drawing source**  [SkyLensComparisonRadarGlyph.vue](../../../dataset/glyphs/sky-lens-comparison-radar/SkyLensComparisonRadarGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "record": {
    "id": "C",
    "attrsByAxis": {
      "I": 4.4278,
      "II": 6.8032,
      "III": 8.9982,
      "IV": 3.9321,
      "V": 8.6946,
      "VI": 3.646
    },
    "ranksByAxis": {
      "I": 8,
      "II": 9.5,
      "III": 9,
      "IV": 6.603,
      "V": 10,
      "VI": 6.603
    },
    "score": 18
  },
  "context": {}
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py skylens-comparison-radar --example public.png
python evaluation/evaluate.py skylens-comparison-radar --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/skylens-comparison-radar.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
