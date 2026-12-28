# planning-plan

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `planning-plan` · **Catalog anchor** `d416279836da-p008-b40d45ede8:1`

PlanningVis: A Visual Analytics Approach to Production Planning in Smart Factories, p. 8, Fig. 8

**Drawing source**  [PlanningPlanGlyph.vue](../../glyphs/planning-plan/PlanningPlanGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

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

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py planning-plan --example public.png
python evaluation/evaluate.py planning-plan --reference target.png --index 0
~~~
