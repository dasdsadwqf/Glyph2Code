# aortic-vortex

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `aortic-vortex` · **Catalog anchor** `2fa186a6adc5-p006-f37a75d28f:2`

A Survey of Flattening-Based Medical Visualization Techniques, p. 6, Fig. 6, panel 6(b)

**Drawing source**  [AorticVortexGlyph.vue](AorticVortexGlyph.vue)

**Public record**  Open the full example field in [contract.json](contract.json). The record is too long to display here.

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs aortic-vortex --example public.png
node evaluation/evaluate.mjs aortic-vortex --reference target.png --index 0
~~~
