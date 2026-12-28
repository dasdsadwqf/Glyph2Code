# gucci-hex

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `gucci-hex` · **Catalog anchor** `b58d4498e8ab-p007-e6b2992778:1`

<i>GUCCI</i> - Guided Cardiac Cohort Investigation of Blood Flow Data, p. 7, Fig. 8, panel Old HV · 第 1 行、第 1 列

**Drawing source**  [GucciPlaneGlyph.vue](GucciPlaneGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    0.162,
    0.043,
    0.0,
    0.097,
    0.079,
    0.046
  ]
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs gucci-hex --example public.png
node evaluation/evaluate.mjs gucci-hex --reference target.png --index 0
~~~
