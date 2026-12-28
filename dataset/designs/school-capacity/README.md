# school-capacity

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `school-capacity` · **Catalog anchor** `d27c5074120e-p006-9c3561fe13:1`

Temporal visualization of planning polygons for efficient partitioning of geo-spatial data, p. 6, Fig. 8

**Drawing source**  [SchoolCapacityGlyph.vue](SchoolCapacityGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "capacityRadius": 28.285755335117194,
  "occupiedFraction": 0.8986720621184012
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs school-capacity --example public.png
node evaluation/evaluate.mjs school-capacity --reference target.png --index 0
~~~
