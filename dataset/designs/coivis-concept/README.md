# coivis-concept

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/coivis-concept/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `coivis-concept` · **Catalog anchor** `9333e7490f9e-p010-b410df3b3d:1`

<i>COIVis</i>                     : Eye-Tracking-Based Visual Exploration of Concept Learning in MOOC Videos, p. 10, Fig. 4, panel a

**Drawing source**  [CoiVisGlyph.vue](../_shared/coi-vis/CoiVisGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "duration": 0.45
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs coivis-concept --example public.png
node evaluation/evaluate.mjs coivis-concept --reference target.png --index 0
~~~
