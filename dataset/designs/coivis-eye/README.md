# coivis-eye

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/coivis-eye/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `coivis-eye` · **Catalog anchor** `9333e7490f9e-p011-b172a6efb4:1`

<i>COIVis</i>                     : Eye-Tracking-Based Visual Exploration of Concept Learning in MOOC Videos, p. 11, Fig. 5, panel a

**Drawing source**  [CoiVisGlyph.vue](../_shared/coi-vis/CoiVisGlyph.vue)

**Public record**  See `variants.default.contract.example` in the [design record](design.json).

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs coivis-eye --example public.png
node evaluation/evaluate.mjs coivis-eye --reference target.png --index 0
~~~
