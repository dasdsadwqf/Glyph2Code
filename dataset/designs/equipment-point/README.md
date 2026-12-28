# equipment-point

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `equipment-point` · **Catalog anchor** `57d0f596e732-p008-cf6e3375f5:1`

A Visual Analytics Approach for Equipment Condition Monitoring in Smart Factories of Process Industry, p. 8, Fig. 6

**Drawing source**  [EquipmentPointGlyph.vue](../../glyphs/equipment-point/EquipmentPointGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "duration": 0.916667,
  "recentness": 0.424783
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py equipment-point --example public.png
python evaluation/evaluate.py equipment-point --reference target.png --index 0
~~~
