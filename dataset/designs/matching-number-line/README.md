# matching-number-line

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/matching-number-line/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `matching-number-line` · **Catalog anchor** `a8292077a65b-p006-73fb6605ff:1`

VisMatchmaker: Cooperation of the User and the Computer in Centralized Matching Adjustment, p. 6, Fig. 6

**Drawing source**  [MatchingLineGlyph.vue](MatchingLineGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs matching-number-line --example public.png
node evaluation/evaluate.mjs matching-number-line --reference target.png --index 0
~~~
