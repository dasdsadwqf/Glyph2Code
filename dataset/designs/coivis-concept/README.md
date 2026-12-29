# coivis-concept

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/coivis-concept/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `coivis-concept` · **Catalog anchor** `9333e7490f9e-p010-b410df3b3d:1`

<i>COIVis</i>                     : Eye-Tracking-Based Visual Exploration of Concept Learning in MOOC Videos, p. 10, Fig. 4, panel a

**Drawing source**  [CoiVisGlyph.vue](../_shared/coi-vis/CoiVisGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "duration": 0.45
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs coivis-concept --example public.png
node evaluation/evaluate.mjs coivis-concept --reference target.png --index 0
~~~
