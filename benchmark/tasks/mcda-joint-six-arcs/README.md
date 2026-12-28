# mcda-joint-six-arcs

[All tasks](../../) · [Design index](../../../dataset/) · [Protocol](../../../PROTOCOL.md)

![Reference rendering](example.png)

**Design** `mcda-joint-six-arcs` · **Anchor** `f808b556a873-p012-be2026ad55:1`

Multi-Criteria Decision Analysis for Aiding Glyph Design, p. 12, Fig. 8, panel a

**Drawing source**  [McdaRotationGlyph.vue](../../../dataset/glyphs/mcda-rotation/McdaRotationGlyph.vue)

**Public record**  [contract.json](contract.json) includes the example, drawing specification and fixed options.

~~~json
{"readings":[{"range":[-19.983,60.096],"normal":[40.244,50.308],"sample":47.917},{"range":[-99.964,-60.085],"normal":[-99.825,-95.194],"sample":-90.0},{"range":[-90.0,0.174],"normal":[-49.674,-30.672],"sample":-60.169},{"range":[-135.0,-90.0],"normal":[-124.71,-115.324],"sample":-120.288},{"range":[-90.0,0.266],"normal":[-49.778,-15.301],"sample":-20.212},{"range":[-180.387,-59.574],"normal":[-149.683,-131.106],"sample":-150.11}],"jointSlot":0,"annotation":"plain"}
~~~

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
python evaluation/evaluate.py mcda-joint-six-arcs --example public.png
python evaluation/evaluate.py mcda-joint-six-arcs --reference target.png --index 0
~~~

After [installing the inputs](../../../README.md#reproduce-the-results), open `benchmark/heldout/mcda-joint-six-arcs.json`. The evaluator selects the frozen program and settings in [tasks.json](../../tasks.json).
