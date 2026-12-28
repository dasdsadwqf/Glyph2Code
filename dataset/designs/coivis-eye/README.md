# coivis-eye

[All tasks](../../../benchmark/) · [Design index](../) · [Semantics](description.json) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `coivis-eye` · **Catalog anchor** `9333e7490f9e-p011-b172a6efb4:1`

<i>COIVis</i>                     : Eye-Tracking-Based Visual Exploration of Concept Learning in MOOC Videos, p. 11, Fig. 5, panel a

**Drawing source**  [CoiVisGlyph.vue](../_shared/coi-vis/CoiVisGlyph.vue)

**Public record**  Open the full example field in [contract.json](contract.json). The record is too long to display here.

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs coivis-eye --example public.png
node evaluation/evaluate.mjs coivis-eye --reference target.png --index 0
~~~
