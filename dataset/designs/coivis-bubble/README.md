# coivis-bubble

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/coivis-bubble/sources.json) · [Field meanings](metadata/description.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public input](public-example/contract.json). The model sees this image when generating code.*

**Design** `coivis-bubble` · **Reference source** `9333e7490f9e-p011-b172a6efb4:16` · **Catalog anchor** `9333e7490f9e-p009-0f1ab9664f:6`

<i>COIVis</i>                     : Eye-Tracking-Based Visual Exploration of Concept Learning in MOOC Videos, p. 11, Fig. 5, panel c

**Drawing source**  [CoiVisFinalBubbleGlyph.vue](CoiVisFinalBubbleGlyph.vue)

**Public record**  [contract.json](public-example/contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "attentionAspect": 1.12,
  "loadHeight": 0.44,
  "clockAngle": -61
}
~~~

[Sampling ranges](metadata/domain.json) · [Source, fixed settings and runtime](metadata/reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs coivis-bubble --example public.png
node evaluation/evaluate.mjs coivis-bubble --reference target.png --index 0
~~~
