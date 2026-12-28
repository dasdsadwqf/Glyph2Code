# chartseer-summary

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `chartseer-summary` · **Anchor** `5ebbba6ebe0b-p008-50377f488f:1`

ChartSeer: Interactive Steering Exploratory Visual Analysis With Machine Intelligence, p. 8, Fig. 8, panel Summarization View

**Drawing source**  [ChartSeerGlyph.vue](../../../dataset/glyphs/chart-seer/ChartSeerGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "mark": "P",
  "author": "2",
  "fields": [
    "grey",
    "lightBlue"
  ]
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py chartseer-summary --example public.png
python evaluation/evaluate.py chartseer-summary --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/chartseer-summary.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
