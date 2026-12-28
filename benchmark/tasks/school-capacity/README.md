# school-capacity

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `school-capacity` · **Anchor** `d27c5074120e-p006-9c3561fe13:1`

Temporal visualization of planning polygons for efficient partitioning of geo-spatial data, p. 6, Fig. 8

**Drawing source**  [SchoolCapacityGlyph.vue](../../../dataset/glyphs/school-capacity/SchoolCapacityGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "capacityRadius": 28.285755335117194,
  "occupiedFraction": 0.8986720621184012
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py school-capacity --example public.png
python evaluation/evaluate.py school-capacity --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/school-capacity.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
