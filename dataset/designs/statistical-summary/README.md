# statistical-summary

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/statistical-summary/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `statistical-summary` · **Catalog anchor** `f9cac1fbd889-p003-b20baf5daf:4`

Manipulable Semantic Components: a Computational Representation of Data Visualization Scenes, p. 3, Fig. 4, panel d

**Drawing source**  [StatisticalSummaryGlyph.vue](StatisticalSummaryGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs statistical-summary --example public.png
node evaluation/evaluate.mjs statistical-summary --reference target.png --index 0
~~~
