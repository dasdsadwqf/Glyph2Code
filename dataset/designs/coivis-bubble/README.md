# coivis-bubble

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/coivis-bubble/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `coivis-bubble` · **Reference source** `9333e7490f9e-p011-b172a6efb4:16` · **Catalog anchor** `9333e7490f9e-p009-0f1ab9664f:6`

<i>COIVis</i>                     : Eye-Tracking-Based Visual Exploration of Concept Learning in MOOC Videos, p. 11, Fig. 5, panel c

**Drawing source**  [CoiVisFinalBubbleGlyph.vue](CoiVisFinalBubbleGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{
  "attentionAspect": 1.12,
  "loadHeight": 0.44,
  "clockAngle": -61
}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs coivis-bubble --example public.png
node evaluation/evaluate.mjs coivis-bubble --reference target.png --index 0
~~~
