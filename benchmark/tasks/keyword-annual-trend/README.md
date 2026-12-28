# keyword-annual-trend

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `keyword-annual-trend` · **Anchor** `fbd986c71641-p007-b407efe7a1:1`

Visualization as Seen through its Research Paper Keywords, p. 7, Fig. Table 6

**Drawing source**  [KeywordTrendGlyph.vue](../../../dataset/glyphs/keyword-trend/KeywordTrendGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    4,
    5,
    7,
    10,
    6,
    5,
    4,
    8,
    12,
    14,
    10,
    13,
    17,
    18,
    19,
    23
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py keyword-annual-trend --example public.png
python evaluation/evaluate.py keyword-annual-trend --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/keyword-annual-trend.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
