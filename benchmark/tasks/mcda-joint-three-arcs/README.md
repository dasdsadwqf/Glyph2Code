# mcda-joint-three-arcs

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `mcda-joint-three-arcs` · **Anchor** `f808b556a873-p011-140db96b6b:3`

Multi-Criteria Decision Analysis for Aiding Glyph Design, p. 11, Fig. 表 II, panel J3

**Drawing source**  [McdaRotationGlyph.vue](../../../dataset/glyphs/mcda-rotation/McdaRotationGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{"readings":[{"range":[-19.961,59.949],"normal":[39.215,49.756],"sample":48.081},{"range":[-99.877,-59.992],"normal":[-99.849,-94.742],"sample":-90.0},{"range":[-90.0,0.0],"normal":[-50.285,-30.052],"sample":-60.036},{"range":[-134.621,-90.0],"normal":[-123.739,-115.247],"sample":-119.941},{"range":[-60.493,0.0],"normal":[-49.857,-16.803],"sample":-19.891},{"range":[-180.0,-90.0],"normal":[-148.99,-130.283],"sample":-149.494}],"jointSlot":0}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py mcda-joint-three-arcs --example public.png
python evaluation/evaluate.py mcda-joint-three-arcs --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/mcda-joint-three-arcs.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
