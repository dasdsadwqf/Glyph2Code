# matching-number-line

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/matching-number-line/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `matching-number-line` · **Catalog anchor** `a8292077a65b-p006-73fb6605ff:1`

VisMatchmaker: Cooperation of the User and the Computer in Centralized Matching Adjustment, p. 6, Fig. 6

**Drawing source**  [MatchingLineGlyph.vue](MatchingLineGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs matching-number-line --example public.png
node evaluation/evaluate.mjs matching-number-line --reference target.png --index 0
~~~
