# coivis-bubble

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `coivis-bubble` · **Anchor** `9333e7490f9e-p009-0f1ab9664f:6`

<i>COIVis</i>                     : Eye-Tracking-Based Visual Exploration of Concept Learning in MOOC Videos, p. 11, Fig. 5, panel c

**Drawing source**  [CoiVisFinalBubbleGlyph.vue](../../../dataset/glyphs/coi-vis-final-bubble/CoiVisFinalBubbleGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "attentionAspect": 1.12,
  "loadHeight": 0.44,
  "clockAngle": -61
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py coivis-bubble --example public.png
python evaluation/evaluate.py coivis-bubble --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/coivis-bubble.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
