# mcda-joint-three-lines

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `mcda-joint-three-lines` · **Anchor** `f808b556a873-p011-140db96b6b:2`

Multi-Criteria Decision Analysis for Aiding Glyph Design, p. 11, Fig. 表 II, panel J2

**Drawing source**  [McdaRotationGlyph.vue](../../../dataset/glyphs/mcda-rotation/McdaRotationGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{"readings":[{"range":[0.46481,0.99815],"normal":[0.86481,0.93333],"sample":0.91667},{"range":[-0.06667,0.19815],"normal":[-0.06667,-0.03333],"sample":0.0},{"range":[0.0,0.6],"normal":[0.26481,0.4],"sample":0.2},{"range":[-0.3,0.0],"normal":[-0.23519,-0.16667],"sample":-0.2},{"range":[0.0,0.6],"normal":[0.26481,0.5],"sample":0.46667},{"range":[-0.6,0.2],"normal":[-0.4,-0.26667],"sample":-0.4}],"jointSlot":0}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py mcda-joint-three-lines --example public.png
python evaluation/evaluate.py mcda-joint-three-lines --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/mcda-joint-three-lines.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
