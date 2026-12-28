# coivis-eye

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `coivis-eye` · **Anchor** `9333e7490f9e-p011-b172a6efb4:1`

<i>COIVis</i>                     : Eye-Tracking-Based Visual Exploration of Concept Learning in MOOC Videos, p. 11, Fig. 5, panel a

**Drawing source**  [CoiVisGlyph.vue](../../../dataset/glyphs/coi-vis/CoiVisGlyph.vue)

**Public record**  Open the full example field in [contract.json](contract.json). The record is too long to display here.

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py coivis-eye --example public.png
python evaluation/evaluate.py coivis-eye --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/coivis-eye.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
