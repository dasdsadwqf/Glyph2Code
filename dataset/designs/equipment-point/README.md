# equipment-point

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/equipment-point/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `equipment-point` · **Catalog anchor** `57d0f596e732-p008-cf6e3375f5:1`

A Visual Analytics Approach for Equipment Condition Monitoring in Smart Factories of Process Industry, p. 8, Fig. 6

**Drawing source**  [EquipmentPointGlyph.vue](EquipmentPointGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "duration": 0.916667,
  "recentness": 0.424783
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs equipment-point --example public.png
node evaluation/evaluate.mjs equipment-point --reference target.png --index 0
~~~
