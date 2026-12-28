# microblog-uncertainty

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/microblog-uncertainty/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `microblog-uncertainty` · **Catalog anchor** `d455ad09f7c6-p001-e2c26e5485:19`

An Uncertainty-Aware Approach for Exploratory Microblog Retrieval, p. 1, Fig. 1

**Drawing source**  [MicroblogUncertaintyGlyph.vue](MicroblogUncertaintyGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs microblog-uncertainty --example public.png
node evaluation/evaluate.mjs microblog-uncertainty --reference target.png --index 0
~~~
