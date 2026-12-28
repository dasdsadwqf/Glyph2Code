# rank-explorer-flow

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `rank-explorer-flow` · **Anchor** `adfb7e6e9b1f-p005-21f42c4bee:1`

RankExplorer: Visualization of Ranking Changes in Large Time Series Data, p. 5, Fig. 5

**Drawing source**  [RankExplorerGlyph.vue](../../../dataset/glyphs/rank-explorer/RankExplorerGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py rank-explorer-flow --example public.png
python evaluation/evaluate.py rank-explorer-flow --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/rank-explorer-flow.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
