# mcda-joint-six-arcs

[All tasks](../../../benchmark/) · [Design index](../) · [Source annotations (JSON)](../../glyphs/mcda-joint-six-arcs/sources.json) · [Design record](design.json) · [Protocol](../../../PROTOCOL.md)

![Rendered example](public-example/example.png)

*Reference component rendered with the [public example](design.json). The benchmark uses this image for generation.*

**Design** `mcda-joint-six-arcs` · **Catalog anchor** `f808b556a873-p012-be2026ad55:1`

Multi-Criteria Decision Analysis for Aiding Glyph Design, p. 12, Fig. 8, panel a

**Drawing source**  [McdaRotationGlyph.vue](../_shared/mcda-rotation/McdaRotationGlyph.vue)

**Public record**  [Design record](design.json) contains the model input under `variants.default.contract`.

~~~json
{"readings":[{"range":[-19.983,60.096],"normal":[40.244,50.308],"sample":47.917},{"range":[-99.964,-60.085],"normal":[-99.825,-95.194],"sample":-90.0},{"range":[-90.0,0.174],"normal":[-49.674,-30.672],"sample":-60.169},{"range":[-135.0,-90.0],"normal":[-124.71,-115.324],"sample":-120.288},{"range":[-90.0,0.266],"normal":[-49.778,-15.301],"sample":-20.212},{"range":[-180.387,-59.574],"normal":[-149.683,-131.106],"sample":-150.11}],"jointSlot":0,"annotation":"plain"}
~~~

[Sampling domain and reference settings](design.json)

### Run from the repository root

Follow the [setup instructions](../../../README.md#render-a-component) once. The example uses the public record. The transparent target uses the first of 128 held-out records.

~~~sh
node evaluation/evaluate.mjs mcda-joint-six-arcs --example public.png
node evaluation/evaluate.mjs mcda-joint-six-arcs --reference target.png --index 0
~~~
