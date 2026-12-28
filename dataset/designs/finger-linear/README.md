# finger-linear

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `finger-linear` · **Catalog anchor** `50d1d9d2c766-p007-459e6868f5:2`

Geometry-Driven Detection, Tracking and Visual Analysis of Viscous and Gravitational Fingers, p. 7, Fig. 5, panel h

**Drawing source**  [FingerLinearGlyph.vue](FingerLinearGlyph.vue)

**Public record**  Open the full example field in [contract.json](contract.json). The record is too long to display here.

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs finger-linear --example public.png
node evaluation/evaluate.mjs finger-linear --reference target.png --index 0
~~~
