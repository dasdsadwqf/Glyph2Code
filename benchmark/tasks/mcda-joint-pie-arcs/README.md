# mcda-joint-pie-arcs

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `mcda-joint-pie-arcs` · **Anchor** `f808b556a873-p011-140db96b6b:5`

Multi-Criteria Decision Analysis for Aiding Glyph Design, p. 11, Fig. 表 II, panel J5

**Drawing source**  [McdaRotationGlyph.vue](../../../dataset/glyphs/mcda-rotation/McdaRotationGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{"readings":[{"range":[-17.2,50.8],"normal":[-9.2,0.0],"sample":110.0},{"range":[84.8,119.0],"normal":[115.2,118.6],"sample":null},{"range":[-85.3,-17.2],"normal":[-55.2,-40.0],"sample":-85.0},{"range":[-119.0,-85.3],"normal":[-111.0,-104.0],"sample":null},{"range":[119.0,179.8],"normal":[129.2,153.0],"sample":180.0},{"range":[160.2,241.0],"normal":[207.2,221.2],"sample":null}],"jointSlot":0,"pairWedges":[[-7.2,110.0],[-107.8,-62.2],[133.0,221.2]]}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py mcda-joint-pie-arcs --example public.png
python evaluation/evaluate.py mcda-joint-pie-arcs --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/mcda-joint-pie-arcs.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
