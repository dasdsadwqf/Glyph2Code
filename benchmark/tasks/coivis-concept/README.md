# coivis-concept

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `coivis-concept` · **Anchor** `9333e7490f9e-p010-b410df3b3d:1`

<i>COIVis</i>                     : Eye-Tracking-Based Visual Exploration of Concept Learning in MOOC Videos, p. 10, Fig. 4, panel a

**Drawing source**  [CoiVisGlyph.vue](../../../dataset/glyphs/coi-vis/CoiVisGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{
  "duration": 0.45
}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py coivis-concept --example public.png
python evaluation/evaluate.py coivis-concept --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/coivis-concept.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
