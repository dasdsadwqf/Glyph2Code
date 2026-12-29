# chartseer-summary

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/chartseer-summary/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `chartseer-summary` · **Catalog anchor** `5ebbba6ebe0b-p008-50377f488f:1`

ChartSeer: Interactive Steering Exploratory Visual Analysis With Machine Intelligence, p. 8, Fig. 8, panel Summarization View

**Drawing source**  [ChartSeerGlyph.vue](ChartSeerGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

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

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs chartseer-summary --example public.png
node evaluation/evaluate.mjs chartseer-summary --reference target.png --index 0
~~~
