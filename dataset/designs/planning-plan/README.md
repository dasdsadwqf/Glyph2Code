# planning-plan

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/planning-plan/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `planning-plan` · **Catalog anchor** `d416279836da-p008-b40d45ede8:1`

PlanningVis: A Visual Analytics Approach to Production Planning in Smart Factories, p. 8, Fig. 8

**Drawing source**  [PlanningPlanGlyph.vue](PlanningPlanGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "performance": [
    0.87,
    0.78,
    1,
    0.7
  ],
  "configuration": [
    1,
    1,
    0.75,
    0.88
  ]
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs planning-plan --example public.png
node evaluation/evaluate.mjs planning-plan --reference target.png --index 0
~~~
