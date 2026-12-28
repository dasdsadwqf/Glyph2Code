# shape-space-profile

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `shape-space-profile` · **Catalog anchor** `6139fc9925f1-p004-46df667102:12`

Visual Exploration of Time-Series Data with Shape Space Projections, p. 4, Fig. 2

**Drawing source**  [ShapeSpaceGlyph.vue](../_shared/shape-space/ShapeSpaceGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "values": [
    0.24,
    0.24,
    0.24,
    0.4,
    0.76,
    0.88,
    0.88,
    0.92
  ],
  "timePosition": 0
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs shape-space-profile --example public.png
node evaluation/evaluate.mjs shape-space-profile --reference target.png --index 0
~~~
