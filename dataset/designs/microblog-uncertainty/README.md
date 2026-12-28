# microblog-uncertainty

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `microblog-uncertainty` · **Catalog anchor** `d455ad09f7c6-p001-e2c26e5485:19`

An Uncertainty-Aware Approach for Exploratory Microblog Retrieval, p. 1, Fig. 1

**Drawing source**  [MicroblogUncertaintyGlyph.vue](../../glyphs/microblog-uncertainty/MicroblogUncertaintyGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "rank": 1.13829171,
  "rankScale": 20,
  "previousRank": 0.53317784,
  "uncertainty": {
    "radius": 34.13599,
    "extremes": [
      0.101508,
      0.71367
    ],
    "width": 6.73427,
    "dotWidth": 3.37101,
    "dotPeriod": 6.73427,
    "dotOffset": 0.0,
    "hinges": [
      {
        "value": 0.333588,
        "length": 12.98061,
        "halfWidth": 3.74774,
        "lean": 0.00311,
        "width": 2.69293
      },
      {
        "value": 0.482374,
        "length": 12.99418,
        "halfWidth": 3.73882,
        "lean": 0.00439,
        "width": 2.69293
      }
    ]
  }
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py microblog-uncertainty --example public.png
python evaluation/evaluate.py microblog-uncertainty --reference target.png --index 0
~~~
