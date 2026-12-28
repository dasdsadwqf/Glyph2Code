# rank-explorer-flow

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/rank-explorer-flow/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `rank-explorer-flow` · **Catalog anchor** `adfb7e6e9b1f-p005-21f42c4bee:1`

RankExplorer: Visualization of Ranking Changes in Large Time Series Data, p. 5, Fig. 5

**Drawing source**  [RankExplorerGlyph.vue](../_shared/rank-explorer/RankExplorerGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "segments": [
    {
      "category": 0,
      "weight": 3.717498779296875
    },
    {
      "category": 1,
      "weight": 2.7330322265625
    },
    {
      "category": 2,
      "weight": 4.764404296875
    },
    {
      "category": 3,
      "weight": 36.610870361328125
    },
    {
      "category": 4,
      "weight": 6.335479736328125
    },
    {
      "category": 5,
      "weight": 3.67608642578125
    },
    {
      "category": 6,
      "weight": 1.9478759765625
    },
    {
      "category": 7,
      "weight": 1.771026611328125
    }
  ]
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs rank-explorer-flow --example public.png
node evaluation/evaluate.mjs rank-explorer-flow --reference target.png --index 0
~~~
