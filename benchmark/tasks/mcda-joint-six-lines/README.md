# mcda-joint-six-lines

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `mcda-joint-six-lines` · **Anchor** `f808b556a873-p011-140db96b6b:1`

Multi-Criteria Decision Analysis for Aiding Glyph Design, p. 11, Fig. 表 II, panel J1

**Drawing source**  [McdaRotationGlyph.vue](../../../dataset/glyphs/mcda-rotation/McdaRotationGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{"readings":[{"range":[-0.855,-0.39833],"normal":[-0.79833,-0.74],"sample":-0.78667},{"range":[-0.05667,0.17167],"normal":[-0.05667,-0.02667],"sample":0.0},{"range":[-0.51333,0.0],"normal":[-0.34167,-0.22667],"sample":-0.17},{"range":[-0.25667,0.0],"normal":[-0.19833,-0.14167],"sample":-0.17},{"range":[-0.51333,0.0],"normal":[-0.42833,-0.22667],"sample":-0.4},{"range":[-0.51333,0.17167],"normal":[-0.34167,-0.22667],"sample":-0.34167}],"jointSlot":0}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py mcda-joint-six-lines --example public.png
python evaluation/evaluate.py mcda-joint-six-lines --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/mcda-joint-six-lines.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
