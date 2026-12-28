# planning-plan

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/planning-plan/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `planning-plan` · **Catalog anchor** `d416279836da-p008-b40d45ede8:1`

PlanningVis: A Visual Analytics Approach to Production Planning in Smart Factories, p. 8, Fig. 8

**Drawing source**  [PlanningPlanGlyph.vue](PlanningPlanGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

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

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs planning-plan --example public.png
node evaluation/evaluate.mjs planning-plan --reference target.png --index 0
~~~
