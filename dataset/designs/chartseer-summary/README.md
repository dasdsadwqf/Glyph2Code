# chartseer-summary

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `chartseer-summary` · **Catalog anchor** `5ebbba6ebe0b-p008-50377f488f:1`

ChartSeer: Interactive Steering Exploratory Visual Analysis With Machine Intelligence, p. 8, Fig. 8, panel Summarization View

**Drawing source**  [ChartSeerGlyph.vue](ChartSeerGlyph.vue)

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs chartseer-summary --example public.png
node evaluation/evaluate.mjs chartseer-summary --reference target.png --index 0
~~~
