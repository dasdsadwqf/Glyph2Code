# statistical-summary

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `statistical-summary` · **Catalog anchor** `f9cac1fbd889-p003-b20baf5daf:4`

Manipulable Semantic Components: a Computational Representation of Data Visualization Scenes, p. 3, Fig. 4, panel d

**Drawing source**  [StatisticalSummaryGlyph.vue](../../glyphs/statistical-summary/StatisticalSummaryGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "summary": {
    "low": 0.03152364273204904,
    "q1": 0.23380035026269702,
    "median": 0.43257443082311736,
    "q3": 0.8327495621716288,
    "high": 0.967600700525394
  }
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py statistical-summary --example public.png
python evaluation/evaluate.py statistical-summary --reference target.png --index 0
~~~
