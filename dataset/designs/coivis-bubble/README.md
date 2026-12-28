# coivis-bubble

[All tasks](../../../benchmark/) · [Design index](../../) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `coivis-bubble` · **Reference source** `9333e7490f9e-p011-b172a6efb4:16` · **Catalog anchor** `9333e7490f9e-p009-0f1ab9664f:6`

<i>COIVis</i>                     : Eye-Tracking-Based Visual Exploration of Concept Learning in MOOC Videos, p. 11, Fig. 5, panel c

**Drawing source**  [CoiVisFinalBubbleGlyph.vue](../../glyphs/coi-vis-final-bubble/CoiVisFinalBubbleGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "attentionAspect": 1.12,
  "loadHeight": 0.44,
  "clockAngle": -61
}
~~~

[Legal domain](domain.json) · [Source, fixed settings and runtime](reference.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py coivis-bubble --example public.png
python evaluation/evaluate.py coivis-bubble --reference target.png --index 0
~~~
