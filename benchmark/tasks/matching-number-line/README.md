# matching-number-line

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `matching-number-line` · **Anchor** `a8292077a65b-p006-73fb6605ff:1`

VisMatchmaker: Cooperation of the User and the Computer in Centralized Matching Adjustment, p. 6, Fig. 6

**Drawing source**  [MatchingLineGlyph.vue](../../../dataset/glyphs/matching-line/MatchingLineGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "markers": [
    {
      "position": 0.4,
      "rank": 0.466667,
      "color": "#3b92bb",
      "border": "#787878",
      "borderWidth": 10.75
    },
    {
      "position": 1.0,
      "rank": 0.708333,
      "color": "#ffe63e",
      "border": "#bfbfbf",
      "borderWidth": 10.75
    }
  ],
  "rankScale": 60,
  "possibleRanges": [
    {
      "range": [
        0.4,
        0.4
      ],
      "halfHeight": 45.5
    }
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py matching-number-line --example public.png
python evaluation/evaluate.py matching-number-line --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/matching-number-line.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
