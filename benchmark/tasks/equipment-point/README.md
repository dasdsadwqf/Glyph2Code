# equipment-point

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `equipment-point` · **Anchor** `57d0f596e732-p008-cf6e3375f5:1`

A Visual Analytics Approach for Equipment Condition Monitoring in Smart Factories of Process Industry, p. 8, Fig. 6

**Drawing source**  [EquipmentPointGlyph.vue](../../../dataset/glyphs/equipment-point/EquipmentPointGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "duration": 0.916667,
  "recentness": 0.424783
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py equipment-point --example public.png
python evaluation/evaluate.py equipment-point --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/equipment-point.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
